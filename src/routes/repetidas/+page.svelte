<script lang="ts">
	import { collection } from '$lib/stores/collection.svelte';
	import { entryOf, sectionOf } from '$lib/catalog';

	// Igual que el RepeatsTab del móvil: entradas con repeats > 0 (ya ordenadas
	// por id por el store) y la suma total de repetidas.
	const entries = $derived(collection.repeatedEntries);
	const total = $derived(collection.totalRepeats);

	// Etiquetas desde el catálogo (degradan elegante si el id no está catalogado).
	function labelFor(id: number): string {
		const e = entryOf(id);
		if (e?.name) return e.name;
		const s = sectionOf(id);
		if (s?.kind === 'team') return 'Jugador';
		return `Estampa #${id}`;
	}
	function subFor(id: number): string {
		const s = sectionOf(id);
		if (!s) return '';
		return s.group ? `Grupo ${s.group} · ${s.title}` : s.title;
	}
</script>

<h1 class="panel-heading">Repetidas</h1>

{#if entries.length === 0}
	<div class="empty">
		<p class="faint">No tienes estampitas repetidas</p>
	</div>
{:else}
	<p class="panel-sub">
		{entries.length} estampitas repetidas ({total} en total)
	</p>

	<ul class="list">
		{#each entries as [id, repeats] (id)}
			<li class="glass-card row">
				<div class="badge">{id}</div>

				<div class="meta">
					<span class="title">{labelFor(id)}</span>
					{#if subFor(id)}<span class="sub faint">{subFor(id)}</span>{/if}
				</div>

				<div class="controls">
					<button
						class="step"
						type="button"
						aria-label="Quitar una repetida de la estampa {id}"
						onclick={() => collection.decrement(id)}
					>
						−
					</button>

					<span class="pill pill--orange">{repeats}</span>

					<button
						class="step"
						type="button"
						aria-label="Agregar una repetida a la estampa {id}"
						onclick={() => collection.tap(id)}
					>
						+
					</button>
				</div>
			</li>
		{/each}
	</ul>
{/if}

<style>
	/* Estado vacío centrado dentro del panel del layout. */
	.empty {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 50vh;
		text-align: center;
	}

	.empty p {
		font-size: 1rem;
		margin: 0;
	}

	.list {
		list-style: none;
		margin: 1rem 0 0;
		padding: 0 0 2.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.row {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		padding: 0.7rem 0.9rem;
	}

	/* Cuadro índigo a la izquierda con el id en blanco. */
	.badge {
		flex: 0 0 auto;
		width: 2.5rem;
		height: 2.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 8px;
		background: var(--indigo-400);
		color: #fff;
		font-weight: 700;
		font-size: 0.9rem;
	}

	.meta {
		flex: 1 1 auto;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
	}

	.title {
		font-size: 1rem;
		font-weight: 600;
		color: var(--text);
	}

	.sub {
		font-size: 0.75rem;
	}

	.controls {
		flex: 0 0 auto;
		display: flex;
		align-items: center;
		gap: 0.55rem;
	}

	.step {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		font: inherit;
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1;
		color: var(--text);
		background: var(--glass-bg);
		border: 1px solid var(--glass-border);
		border-radius: 8px;
		cursor: pointer;
		transition:
			background 0.18s ease,
			border-color 0.18s ease,
			transform 0.05s ease;
	}

	.step:hover {
		background: var(--glass-bg-strong);
		border-color: var(--glass-border-strong);
	}

	.step:active {
		transform: translateY(1px);
	}
</style>
