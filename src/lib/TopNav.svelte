<script lang="ts">
	// Barra superior "de vidrio" con tilt 3D al pasar el mouse (parallax).
	// Muestra el título del álbum y el progreso global de la colección.
	import { APP_TITLE, APP_NAME, TOTAL_STAMPS } from '$lib/config';
	import { collection } from '$lib/stores/collection.svelte';

	let tiltX = $state(0);
	let tiltY = $state(0);

	const owned = $derived(collection.ownedCount);
	const pct = $derived(Math.round((owned / TOTAL_STAMPS) * 100));

	function handleMove(e: MouseEvent) {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
		const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
		const MAX = 1.2;
		tiltX = -ny * MAX;
		tiltY = nx * MAX;
	}

	function handleLeave() {
		tiltX = 0;
		tiltY = 0;
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<header
	class="topnav"
	style="transform: perspective(900px) rotateX({tiltX}deg) rotateY({tiltY}deg);"
	onmousemove={handleMove}
	onmouseleave={handleLeave}
>
	<a href="/" class="brand" aria-label="Inicio">
		<span class="brand-mark" aria-hidden="true"></span>
		<span class="brand-text">
			<span class="brand-title">{APP_TITLE}</span>
			<span class="brand-sub">{APP_NAME}</span>
		</span>
	</a>

	<div class="spacer"></div>

	<div class="progress" title="{owned} de {TOTAL_STAMPS} estampas">
		<span class="progress-count">{owned}<span class="progress-total">/{TOTAL_STAMPS}</span></span>
		<span class="progress-pct">{pct}%</span>
	</div>
</header>

<style>
	.topnav {
		position: fixed;
		top: 1rem;
		left: 1rem;
		right: 1rem;
		height: var(--topnav-height, 64px);
		padding: 0 1.25rem;
		box-sizing: border-box;
		display: flex;
		align-items: center;
		background: rgba(255, 255, 255, 0.012);
		backdrop-filter: blur(8px) saturate(110%);
		-webkit-backdrop-filter: blur(8px) saturate(110%);
		border: 1px solid #fff;
		border-radius: 16px;
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.08),
			0 4px 16px rgba(0, 0, 0, 0.12);
		transition: transform 0.18s ease-out;
		will-change: transform;
		user-select: none;
		z-index: 9;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		color: rgba(255, 255, 255, 0.98);
		text-decoration: none;
		border-radius: 8px;
		padding: 0.25rem 0.4rem;
		transition: background 0.18s ease;
	}

	.brand:hover {
		background: rgba(255, 255, 255, 0.05);
	}

	.brand-mark {
		width: 24px;
		height: 24px;
		border-radius: 6px;
		background: linear-gradient(135deg, #c5cae9, #3f51b5);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4);
	}

	.brand-text {
		display: flex;
		flex-direction: column;
		line-height: 1.05;
	}

	.brand-title {
		font-size: 1.15rem;
		font-weight: 700;
		letter-spacing: 0.005em;
		text-shadow:
			0 0 10px rgba(255, 255, 255, 0.28),
			0 0 24px rgba(255, 255, 255, 0.14);
	}

	.brand-sub {
		font-size: 0.72rem;
		color: rgba(255, 255, 255, 0.6);
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.spacer {
		flex: 1;
	}

	.progress {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		line-height: 1.1;
	}

	.progress-count {
		font-size: 1.05rem;
		font-weight: 700;
	}

	.progress-total {
		font-size: 0.8rem;
		color: rgba(255, 255, 255, 0.55);
		font-weight: 600;
	}

	.progress-pct {
		font-size: 0.72rem;
		color: var(--accent, #9fa8da);
		font-weight: 600;
	}
</style>
