<script lang="ts">
	/**
	 * Pestaña de Intercambio. Port de `mobile/lib/screens/exchange_screen.dart`
	 * (ExchangeTab + ScannerScreen + _ExchangeResultBody + _simulate).
	 *
	 * Máquina de estados local: 'qr' | 'scan' | 'result'.
	 *   - 'qr'     : muestra el QR propio + acciones (escanear, copiar, pegar, demo).
	 *   - 'scan'   : abre la cámara con QrScanner; al detectar compara y va a 'result'.
	 *   - 'result' : muestra el resultado de la comparación (replica _ExchangeResultBody).
	 */

	import QRCode from 'qrcode';
	import QrScanner from 'qr-scanner';
	import { collection } from '$lib/stores/collection.svelte';
	import { TOTAL_STAMPS } from '$lib/config';
	import { decode, compare, type ExchangeResult } from '$lib/exchange';

	type View = 'qr' | 'scan' | 'result';

	let view = $state<View>('qr');
	let result = $state<ExchangeResult | null>(null);

	// Vista 'qr'
	let qrCanvas = $state<HTMLCanvasElement | null>(null);
	let pasted = $state('');
	let pasteError = $state('');
	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | null = null;

	// Vista 'scan'
	let videoEl = $state<HTMLVideoElement | null>(null);
	let scanError = $state('');
	let scanToast = $state('');
	let scanToastTimer: ReturnType<typeof setTimeout> | null = null;

	// Estado derivado del store (reactivo, sin suscripción).
	const repeatedCount = $derived(collection.repeatedEntries.length);

	// ─── Render del QR ───────────────────────────────────────────────────────────
	// Re-genera cuando cambia qrData o el canvas se monta.
	$effect(() => {
		const data = collection.qrData;
		const canvas = qrCanvas;
		if (view !== 'qr' || !canvas) return;
		QRCode.toCanvas(canvas, data, {
			errorCorrectionLevel: 'L',
			width: 250,
			margin: 1
		}).catch(() => {
			/* ignora errores de render del QR */
		});
	});

	// ─── Cámara (vista 'scan') ─────────────────────────────────────────────────────
	$effect(() => {
		if (view !== 'scan' || !videoEl) return;

		let scanner: QrScanner | null = null;
		let active = true;
		scanError = '';

		const handle = (data: string) => {
			const theirMap = decode(data);
			if (theirMap === null) {
				showScanToast('QR no válido. Intenta de nuevo.');
				return; // sigue escaneando
			}
			// Detener antes de cambiar de vista.
			scanner?.stop();
			scanner?.destroy();
			scanner = null;
			active = false;
			result = compare(collection.owned, theirMap, TOTAL_STAMPS);
			view = 'result';
		};

		scanner = new QrScanner(videoEl, (r) => handle(r.data), {
			highlightScanRegion: true,
			highlightCodeOutline: true,
			preferredCamera: 'environment'
		});

		scanner
			.start()
			.catch(() => {
				if (active) {
					scanError =
						'No se pudo acceder a la cámara. Revisa los permisos o usa la opción de pegar el código.';
				}
			});

		return () => {
			active = false;
			scanner?.stop();
			scanner?.destroy();
			scanner = null;
		};
	});

	// ─── Acciones vista 'qr' ───────────────────────────────────────────────────────
	function goScan() {
		scanError = '';
		view = 'scan';
	}

	async function copyCode() {
		try {
			await navigator.clipboard.writeText(collection.qrData);
			copied = true;
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => (copied = false), 1600);
		} catch {
			pasteError = 'No se pudo copiar al portapapeles.';
		}
	}

	function comparePasted() {
		pasteError = '';
		const m = decode(pasted);
		if (m === null) {
			pasteError = 'Código no válido. Revisa que lo hayas pegado completo.';
			return;
		}
		result = compare(collection.owned, m, TOTAL_STAMPS);
		view = 'result';
	}

	function simulate() {
		// Replica exactamente _simulate del Dart.
		const fake: Record<number, number> = {};
		for (let i = 2; i <= TOTAL_STAMPS; i += 2) {
			fake[i] = i % 10 === 0 ? 2 : i % 6 === 0 ? 1 : 0;
		}
		for (const i of [3, 7, 15, 31, 55, 77, 103, 201, 305, 450, 600, 750]) {
			if (i <= TOTAL_STAMPS) fake[i] = 0;
		}
		result = compare(collection.owned, fake, TOTAL_STAMPS);
		view = 'result';
	}

	// ─── Acciones vista 'scan' ─────────────────────────────────────────────────────
	function showScanToast(msg: string) {
		scanToast = msg;
		if (scanToastTimer) clearTimeout(scanToastTimer);
		scanToastTimer = setTimeout(() => (scanToast = ''), 2200);
	}

	function cancelScan() {
		view = 'qr'; // el cleanup del $effect detiene y destruye el scanner
	}

	// ─── Vista 'result' ──────────────────────────────────────────────────────────
	function newComparison() {
		result = null;
		view = 'qr';
	}

	// Ids ordenados (replica `.keys.toList()..sort()` del Dart).
	const iCanGiveIds = $derived(
		result ? Object.keys(result.iCanGive).map(Number).sort((a, b) => a - b) : []
	);
	const theyCanGiveIds = $derived(
		result ? Object.keys(result.theyCanGive).map(Number).sort((a, b) => a - b) : []
	);
</script>

{#if view === 'qr'}
	<!-- ─── Vista QR ─────────────────────────────────────────────────────────── -->
	<section class="qr-view">
		<header class="qr-head">
			<h1 class="panel-heading">Tu QR de intercambio</h1>
			<p class="panel-sub">{collection.ownedCount} estampas · {repeatedCount} repetidas</p>
		</header>

		<div class="qr-card glass-card">
			<canvas bind:this={qrCanvas} class="qr-canvas" width="250" height="250"></canvas>
		</div>
		<p class="faint chars">{collection.qrData.length} caracteres</p>

		<div class="actions">
			<button class="btn btn--filled btn--block" onclick={goScan}>
				<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">
					<path
						fill="currentColor"
						d="M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm14 0h2v6h-6v-2h4v-4zM8 8h8v8H8V8zm2 2v4h4v-4h-4z"
					/>
				</svg>
				Escanear QR del otro
			</button>

			<button class="btn btn--block" onclick={copyCode}>
				{#if copied}¡Copiado!{:else}Copiar código{/if}
			</button>

			<!-- Fallback: pegar código manualmente -->
			<div class="paste-block glass-card">
				<textarea
					class="paste-area thin-scroll"
					bind:value={pasted}
					placeholder="¿No puedes escanear? Pega aquí el código del otro coleccionista…"
					rows="3"
				></textarea>
				{#if pasteError}<p class="error">{pasteError}</p>{/if}
				<button class="btn btn--block" onclick={comparePasted} disabled={!pasted.trim()}>
					Comparar código pegado
				</button>
			</div>

			<button class="btn btn--block demo" onclick={simulate}>
				<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">
					<path
						fill="currentColor"
						d="M9 2h6v2h-1v4.59l4.7 7.05c.88 1.32-.06 3.1-1.66 3.1H6.96c-1.6 0-2.54-1.78-1.66-3.1L10 8.59V4H9V2zm3 12a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"
					/>
				</svg>
				Simular escaneo (demo)
			</button>
		</div>

		<p class="guide muted">
			Muestra tu QR al otro coleccionista,<br />o escanea el suyo para comparar.
		</p>
	</section>
{:else if view === 'scan'}
	<!-- ─── Vista Scan ───────────────────────────────────────────────────────── -->
	<section class="scan-view">
		<header class="qr-head">
			<h1 class="panel-heading">Escanear QR</h1>
			<p class="panel-sub">Apunta la cámara al QR del otro coleccionista</p>
		</header>

		{#if scanError}
			<div class="scan-error glass-card">
				<p>{scanError}</p>
				<button class="btn btn--filled btn--block" onclick={cancelScan}>Volver</button>
			</div>
		{:else}
			<div class="video-wrap glass-card">
				<!-- svelte-ignore a11y_media_has_caption -->
				<video bind:this={videoEl} class="scan-video" playsinline muted></video>
				{#if scanToast}
					<div class="toast">{scanToast}</div>
				{/if}
			</div>
			<button class="btn btn--block" onclick={cancelScan}>Cancelar</button>
		{/if}
	</section>
{:else if view === 'result' && result}
	<!-- ─── Vista Resultado (replica _ExchangeResultBody) ─────────────────────── -->
	<section class="result-view">
		<div class="result-top">
			<button class="back-btn" onclick={newComparison} aria-label="Volver" title="Volver">
				<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">
					<path fill="currentColor" d="M15.5 4l-8 8 8 8 1.4-1.4L10.3 12l6.6-6.6L15.5 4z" />
				</svg>
			</button>
			<h1 class="panel-heading">Resultado del intercambio</h1>
		</div>

		<!-- Resumen -->
		<div class="summary glass-card">
			<div class="summary-row">
				<div class="stat">
					<span class="stat-label muted">Tú</span>
					<span class="stat-value">{result.myOwned}/{result.totalStamps}</span>
				</div>
				<div class="stat">
					<span class="stat-label muted">Otro</span>
					<span class="stat-value">{result.theirOwned}/{result.totalStamps}</span>
				</div>
			</div>
			<div class="divider"></div>
			<div class="summary-row">
				<div class="stat">
					<span class="stat-label muted">Te faltan</span>
					<span class="stat-value danger">{result.myMissing}</span>
				</div>
				<div class="stat">
					<span class="stat-label muted">Le faltan</span>
					<span class="stat-value danger">{result.theirMissing}</span>
				</div>
			</div>
		</div>

		<!-- Intercambio posible (verde) -->
		<div class="section-header sh-green">
			<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">
				<path
					fill="currentColor"
					d="M6.5 9L3 12.5 6.5 16v-2.5H14V11H6.5V9zm11 6l3.5-3.5L17.5 8v2.5H10V13h7.5v2z"
				/>
			</svg>
			<span class="title">Intercambio posible</span>
			<span class="sh-badge">{result.mutualExchangeCount} estampas</span>
		</div>

		<!-- Tú le puedes dar (azul) -->
		<div class="section-header sh-blue">
			<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">
				<path fill="currentColor" d="M12 4l-1.4 1.4L16.2 11H4v2h12.2l-5.6 5.6L12 20l8-8-8-8z" />
			</svg>
			<span class="title">Tú le puedes dar</span>
			<span class="sh-badge">{iCanGiveIds.length}</span>
		</div>
		{#if iCanGiveIds.length === 0}
			<p class="empty faint">No tienes repetidas que el otro necesite</p>
		{:else}
			<div class="chips">
				{#each iCanGiveIds as id (id)}
					{@const count = result.iCanGive[id] ?? 0}
					<div class="chip chip-blue">
						<span class="chip-id">{id}</span>
						{#if count > 1}<span class="chip-x">x{count}</span>{/if}
					</div>
				{/each}
			</div>
		{/if}

		<!-- Te puede dar (naranja) -->
		<div class="section-header sh-orange">
			<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">
				<path fill="currentColor" d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8 8-8z" />
			</svg>
			<span class="title">Te puede dar</span>
			<span class="sh-badge">{theyCanGiveIds.length}</span>
		</div>
		{#if theyCanGiveIds.length === 0}
			<p class="empty faint">El otro no tiene repetidas que tú necesites</p>
		{:else}
			<div class="chips">
				{#each theyCanGiveIds as id (id)}
					{@const count = result.theyCanGive[id] ?? 0}
					<div class="chip chip-orange">
						<span class="chip-id">{id}</span>
						{#if count > 1}<span class="chip-x">x{count}</span>{/if}
					</div>
				{/each}
			</div>
		{/if}

		<button class="btn btn--block new-cmp" onclick={newComparison}>
			<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">
				<path
					fill="currentColor"
					d="M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm14 0h2v6h-6v-2h4v-4zM8 8h8v8H8V8z"
				/>
			</svg>
			Nueva comparación
		</button>
	</section>
{/if}

<style>
	.ic {
		width: 1.15em;
		height: 1.15em;
		flex-shrink: 0;
	}

	/* ─── Vista QR ─────────────────────────────────────────────────────────── */
	.qr-view {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding-bottom: 2.5rem;
	}

	.qr-head {
		text-align: center;
		margin-bottom: 1rem;
	}

	.qr-card {
		background: #fff;
		border-radius: var(--radius);
		padding: 1rem;
		line-height: 0;
		box-shadow: 0 4px 18px rgba(0, 0, 0, 0.28);
	}

	.qr-canvas {
		display: block;
		width: 250px;
		height: 250px;
		max-width: 100%;
		border-radius: 8px;
	}

	.chars {
		font-size: 0.78rem;
		margin: 0.5rem 0 0;
	}

	.actions {
		width: 100%;
		max-width: 360px;
		margin-top: 1.4rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.paste-block {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		padding: 0.7rem;
		margin-top: 0.2rem;
	}

	.paste-area {
		width: 100%;
		resize: vertical;
		min-height: 3.6rem;
		padding: 0.55rem 0.65rem;
		font: inherit;
		font-size: 0.85rem;
		color: var(--text);
		background: rgba(0, 0, 0, 0.18);
		border: 1px solid var(--glass-border);
		border-radius: 8px;
	}

	.paste-area::placeholder {
		color: var(--text-faint);
	}

	.paste-area:focus {
		outline: none;
		border-color: var(--accent);
	}

	.demo {
		color: var(--text-muted);
	}

	.guide {
		margin-top: 1.4rem;
		font-size: 0.85rem;
		line-height: 1.4;
	}

	.error {
		color: #ff8a80;
		font-size: 0.82rem;
		margin: 0;
		text-align: left;
	}

	/* ─── Vista Scan ───────────────────────────────────────────────────────── */
	.scan-view {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-bottom: 2.5rem;
	}

	.video-wrap {
		position: relative;
		width: 100%;
		max-width: 420px;
		margin: 0.5rem 0 1rem;
		padding: 0;
		overflow: hidden;
		background: #000;
		aspect-ratio: 1 / 1;
	}

	.scan-video {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.toast {
		position: absolute;
		left: 50%;
		bottom: 1rem;
		transform: translateX(-50%);
		background: rgba(0, 0, 0, 0.78);
		color: #fff;
		font-size: 0.85rem;
		padding: 0.5rem 0.9rem;
		border-radius: 999px;
		white-space: nowrap;
	}

	.scan-error {
		width: 100%;
		max-width: 420px;
		margin-top: 1rem;
		padding: 1.1rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		text-align: center;
	}

	.scan-error p {
		margin: 0;
		color: var(--text);
		font-size: 0.92rem;
		line-height: 1.4;
	}

	.scan-view button.btn--block {
		width: 100%;
		max-width: 420px;
	}

	/* ─── Vista Resultado ──────────────────────────────────────────────────── */
	.result-view {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding-bottom: 2.5rem;
	}

	.result-top {
		display: flex;
		align-items: center;
		gap: 0.7rem;
	}

	.back-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.4rem;
		height: 2.4rem;
		flex-shrink: 0;
		color: var(--text);
		background: var(--glass-bg);
		border: 1px solid var(--glass-border);
		border-radius: 999px;
		cursor: pointer;
		transition:
			background 0.18s ease,
			border-color 0.18s ease;
	}

	.back-btn:hover {
		background: var(--glass-bg-strong);
		border-color: var(--glass-border-strong);
	}

	.back-btn .ic {
		width: 1.3em;
		height: 1.3em;
	}

	/* Resumen */
	.summary {
		padding: 1.1rem 1rem;
	}

	.summary-row {
		display: flex;
		justify-content: space-evenly;
		align-items: flex-start;
	}

	.stat {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}

	.stat-label {
		font-size: 0.8rem;
	}

	.stat-value {
		font-size: 1.3rem;
		font-weight: 700;
	}

	.stat-value.danger {
		color: #ff8a80;
	}

	.divider {
		height: 1px;
		background: var(--glass-border);
		margin: 0.9rem 0;
	}

	/* Section headers coloreados */
	.section-header {
		margin-top: 0.2rem;
	}

	.section-header .sh-badge {
		display: inline-flex;
		align-items: center;
		padding: 0.1rem 0.55rem;
		border-radius: 12px;
		font-size: 0.74rem;
		font-weight: 700;
	}

	.sh-green {
		color: #69f0ae;
	}
	.sh-green .sh-badge {
		background: rgba(105, 240, 174, 0.16);
		color: #69f0ae;
	}

	.sh-blue {
		color: #82b1ff;
	}
	.sh-blue .sh-badge {
		background: rgba(130, 177, 255, 0.16);
		color: #82b1ff;
	}

	.sh-orange {
		color: var(--orange);
	}
	.sh-orange .sh-badge {
		background: rgba(255, 167, 38, 0.18);
		color: var(--orange);
	}

	.empty {
		margin: 0;
		font-size: 0.88rem;
	}

	/* Chips */
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.chip {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 4rem;
		padding: 0.35rem 0;
		border-radius: 8px;
		border: 1px solid;
		line-height: 1.1;
	}

	.chip-id {
		font-size: 0.85rem;
		font-weight: 700;
	}

	.chip-x {
		font-size: 0.66rem;
		opacity: 0.8;
	}

	.chip-blue {
		background: rgba(130, 177, 255, 0.12);
		border-color: rgba(130, 177, 255, 0.32);
		color: #82b1ff;
	}

	.chip-orange {
		background: rgba(255, 167, 38, 0.12);
		border-color: rgba(255, 167, 38, 0.34);
		color: var(--orange);
	}

	.new-cmp {
		margin-top: 0.6rem;
	}
</style>
