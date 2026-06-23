<script lang="ts">
	import { collection } from '$lib/stores/collection.svelte';
	import { TOTAL_STAMPS } from '$lib/config';
	import { SECTIONS, idsOf, type Section } from '$lib/catalog';

	// ─── Métricas globales (reactivas vía $derived) ──────────────────────────────
	const ownedCount = $derived(collection.ownedCount);
	const missing = $derived(TOTAL_STAMPS - ownedCount);
	const totalRepeats = $derived(collection.totalRepeats);
	const withRepeats = $derived(collection.repeatedEntries.length);

	const percent = $derived(
		TOTAL_STAMPS > 0 ? Math.round((ownedCount / TOTAL_STAMPS) * 100) : 0
	);

	// ─── Anillo SVG ───────────────────────────────────────────────────────────────
	const RADIUS = 70;
	const CIRC = 2 * Math.PI * RADIUS;
	const fraction = $derived(TOTAL_STAMPS > 0 ? ownedCount / TOTAL_STAMPS : 0);
	const dashOffset = $derived(CIRC * (1 - fraction));

	// ─── Progreso por sección (apertura · equipos por grupo · historia) ───────────
	interface SectionStat {
		section: Section;
		owned: number;
		size: number;
	}

	const sectionStats = $derived<SectionStat[]>(
		SECTIONS.map((section) => {
			let owned = 0;
			for (let id = section.startId; id <= section.endId; id++) {
				if (collection.has(id)) owned++;
			}
			return { section, owned, size: section.endId - section.startId + 1 };
		})
	);

	const completeSections = $derived(sectionStats.filter((s) => s.owned === s.size).length);
</script>

<header>
	<h1 class="panel-heading">Estadísticas</h1>
	<p class="panel-sub">Tu avance en el álbum: {TOTAL_STAMPS} estampas en {SECTIONS.length} secciones.</p>
</header>

<!-- ─── Completitud destacada: anillo SVG ───────────────────────────────────── -->
<section class="completion glass-card">
	<div class="ring-wrap">
		<svg class="ring" viewBox="0 0 180 180" role="img" aria-label="{percent}% completado">
			<circle class="ring-track" cx="90" cy="90" r={RADIUS} />
			<circle
				class="ring-fill"
				cx="90"
				cy="90"
				r={RADIUS}
				stroke-dasharray={CIRC}
				stroke-dashoffset={dashOffset}
			/>
			<text class="ring-pct" x="90" y="86">{percent}%</text>
			<text class="ring-count" x="90" y="112">{ownedCount} / {TOTAL_STAMPS}</text>
		</svg>
	</div>
	<div class="completion-text">
		<div class="section-header">
			<span class="title">Completitud</span>
		</div>
		<p class="muted completion-line">
			Llevas <strong>{ownedCount}</strong> estampas distintas y te faltan
			<strong>{missing}</strong>.
		</p>
		<div class="bar" aria-hidden="true">
			<div class="bar-fill" style="width: {percent}%"></div>
		</div>
	</div>
</section>

<!-- ─── Tarjetas de métricas ─────────────────────────────────────────────────── -->
<section class="metrics">
	<div class="glass-card metric">
		<span class="metric-value">{ownedCount}</span>
		<span class="metric-label muted">Poseídas</span>
	</div>
	<div class="glass-card metric">
		<span class="metric-value">{missing}</span>
		<span class="metric-label muted">Faltantes</span>
	</div>
	<div class="glass-card metric">
		<span class="metric-value metric-value--orange">{totalRepeats}</span>
		<span class="metric-label muted">Repetidas (total)</span>
	</div>
	<div class="glass-card metric">
		<span class="metric-value">{withRepeats}</span>
		<span class="metric-label muted">Con repetidas</span>
	</div>
</section>

<!-- ─── Progreso por sección ─────────────────────────────────────────────────── -->
<section class="by-section glass-card">
	<div class="section-header by-section-head">
		<span class="title">Progreso por sección</span>
		<span class="pill pill--accent">{completeSections}/{SECTIONS.length} completas</span>
	</div>
	<div class="section-list thin-scroll">
		{#each sectionStats as { section, owned, size } (section.key)}
			{@const complete = owned === size}
			<div class="section-row" class:complete>
				<span class="sec-name">
					{#if section.group}<span class="grp">{section.group}</span>{/if}
					{#if section.iso2}<span class="fi fi-{section.iso2} flag" aria-hidden="true"></span>{/if}
					{section.title}
				</span>
				<div class="mini-bar" aria-hidden="true">
					<div
						class="mini-bar-fill"
						class:full={complete}
						style="width: {size > 0 ? (owned / size) * 100 : 0}%"
					></div>
				</div>
				<span class="sec-count" class:done={complete}>{owned}/{size}</span>
			</div>
		{/each}
	</div>
</section>

<div class="bottom-pad"></div>

<style>
	header {
		margin-bottom: 1.1rem;
	}

	/* ─── Completitud ──────────────────────────────────────────────────────────── */
	.completion {
		display: flex;
		align-items: center;
		gap: 1.4rem;
		padding: 1.25rem 1.4rem;
		margin-bottom: 1rem;
		flex-wrap: wrap;
	}

	.ring-wrap {
		flex: 0 0 auto;
	}

	.ring {
		width: 150px;
		height: 150px;
		transform: rotate(-90deg);
	}

	.ring-track {
		fill: none;
		stroke: var(--glass-bg-strong);
		stroke-width: 14;
	}

	.ring-fill {
		fill: none;
		stroke: var(--indigo-400);
		stroke-width: 14;
		stroke-linecap: round;
		filter: drop-shadow(0 0 6px rgba(92, 107, 192, 0.6));
		transition: stroke-dashoffset 0.5s ease;
	}

	.ring-pct,
	.ring-count {
		transform: rotate(90deg);
		transform-origin: 90px 90px;
		text-anchor: middle;
		fill: var(--text);
	}

	.ring-pct {
		font-size: 2.1rem;
		font-weight: 800;
	}

	.ring-count {
		font-size: 0.85rem;
		font-weight: 600;
		fill: var(--text-muted);
	}

	.completion-text {
		flex: 1 1 220px;
		min-width: 200px;
	}

	.completion-line {
		margin: 0.5rem 0 0.9rem;
		font-size: 0.95rem;
	}

	.completion-line strong {
		color: var(--accent-strong);
		font-weight: 700;
	}

	.bar {
		height: 14px;
		border-radius: 999px;
		background: var(--glass-bg-strong);
		overflow: hidden;
		border: 1px solid var(--glass-border);
	}

	.bar-fill {
		height: 100%;
		border-radius: 999px;
		background: linear-gradient(90deg, var(--indigo-400), var(--indigo-300));
		transition: width 0.5s ease;
	}

	/* ─── Tarjetas de métricas ─────────────────────────────────────────────────── */
	.metrics {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
		gap: 0.8rem;
		margin-bottom: 1rem;
	}

	.metric {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.2rem;
		padding: 0.95rem 1.05rem;
	}

	.metric-value {
		font-size: 1.8rem;
		font-weight: 800;
		line-height: 1;
		color: var(--text);
	}

	.metric-value--orange {
		color: var(--orange);
	}

	.metric-label {
		font-size: 0.85rem;
	}

	/* ─── Progreso por sección ─────────────────────────────────────────────────── */
	.by-section {
		padding: 1rem 0.4rem 1rem 1.1rem;
	}

	.by-section-head {
		justify-content: space-between;
		padding-right: 0.7rem;
		margin-bottom: 0.7rem;
	}

	.section-list {
		max-height: 360px;
		overflow-y: auto;
		padding-right: 0.55rem;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.section-row {
		display: grid;
		grid-template-columns: minmax(7rem, 1fr) 2fr 3rem;
		align-items: center;
		gap: 0.7rem;
		padding: 0.18rem 0;
	}

	.sec-name {
		font-size: 0.82rem;
		color: var(--text-muted);
		font-weight: 600;
		display: flex;
		align-items: center;
		gap: 0.35rem;
		min-width: 0;
	}

	.sec-name .grp {
		flex: 0 0 auto;
		font-size: 0.62rem;
		font-weight: 700;
		padding: 0.05rem 0.3rem;
		border-radius: 4px;
		background: rgba(159, 168, 218, 0.22);
		color: var(--accent-strong);
	}

	.sec-name .flag.fi {
		flex: 0 0 auto;
		width: 1.15rem;
		height: 0.82rem;
		border-radius: 2px;
		box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
	}

	.mini-bar {
		height: 8px;
		border-radius: 999px;
		background: var(--glass-bg-strong);
		overflow: hidden;
	}

	.mini-bar-fill {
		height: 100%;
		border-radius: 999px;
		background: var(--indigo-400);
		transition: width 0.4s ease;
	}

	.mini-bar-fill.full {
		background: var(--accent-strong);
	}

	.sec-count {
		font-size: 0.8rem;
		font-variant-numeric: tabular-nums;
		text-align: right;
		color: var(--text-muted);
		font-weight: 600;
	}

	.sec-count.done {
		color: var(--accent-strong);
	}

	.bottom-pad {
		height: 1.5rem;
	}
</style>
