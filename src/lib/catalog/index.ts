/**
 * Ensambla y expone el CATÁLOGO del álbum (capa de metadata sobre el store).
 *
 * Layout de ids (Mundial 2026, 980 estampas):
 *   - Apertura/intro:            ids 1 .. 9          (9 estampas, foil)
 *   - 48 equipos × 20:           ids 10 .. 969       (960 estampas)
 *   - FIFA World Cup History:    ids 970 .. 980      (11 estampas, foil)
 *
 * Por equipo (slots 1..20): #1 escudo (foil), #13 foto, resto jugadores.
 *
 * Importante: este módulo es PURO y de solo lectura. No toca localStorage, ni el
 * codec de exchange.ts, ni el store. Si un id no tiene entry, los componentes
 * degradan al render genérico ("Estampa #id").
 */

import { TOTAL_STAMPS } from '../config';
import {
	TEAMS,
	INTRO,
	HISTORY_COUNT,
	PER_TEAM,
	SHIELD_SLOT,
	TEAM_PHOTO_SLOT
} from './data';
import type { Catalog, CatalogEntry, Section, StickerType } from './types';

function build(): Catalog {
	const entries: Record<number, CatalogEntry> = {};
	const sections: Section[] = [];
	let id = 1;
	let order = 0;

	// ── Apertura / intro ─────────────────────────────────────────────────────
	const introStart = id;
	for (const title of INTRO) {
		entries[id] = {
			id,
			sectionKey: 'intro',
			type: 'special-intro',
			foil: true,
			name: title,
			confidence: 'assumed'
		};
		id++;
	}
	sections.push({
		key: 'intro',
		kind: 'intro',
		title: 'Apertura',
		order: order++,
		startId: introStart,
		endId: id - 1
	});

	// ── 48 equipos × 20 ──────────────────────────────────────────────────────
	for (const team of TEAMS) {
		const start = id;
		for (let slot = 1; slot <= PER_TEAM; slot++) {
			// Jugador por defecto: slot conocido, SIN nombre a propósito (no se
			// tiene licencia). Es un dato completo, no provisional → 'confirmed'.
			let type: StickerType = 'player';
			let foil = false;
			let name: string | undefined;
			let confidence: CatalogEntry['confidence'] = 'confirmed';

			if (slot === SHIELD_SLOT) {
				type = 'shield';
				foil = true;
				name = `Escudo · ${team.name}`;
				confidence = 'confirmed';
			} else if (slot === TEAM_PHOTO_SLOT) {
				type = 'team-photo';
				name = `Plantilla · ${team.name}`;
				confidence = 'assumed';
			}

			entries[id] = {
				id,
				sectionKey: `team:${team.code}`,
				type,
				foil,
				name,
				teamSlot: slot,
				confidence
			};
			id++;
		}
		sections.push({
			key: `team:${team.code}`,
			kind: 'team',
			title: team.name,
			group: team.group,
			countryCode: team.code,
			iso2: team.iso2,
			order: order++,
			startId: start,
			endId: id - 1
		});
	}

	// ── FIFA World Cup History ───────────────────────────────────────────────
	const histStart = id;
	for (let i = 1; i <= HISTORY_COUNT; i++) {
		entries[id] = {
			id,
			sectionKey: 'history',
			type: 'special-history',
			foil: true,
			name: `Campeón histórico ${i}`,
			confidence: 'placeholder'
		};
		id++;
	}
	sections.push({
		key: 'history',
		kind: 'history',
		title: 'FIFA World Cup History',
		order: order++,
		startId: histStart,
		endId: id - 1
	});

	return { entries, sections, totalStamps: id - 1 };
}

export const CATALOG: Catalog = build();
export const SECTIONS: Section[] = CATALOG.sections;

const sectionByKey = new Map(SECTIONS.map((s) => [s.key, s]));

/** Metadata de una estampa, o undefined si el id no está catalogado. */
export function entryOf(id: number): CatalogEntry | undefined {
	return CATALOG.entries[id];
}

/** Sección a la que pertenece un id, o undefined. */
export function sectionOf(id: number): Section | undefined {
	const entry = CATALOG.entries[id];
	return entry ? sectionByKey.get(entry.sectionKey) : undefined;
}

/** Lista de ids (inclusive) que abarca una sección. */
export function idsOf(section: Section): number[] {
	return Array.from(
		{ length: section.endId - section.startId + 1 },
		(_, i) => section.startId + i
	);
}

/**
 * Valida que el catálogo cubra exactamente TOTAL_STAMPS. Se usa en el verifier
 * (scripts/verify-catalog.ts); lanza si hay descuadre.
 */
export function assertCatalogValid(): void {
	if (CATALOG.totalStamps !== TOTAL_STAMPS) {
		throw new Error(
			`[catalog] totalStamps=${CATALOG.totalStamps} != TOTAL_STAMPS=${TOTAL_STAMPS}`
		);
	}
}

export type { Catalog, CatalogEntry, Section, StickerType } from './types';
