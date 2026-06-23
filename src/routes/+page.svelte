<script lang="ts">
	// Página HOME: el coleccionador. Ahora AGRUPADO POR SECCIÓN (apertura, los 48
	// equipos por grupo, e historia) usando la capa de catálogo. El store y el
	// codec no cambian: la celda sigue operando sobre `id` con tap/remove/etc.
	import { TOTAL_STAMPS } from '$lib/config';
	import { collection } from '$lib/stores/collection.svelte';
	import { SECTIONS, entryOf, idsOf, type Section } from '$lib/catalog';

	// Poseídas dentro de una sección (reactivo: collection.has lee $state).
	function ownedIn(s: Section): number {
		let n = 0;
		for (let id = s.startId; id <= s.endId; id++) if (collection.has(id)) n++;
		return n;
	}

	// Click: marca / +1 repetida. Click derecho sobre poseída: quitar.
	function onCellClick(id: number) {
		collection.tap(id);
	}
	function onCellContext(e: MouseEvent, id: number) {
		if (!collection.has(id)) return;
		e.preventDefault();
		collection.remove(id);
	}

	// Etiqueta corta para estampas que no son jugador (hace visible la estructura).
	function typeTag(type: string): string {
		switch (type) {
			case 'shield':
				return 'Escudo';
			case 'team-photo':
				return 'Plantilla';
			case 'special-intro':
				return 'Especial';
			case 'special-history':
				return 'Historia';
			default:
				return '';
		}
	}

	// ─── Navegación por sección (saltar de equipo en equipo) ─────────────────────
	// Sección actualmente visible (la resalta el scroll-spy y la refleja el selector).
	let activeIdx = $state(0);

	const anchorId = (key: string) => 'sec-' + key.replace(/[^a-zA-Z0-9]/g, '-');
	const navLabel = (s: Section) => (s.group ? `${s.group} · ${s.title}` : s.title);

	function scrollToIdx(i: number) {
		const s = SECTIONS[i];
		if (!s) return;
		document.getElementById(anchorId(s.key))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
	const goPrev = () => scrollToIdx(activeIdx - 1);
	const goNext = () => scrollToIdx(activeIdx + 1);

	// Scroll-spy: la sección activa es la última cuyo tope ya cruzó la línea justo
	// debajo de la barra fija (= la que ocupa el tope del scroll). Recalcula en
	// cada scroll, agrupado por requestAnimationFrame.
	$effect(() => {
		const root = document.querySelector('.work-scroll');
		if (!root) return;
		let raf = 0;
		const recompute = () => {
			raf = 0;
			const line = root.getBoundingClientRect().top + 70; // ~bajo la barra (scroll-margin 4rem)
			let idx = 0;
			for (const el of root.querySelectorAll<HTMLElement>('.album-section')) {
				if (el.getBoundingClientRect().top <= line) idx = Number(el.dataset.idx);
				else break; // las secciones van en orden; la primera por debajo corta el barrido
			}
			activeIdx = idx;
		};
		const onScroll = () => {
			if (!raf) raf = requestAnimationFrame(recompute);
		};
		root.addEventListener('scroll', onScroll, { passive: true });
		recompute();
		return () => {
			root.removeEventListener('scroll', onScroll);
			if (raf) cancelAnimationFrame(raf);
		};
	});
</script>

<section class="collector">
	<header class="head">
		<h1 class="panel-heading">Tienes {collection.ownedCount} de {TOTAL_STAMPS} estampitas</h1>
		<p class="panel-sub">El álbum, sección por sección. Click para marcar · click derecho para quitar.</p>
	</header>

	<!-- Barra fija para saltar de equipo en equipo. -->
	<nav class="jumpbar" aria-label="Saltar de sección">
		<button
			class="jump-btn"
			onclick={goPrev}
			disabled={activeIdx === 0}
			aria-label="Sección anterior"
			title="Sección anterior"
		>
			<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
				<path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</button>

		<label class="jump-select">
			<span class="jump-label">Ir a:</span>
			<select bind:value={activeIdx} onchange={() => scrollToIdx(activeIdx)} aria-label="Ir a una sección">
				{#each SECTIONS as section, i (section.key)}
					<option value={i}>{navLabel(section)}</option>
				{/each}
			</select>
		</label>

		<button
			class="jump-btn"
			onclick={goNext}
			disabled={activeIdx === SECTIONS.length - 1}
			aria-label="Sección siguiente"
			title="Sección siguiente"
		>
			<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
				<path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</button>
	</nav>

	{#each SECTIONS as section, i (section.key)}
		{@const owned = ownedIn(section)}
		{@const size = section.endId - section.startId + 1}
		{@const complete = owned === size}
		<div class="album-section" id={anchorId(section.key)} data-idx={i}>
			<div class="sec-head" class:complete>
				{#if section.group}
					<span class="grp-badge">Grupo {section.group}</span>
				{/if}
				{#if section.iso2}
					<span class="fi fi-{section.iso2} flag" aria-hidden="true"></span>
				{/if}
				<span class="sec-title">{section.title}</span>
				<span class="sec-progress" class:done={complete}>{owned}/{size}</span>
			</div>

			<div class="grid">
				{#each idsOf(section) as id (id)}
					{@const has = collection.has(id)}
					{@const repeats = collection.repeatsOf(id)}
					{@const entry = entryOf(id)}
					{@const tag = entry ? typeTag(entry.type) : ''}
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<div
						class="cell"
						class:cell--owned={has}
						class:cell--free={!has}
						class:cell--foil={entry?.foil}
						onclick={() => onCellClick(id)}
						oncontextmenu={(e) => onCellContext(e, id)}
						title={has
							? 'Click: +1 repetida · Click derecho: eliminar'
							: 'Click: marcar como obtenida'}
					>
						{#if has}
							{#if repeats > 0}
								<span class="badge pill pill--orange">{repeats}</span>
							{/if}

							<button
								class="remove"
								aria-label="Eliminar estampa {id}"
								title="Eliminar de la colección"
								onclick={(e) => {
									e.stopPropagation();
									collection.remove(id);
								}}
							>
								<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
									<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
								</svg>
							</button>

							<div class="cell-main">
								<svg class="icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
									<circle cx="12" cy="12" r="9.5" fill="currentColor" opacity="0.22" />
									<path d="M8 12.5l2.5 2.5L16 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
								</svg>
								<span class="num">{id}</span>
								{#if tag}<span class="type-tag">{tag}</span>{/if}
							</div>

							<div class="controls">
								<button
									class="step"
									aria-label="Quitar una repetida de {id}"
									title="Quitar una repetida"
									onclick={(e) => {
										e.stopPropagation();
										collection.decrement(id);
									}}
								>
									&minus;
								</button>
								<button
									class="step"
									aria-label="Sumar una repetida de {id}"
									title="Sumar una repetida"
									onclick={(e) => {
										e.stopPropagation();
										collection.tap(id);
									}}
								>
									+
								</button>
							</div>
						{:else}
							<span class="badge-spacer"></span>
							<div class="cell-main">
								<svg class="icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
									<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2" />
								</svg>
								<span class="num">{id}</span>
								{#if tag}<span class="type-tag">{tag}</span>{/if}
							</div>
							<span class="controls-spacer"></span>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	{/each}

	<div class="bottom-pad"></div>
</section>

<style>
	.collector {
		padding-bottom: 1rem;
	}

	.head {
		margin-bottom: 1.2rem;
	}

	.panel-heading {
		margin-bottom: 0.25rem;
	}

	/* ─── Barra fija de salto entre secciones ───────────────────────────────── */
	.jumpbar {
		position: sticky;
		top: 0;
		z-index: 5;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 1.1rem;
		padding: 0.5rem 0.6rem;
		border-radius: 12px;
		background: rgba(40, 53, 147, 0.72);
		border: 1px solid var(--glass-border);
		backdrop-filter: blur(10px) saturate(120%);
		-webkit-backdrop-filter: blur(10px) saturate(120%);
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
	}

	.jump-btn {
		flex: 0 0 auto;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.1rem;
		height: 2.1rem;
		padding: 0;
		color: var(--text);
		background: var(--glass-bg);
		border: 1px solid var(--glass-border);
		border-radius: 9px;
		cursor: pointer;
		transition:
			background 0.18s ease,
			border-color 0.18s ease;
	}

	.jump-btn:hover:not(:disabled) {
		background: var(--glass-bg-strong);
		border-color: var(--glass-border-strong);
	}

	.jump-btn:disabled {
		opacity: 0.32;
		cursor: not-allowed;
	}

	.jump-select {
		flex: 1 1 auto;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
	}

	.jump-label {
		flex: 0 0 auto;
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--text-muted);
	}

	.jump-select select {
		flex: 1 1 auto;
		min-width: 0;
		font: inherit;
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--text);
		background: var(--glass-bg);
		border: 1px solid var(--glass-border);
		border-radius: 9px;
		padding: 0.45rem 0.6rem;
		cursor: pointer;
	}

	.jump-select select:focus {
		outline: none;
		border-color: var(--accent);
	}

	/* Las opciones nativas se ven mejor con fondo oscuro. */
	.jump-select option {
		background: var(--indigo-800);
		color: var(--text);
	}

	/* ─── Sección de álbum ──────────────────────────────────────────────────── */
	.album-section {
		margin-bottom: 1.4rem;
		scroll-margin-top: 4rem;
	}

	.sec-head {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin: 0 0 0.6rem;
		padding-bottom: 0.4rem;
		border-bottom: 1px solid var(--glass-border);
	}

	.grp-badge {
		flex: 0 0 auto;
		font-size: 0.68rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		padding: 0.1rem 0.45rem;
		border-radius: 6px;
		background: rgba(159, 168, 218, 0.22);
		color: var(--accent-strong);
	}

	/* Banderita del país (flag-icons). */
	.flag.fi {
		flex: 0 0 auto;
		width: 1.5rem;
		height: 1.05rem;
		border-radius: 2px;
		box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
	}

	.sec-title {
		flex: 1 1 auto;
		font-size: 1rem;
		font-weight: 700;
		color: var(--text);
	}

	.sec-progress {
		flex: 0 0 auto;
		font-size: 0.82rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--text-muted);
	}

	.sec-progress.done {
		color: var(--accent-strong);
	}

	.sec-head.complete .sec-title {
		color: var(--accent-strong);
	}

	/* ─── Grid de estampas (igual que antes) ────────────────────────────────── */
	.grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.45rem;
	}

	@media (min-width: 560px) {
		.grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
	}

	@media (min-width: 860px) {
		.grid {
			grid-template-columns: repeat(8, minmax(0, 1fr));
		}
	}

	.cell {
		position: relative;
		aspect-ratio: 1 / 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		padding: 0.25rem;
		border-radius: 12px;
		cursor: pointer;
		user-select: none;
		transition:
			background 0.2s ease,
			border-color 0.2s ease,
			transform 0.12s ease,
			box-shadow 0.2s ease;
	}

	.cell:active {
		transform: scale(0.96);
	}

	.cell--free {
		background: var(--glass-bg);
		border: 1px solid var(--glass-border);
		color: var(--text-muted);
	}

	.cell--free:hover {
		background: var(--glass-bg-strong);
		border-color: var(--glass-border-strong);
	}

	.cell--owned {
		background: var(--indigo-400);
		border: 1px solid var(--indigo-300);
		color: #fff;
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.18),
			0 2px 10px rgba(0, 0, 0, 0.18);
	}

	.cell--owned:hover {
		background: var(--indigo-300);
		border-color: var(--indigo-200);
	}

	/* Estampas foil (escudos / especiales): borde dorado sutil. */
	.cell--foil.cell--free {
		border-color: rgba(255, 200, 90, 0.45);
	}

	.cell--foil.cell--owned {
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.22),
			0 0 0 1px rgba(255, 200, 90, 0.5),
			0 2px 12px rgba(0, 0, 0, 0.2);
	}

	.cell-main {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.05rem;
		flex: 1;
	}

	.icon {
		display: block;
	}

	.num {
		font-size: 0.7rem;
		font-weight: 700;
		line-height: 1;
	}

	.type-tag {
		font-size: 0.52rem;
		font-weight: 700;
		letter-spacing: 0.03em;
		text-transform: uppercase;
		line-height: 1;
		margin-top: 0.1rem;
		opacity: 0.78;
	}

	.cell--foil .type-tag {
		color: #ffd27a;
		opacity: 0.95;
	}

	.badge {
		position: absolute;
		top: 0.2rem;
		right: 0.2rem;
		min-width: 1.1rem;
		height: 1.1rem;
		padding: 0 0.3rem;
		font-size: 0.65rem;
		z-index: 2;
	}

	.badge-spacer {
		height: 1.1rem;
		flex: 0 0 auto;
	}

	.remove {
		position: absolute;
		top: 0.18rem;
		left: 0.18rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.1rem;
		height: 1.1rem;
		padding: 0;
		color: #fff;
		background: rgba(0, 0, 0, 0.28);
		border: none;
		border-radius: 999px;
		cursor: pointer;
		opacity: 0;
		transition:
			opacity 0.15s ease,
			background 0.15s ease;
		z-index: 3;
	}

	.cell--owned:hover .remove,
	.remove:focus-visible {
		opacity: 1;
	}

	.remove:hover {
		background: rgba(0, 0, 0, 0.45);
	}

	.controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		padding: 0 0.35rem;
	}

	.controls-spacer {
		height: 1.1rem;
		flex: 0 0 auto;
	}

	.step {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.3rem;
		height: 1.1rem;
		padding: 0;
		font-size: 1rem;
		font-weight: 700;
		line-height: 1;
		color: rgba(255, 255, 255, 0.8);
		background: transparent;
		border: none;
		border-radius: 6px;
		cursor: pointer;
		transition:
			background 0.15s ease,
			color 0.15s ease;
	}

	.step:hover {
		background: rgba(255, 255, 255, 0.18);
		color: #fff;
	}

	.bottom-pad {
		height: 1.5rem;
	}
</style>
