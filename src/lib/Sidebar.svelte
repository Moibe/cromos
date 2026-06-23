<script lang="ts">
	// Barra lateral "de vidrio" con tilt 3D. Es la navegación principal: las 4
	// secciones de la app (portadas del bottom-nav del móvil). Marca la activa
	// según la ruta actual. Publica su ancho a --sidebar-width.
	import { page } from '$app/state';

	let {
		collapsed = false,
		toggleCollapsed
	}: {
		collapsed?: boolean;
		toggleCollapsed: () => void;
	} = $props();

	type NavItem = { href: string; label: string; icon: string };

	// Iconos como paths SVG (sin dependencias).
	const items: NavItem[] = [
		{ href: '/', label: 'Coleccionador', icon: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z' },
		{ href: '/repetidas', label: 'Repetidas', icon: 'M8 8h11v11H8zM4 4h11v2H6v9H4z' },
		{ href: '/intercambio', label: 'Intercambio', icon: 'M8 7h11l-3-3M16 17H5l3 3' },
		{ href: '/estadisticas', label: 'Estadísticas', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
		{
			href: '/cargar-album',
			label: 'Cargar Álbum',
			icon: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3'
		}
	];

	function isActive(href: string): boolean {
		return href === '/' ? page.url.pathname === '/' : page.url.pathname === href;
	}

	let tiltX = $state(0);
	let tiltY = $state(0);
	let sidebarWidth = $state(240);

	$effect(() => {
		if (typeof document !== 'undefined' && !collapsed) {
			document.documentElement.style.setProperty('--sidebar-width', `${sidebarWidth}px`);
		}
	});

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

	function handleCollapseClick(e: MouseEvent) {
		e.stopPropagation();
		tiltX = 0;
		tiltY = 0;
		toggleCollapsed();
	}
</script>

{#if !collapsed}
	<aside
		class="sidebar"
		style="transform: perspective(900px) rotateX({tiltX}deg) rotateY({tiltY}deg);"
		bind:clientWidth={sidebarWidth}
		onmousemove={handleMove}
		onmouseleave={handleLeave}
	>
		<nav>
			{#each items as item (item.href)}
				<a
					href={item.href}
					class="nav-item"
					aria-current={isActive(item.href) ? 'page' : undefined}
				>
					<svg
						class="nav-ico"
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d={item.icon} />
					</svg>
					<span>{item.label}</span>
				</a>
			{/each}
		</nav>

		<div class="sidebar-footer">
			<button
				type="button"
				class="collapse-btn"
				onclick={handleCollapseClick}
				aria-label="Replegar barra"
			>
				<svg
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2.2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="m15 18-6-6 6-6" />
				</svg>
			</button>
		</div>
	</aside>
{:else}
	<button type="button" class="reveal-handle" onclick={toggleCollapsed} aria-label="Mostrar barra">
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2.2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="m9 18 6-6-6-6" />
		</svg>
	</button>
{/if}

<style>
	.sidebar {
		position: fixed;
		top: calc(2rem + var(--topnav-height, 64px));
		left: 1rem;
		bottom: 1rem;
		box-sizing: border-box;
		width: max-content;
		min-width: 240px;
		max-width: 380px;
		padding: 1.5rem 1rem;
		display: flex;
		flex-direction: column;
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
	}

	nav {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		scrollbar-width: none;
		-ms-overflow-style: none;
	}

	nav::-webkit-scrollbar {
		display: none;
	}

	.nav-item {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding: 0.7rem 0.95rem;
		color: rgba(255, 255, 255, 0.92);
		text-decoration: none;
		font-size: 0.95rem;
		letter-spacing: 0.01em;
		border-radius: 8px;
		border: 1px solid transparent;
		text-shadow:
			0 0 8px rgba(255, 255, 255, 0.22),
			0 0 18px rgba(255, 255, 255, 0.1);
		transition:
			background 0.18s ease,
			border-color 0.18s ease;
	}

	.nav-ico {
		flex-shrink: 0;
		color: rgba(197, 202, 233, 0.85);
	}

	.nav-item:hover {
		background: rgba(255, 255, 255, 0.09);
		border-color: rgba(255, 255, 255, 0.16);
	}

	.nav-item[aria-current='page'] {
		color: #fff;
		background: rgba(92, 107, 192, 0.28);
		border-color: rgba(159, 168, 218, 0.5);
		box-shadow: 0 0 0 1px rgba(92, 107, 192, 0.18) inset;
	}

	.nav-item[aria-current='page'] .nav-ico {
		color: #fff;
	}

	.sidebar-footer {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-top: auto;
		padding-top: 1rem;
		border-top: 1px solid rgba(255, 255, 255, 0.08);
	}

	.collapse-btn,
	.reveal-handle {
		background: rgba(255, 255, 255, 0.04);
		border: 1px solid rgba(255, 255, 255, 0.14);
		border-radius: 8px;
		padding: 0.4rem 0.5rem;
		color: rgba(255, 255, 255, 0.85);
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font: inherit;
		transition:
			background 0.18s ease,
			border-color 0.18s ease,
			color 0.18s ease;
	}

	.collapse-btn:hover,
	.reveal-handle:hover {
		background: rgba(255, 255, 255, 0.1);
		border-color: rgba(255, 255, 255, 0.24);
		color: #fff;
	}

	.reveal-handle {
		position: fixed;
		left: 0.75rem;
		top: 50%;
		transform: translateY(-50%);
		padding: 0.55rem 0.45rem;
		border-radius: 12px;
		border: 1px solid #fff;
		background: rgba(255, 255, 255, 0.012);
		backdrop-filter: blur(8px) saturate(110%);
		-webkit-backdrop-filter: blur(8px) saturate(110%);
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.08),
			0 4px 16px rgba(0, 0, 0, 0.12);
		z-index: 10;
	}
</style>
