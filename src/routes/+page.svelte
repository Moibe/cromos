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
</script>

<section class="collector">
	<header class="head">
		<h1 class="panel-heading">Tienes {collection.ownedCount} de {TOTAL_STAMPS} estampitas</h1>
		<p class="panel-sub">El álbum, sección por sección. Click para marcar · click derecho para quitar.</p>
	</header>

	{#each SECTIONS as section (section.key)}
		{@const owned = ownedIn(section)}
		{@const size = section.endId - section.startId + 1}
		{@const complete = owned === size}
		<div class="album-section">
			<div class="sec-head" class:complete>
				{#if section.group}
					<span class="grp-badge">Grupo {section.group}</span>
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

	/* ─── Sección de álbum ──────────────────────────────────────────────────── */
	.album-section {
		margin-bottom: 1.4rem;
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
