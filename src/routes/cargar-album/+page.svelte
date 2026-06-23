<script lang="ts">
	/**
	 * Sección "Cargar Álbum": respaldo y traslado de la colección entre
	 * dispositivos sin backend, reaprovechando el codec del QR ([exchange.ts]).
	 *
	 *   - Exportar: muestra el código (base64) de tu colección actual para copiarlo.
	 *   - Importar: pega un código y aplícalo de dos formas:
	 *       · Reemplazar → sobrescribe tu colección (destructivo, pide confirmación).
	 *       · Combinar   → une ambas (unión; en repetidas se queda con el máximo).
	 *
	 * El código es byte-idéntico al de la app móvil, así que sirve también para
	 * traer una colección hecha en el celular (y viceversa).
	 */

	import { collection } from '$lib/stores/collection.svelte';
	import { decode } from '$lib/exchange';
	import { TOTAL_STAMPS } from '$lib/config';

	// ─── Exportar ────────────────────────────────────────────────────────────────
	const code = $derived(collection.qrData);
	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | null = null;

	async function copyCode() {
		try {
			await navigator.clipboard.writeText(collection.qrData);
			copied = true;
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => (copied = false), 1600);
		} catch {
			copied = false;
		}
	}

	// ─── Importar ──────────────────────────────────────────────────────────────────
	let pasted = $state('');
	let importError = $state('');
	let pendingReplace = $state(false); // mostrando la confirmación de reemplazo
	let done = $state(''); // mensaje de éxito tras aplicar

	// Pre-decodifica en vivo para validar y poder anticipar cuántas estampas trae.
	const parsed = $derived(pasted.trim() ? decode(pasted) : null);
	const valid = $derived(pasted.trim() !== '' && parsed !== null);
	const incomingCount = $derived(parsed ? Object.keys(parsed).length : 0);

	// Al editar el textarea se cancela cualquier confirmación/estado anterior.
	function onInput() {
		pendingReplace = false;
		importError = '';
		done = '';
	}

	function askReplace() {
		done = '';
		if (!valid || !parsed) {
			importError = 'Código no válido. Revisa que lo hayas pegado completo.';
			return;
		}
		importError = '';
		pendingReplace = true;
	}

	function confirmReplace() {
		if (!parsed) return;
		collection.replaceAll(parsed);
		pendingReplace = false;
		pasted = '';
		done = `Álbum reemplazado: ahora tienes ${collection.ownedCount} de ${TOTAL_STAMPS} estampas.`;
	}

	function cancelReplace() {
		pendingReplace = false;
	}

	function doMerge() {
		done = '';
		if (!valid || !parsed) {
			importError = 'Código no válido. Revisa que lo hayas pegado completo.';
			return;
		}
		importError = '';
		collection.merge(parsed);
		pasted = '';
		done = `Álbum combinado: ahora tienes ${collection.ownedCount} de ${TOTAL_STAMPS} estampas.`;
	}
</script>

<header>
	<h1 class="panel-heading">Cargar Álbum</h1>
	<p class="panel-sub">
		Respalda tu colección o muévela a otro dispositivo. Todo viaja en un código de
		texto (no hay servidor ni sincronización automática).
	</p>
</header>

<!-- ─── Importar ─────────────────────────────────────────────────────────────── -->
<section class="block glass-card">
	<div class="section-header">
		<span class="title">Importar</span>
	</div>
	<p class="muted hint">
		Pega aquí el código de otra colección (de este sitio o de la app móvil).
	</p>

	<textarea
		class="code-area thin-scroll"
		bind:value={pasted}
		oninput={onInput}
		placeholder="Pega el código de la colección…"
		rows="3"
	></textarea>

	{#if valid}
		<p class="valid">✓ Código válido · {incomingCount} estampas detectadas</p>
	{/if}
	{#if importError}
		<p class="error">{importError}</p>
	{/if}

	{#if pendingReplace}
		<!-- Confirmación de reemplazo (destructivo). -->
		<div class="confirm glass-card">
			<p class="confirm-text">
				Esto <strong>borrará tus {collection.ownedCount} estampas actuales</strong> y dejará
				solo las del código. ¿Continuar?
			</p>
			<div class="confirm-actions">
				<button class="btn btn--filled" onclick={confirmReplace}>Sí, reemplazar</button>
				<button class="btn" onclick={cancelReplace}>Cancelar</button>
			</div>
		</div>
	{:else}
		<div class="import-actions">
			<div class="action">
				<button class="btn btn--filled btn--block" onclick={askReplace} disabled={!pasted.trim()}>
					Reemplazar
				</button>
				<span class="action-help faint">Borra tu colección y deja solo la del código.</span>
			</div>
			<div class="action">
				<button class="btn btn--block" onclick={doMerge} disabled={!pasted.trim()}>
					Combinar
				</button>
				<span class="action-help faint">Conserva lo tuyo y suma lo del código.</span>
			</div>
		</div>
	{/if}

	{#if done}
		<p class="done">{done}</p>
	{/if}
</section>

<!-- ─── Exportar ─────────────────────────────────────────────────────────────── -->
<section class="block glass-card">
	<div class="section-header">
		<span class="title">Exportar</span>
	</div>
	<p class="muted hint">
		Este es el código de tu colección actual. Cópialo y pégalo en el otro
		dispositivo para cargarlo allá.
	</p>

	<textarea class="code-area thin-scroll" value={code} readonly rows="3"></textarea>
	<div class="export-foot">
		<span class="faint chars">{code.length} caracteres · {collection.ownedCount} estampas</span>
		<button class="btn" onclick={copyCode}>
			{#if copied}¡Copiado!{:else}Copiar código{/if}
		</button>
	</div>
</section>

<div class="bottom-pad"></div>

<style>
	header {
		margin-bottom: 1.1rem;
	}

	.block {
		padding: 1.1rem 1.2rem;
		margin-bottom: 1rem;
	}

	.hint {
		font-size: 0.88rem;
		margin: 0.5rem 0 0.8rem;
	}

	.code-area {
		width: 100%;
		resize: vertical;
		min-height: 3.6rem;
		padding: 0.6rem 0.7rem;
		font-family: ui-monospace, 'SFMono-Regular', 'Cascadia Code', Menlo, Consolas, monospace;
		font-size: 0.82rem;
		line-height: 1.45;
		color: var(--text);
		background: rgba(0, 0, 0, 0.18);
		border: 1px solid var(--glass-border);
		border-radius: 8px;
		word-break: break-all;
	}

	.code-area:focus {
		outline: none;
		border-color: var(--accent);
	}

	.code-area[readonly] {
		color: var(--text-muted);
	}

	.valid {
		color: #69f0ae;
		font-size: 0.82rem;
		margin: 0.55rem 0 0;
	}

	.error {
		color: #ff8a80;
		font-size: 0.82rem;
		margin: 0.55rem 0 0;
	}

	.done {
		color: var(--accent-strong);
		font-size: 0.9rem;
		font-weight: 600;
		margin: 0.9rem 0 0;
	}

	/* Botones de importar en dos columnas con su ayuda debajo. */
	.import-actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.8rem;
		margin-top: 0.9rem;
	}

	.action {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.action-help {
		font-size: 0.76rem;
		line-height: 1.35;
		text-align: center;
	}

	@media (max-width: 460px) {
		.import-actions {
			grid-template-columns: 1fr;
		}
	}

	/* Confirmación de reemplazo. */
	.confirm {
		margin-top: 0.9rem;
		padding: 0.9rem 1rem;
		background: rgba(255, 167, 38, 0.1);
		border-color: rgba(255, 167, 38, 0.34);
	}

	.confirm-text {
		margin: 0 0 0.8rem;
		font-size: 0.9rem;
		line-height: 1.45;
	}

	.confirm-text strong {
		color: var(--orange);
	}

	.confirm-actions {
		display: flex;
		gap: 0.6rem;
	}

	/* Pie de exportar: conteo + copiar. */
	.export-foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.7rem;
		flex-wrap: wrap;
	}

	.chars {
		font-size: 0.78rem;
	}

	.bottom-pad {
		height: 1.5rem;
	}
</style>
