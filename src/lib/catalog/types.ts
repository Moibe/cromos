/**
 * Tipos de la CAPA DE CATÁLOGO: metadata por estampa (id → qué es).
 *
 * Es una capa de SOLO LECTURA que vive ENCIMA del store id-based. La colección
 * sigue siendo `id → repetidas` (ver stores/collection.svelte.ts) y el codec de
 * intercambio (exchange.ts) NO se entera de nada de esto. El `id` 1..N es la
 * única llave compartida entre ambas capas.
 *
 * Estructura del álbum Mundial 2026 (Panini, 980 estampas):
 *   - Apertura/intro (9)  ·  48 equipos × 20 (960)  ·  FIFA World Cup History (11)
 *   - Por equipo: #1 escudo (foil), #13 foto de equipo, resto jugadores.
 */

/** Tipo de estampa dentro de una sección. */
export type StickerType =
	| 'shield' // escudo/emblema de la federación (foil)
	| 'team-photo' // foto/plantilla del equipo
	| 'player' // retrato de jugador
	| 'special-intro' // apertura: emblema, mascotas, eslogan, balón, sedes
	| 'special-history'; // FIFA World Cup History (campeones del pasado)

/** Qué tan firme es el dato (honestidad: hay cosas confirmadas y otras asumidas). */
export type Confidence = 'confirmed' | 'assumed' | 'placeholder';

/** Sección de alto nivel del álbum (apertura, un equipo, historia). */
export interface Section {
	key: string; // 'intro' | 'team:MEX' | 'history'
	kind: 'intro' | 'team' | 'history';
	title: string; // "México", "Apertura", "FIFA World Cup History"
	group?: string; // 'A'..'L' (solo equipos)
	countryCode?: string; // 'MEX','RSA',... (solo equipos)
	iso2?: string; // código de bandera flag-icons (solo equipos; ej. 'mx','gb-eng')
	order: number; // orden de aparición en el álbum
	startId: number; // primer id (inclusive)
	endId: number; // último id (inclusive)
}

/** Metadata de una estampa individual. Misma llave `id` que el store. */
export interface CatalogEntry {
	id: number; // 1..N
	sectionKey: string; // → Section.key
	type: StickerType;
	foil: boolean;
	name?: string; // etiqueta: escudo/plantilla/especial. Los jugadores NO llevan nombre (sin licencia).
	teamSlot?: number; // posición dentro del equipo (1..20), si aplica
	confidence: Confidence;
}

/** Catálogo completo ensamblado. */
export interface Catalog {
	entries: Record<number, CatalogEntry>; // id → entry
	sections: Section[]; // ordenadas por .order
	totalStamps: number; // debe coincidir con TOTAL_STAMPS de config.ts
}
