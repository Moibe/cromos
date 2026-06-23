/**
 * Configuración del álbum. Portado de `mobile/lib/services/config_service.dart`
 * + `mobile/assets/config.json`.
 *
 * Para cambiar de álbum (otro mundial, otra colección) solo edita `rawConfig`.
 * `default_page_size` controla cuántas estampas entran por página del coleccionador.
 */

export interface AlbumPage {
	pageNumber: number;
	start: number;
	end: number;
}

/** Cantidad de estampas que abarca una página (inclusive). */
export function pageSize(p: AlbumPage): number {
	return p.end - p.start + 1;
}

interface RawConfig {
	app_title: string;
	total_stamps: number;
	default_page_size: number;
	app_name: string;
	default_collection: string;
	/** Páginas personalizadas opcionales; si se omite se generan uniformes. */
	pages?: { start: number; end: number }[];
}

const rawConfig: RawConfig = {
	app_title: 'Mundial 2026',
	total_stamps: 980,
	default_page_size: 8,
	app_name: 'Coleccionador',
	default_collection: 'Album 1'
};

export const APP_TITLE = rawConfig.app_title;
export const APP_NAME = rawConfig.app_name;
export const TOTAL_STAMPS = rawConfig.total_stamps;
export const DEFAULT_PAGE_SIZE = rawConfig.default_page_size;
export const DEFAULT_COLLECTION = rawConfig.default_collection;

/** Construye las páginas del álbum (personalizadas o uniformes). */
function buildPages(): AlbumPage[] {
	if (rawConfig.pages && rawConfig.pages.length > 0) {
		return rawConfig.pages.map((p, i) => ({
			pageNumber: i + 1,
			start: p.start,
			end: p.end
		}));
	}

	const pages: AlbumPage[] = [];
	const total = rawConfig.total_stamps;
	const size = rawConfig.default_page_size;
	for (let i = 0; i < total; i += size) {
		const start = i + 1;
		const end = i + size > total ? total : i + size;
		pages.push({ pageNumber: pages.length + 1, start, end });
	}
	return pages;
}

export const PAGES: AlbumPage[] = buildPages();
export const TOTAL_PAGES = PAGES.length;
