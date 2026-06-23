import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter()
		})
	],

	// Pre-empaqueta estas deps al arrancar en lugar de descubrirlas en caliente la
	// primera vez que se entra a /intercambio. Si no, Vite re-optimiza a media
	// sesión y fuerza un reload que rompe la navegación SPA (el import() dinámico
	// de la página falla → SvelteKit muestra "500 Internal Error").
	optimizeDeps: {
		include: ['qrcode', 'qr-scanner']
	}
});
