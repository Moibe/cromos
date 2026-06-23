<script lang="ts">
	import '$lib/styles/app.css';
	import 'flag-icons/css/flag-icons.min.css';
	import favicon from '$lib/assets/favicon.svg';
	import Sidebar from '$lib/Sidebar.svelte';
	import TopNav from '$lib/TopNav.svelte';

	let { children } = $props();
	let collapsed = $state(false);

	// Usa View Transitions cuando el browser las soporta para animar el repliegue
	// de la barra; si no, hace el cambio directo.
	function withTransition(fn: () => void) {
		if (typeof document !== 'undefined' && 'startViewTransition' in document) {
			(document as unknown as { startViewTransition: (cb: () => void) => void }).startViewTransition(
				fn
			);
		} else {
			fn();
		}
	}

	function toggleCollapsed() {
		withTransition(() => {
			collapsed = !collapsed;
		});
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<TopNav />
<Sidebar {collapsed} {toggleCollapsed} />
<main class={collapsed ? 'collapsed' : ''}>
	<div class="work-scroll thin-scroll">
		{@render children()}
	</div>
</main>

<style>
	main {
		position: fixed;
		top: calc(2rem + var(--topnav-height));
		right: 1rem;
		bottom: 1rem;
		box-sizing: border-box;
		background: rgba(255, 255, 255, 0.012);
		backdrop-filter: blur(8px) saturate(110%);
		-webkit-backdrop-filter: blur(8px) saturate(110%);
		border: 1px solid #fff;
		border-radius: 16px;
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.08),
			0 4px 16px rgba(0, 0, 0, 0.12);
		overflow: hidden;
		transition: left 0.22s ease-out;
		left: calc(var(--sidebar-width, 240px) + 2rem);
	}

	main.collapsed {
		left: 2rem;
	}

	.work-scroll {
		position: absolute;
		top: 16px;
		bottom: 16px;
		left: 0;
		right: 0;
		overflow-y: auto;
		overflow-x: hidden;
		padding: 0 20px;
	}
</style>
