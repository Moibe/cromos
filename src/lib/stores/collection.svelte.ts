/**
 * Store reactivo de la colección. Portado de
 * `mobile/lib/services/storage_service.dart` (Hive) → localStorage.
 *
 * Semántica del valor almacenado (idéntica al móvil):
 *   - ausente   → no la tiene
 *   - 0         → la tiene, sin repetidas
 *   - 1+        → la tiene + esa cantidad de repetidas
 *
 * Es un singleton con estado runes ($state), así que cualquier componente que
 * lo importe lee/escribe el mismo estado reactivo y persiste en localStorage.
 */

import { browser } from '$app/environment';
import { TOTAL_STAMPS } from '$lib/config';
import { encode, type OwnedMap } from '$lib/exchange';

const STORAGE_KEY = 'cromos:owned';

function load(): OwnedMap {
	if (!browser) return {};
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return {};
		const parsed = JSON.parse(raw) as Record<string, unknown>;
		const map: OwnedMap = {};
		for (const [k, v] of Object.entries(parsed)) {
			map[Number(k)] = typeof v === 'number' ? v : 0;
		}
		return map;
	} catch {
		return {};
	}
}

/**
 * Limpia un mapa que viene de fuera (importado de un código) antes de confiar en
 * él: solo ids enteros >= 1, y valores numéricos (negativos → 0, decimales
 * truncados). Mantiene la semántica: 0 = la tiene sin repetidas, 1+ = repetidas.
 */
function sanitize(map: OwnedMap): OwnedMap {
	const clean: OwnedMap = {};
	for (const [k, v] of Object.entries(map)) {
		const id = Number(k);
		if (Number.isInteger(id) && id >= 1) {
			clean[id] = typeof v === 'number' && v > 0 ? Math.floor(v) : 0;
		}
	}
	return clean;
}

class CollectionStore {
	/** Mapa reactivo id -> repetidas. */
	owned = $state<OwnedMap>(load());

	private persist(): void {
		if (!browser) return;
		localStorage.setItem(STORAGE_KEY, JSON.stringify(this.owned));
	}

	// ─── lecturas ──────────────────────────────────────────────────────────────

	has(id: number): boolean {
		return id in this.owned;
	}

	repeatsOf(id: number): number {
		return this.owned[id] ?? 0;
	}

	/** Cuántas estampas distintas posee el usuario. */
	get ownedCount(): number {
		return Object.keys(this.owned).length;
	}

	/** Entradas con al menos una repetida, ordenadas por id. */
	get repeatedEntries(): Array<[number, number]> {
		return Object.entries(this.owned)
			.map(([k, v]) => [Number(k), v] as [number, number])
			.filter(([, v]) => v > 0)
			.sort((a, b) => a[0] - b[0]);
	}

	/** Suma total de repetidas. */
	get totalRepeats(): number {
		return this.repeatedEntries.reduce((sum, [, v]) => sum + v, 0);
	}

	/** Payload base64 para el QR de intercambio. */
	get qrData(): string {
		return encode(this.owned, TOTAL_STAMPS);
	}

	// ─── mutaciones ──────────────────────────────────────────────────────────────

	/** Tap: si no la tiene la marca (0); si ya la tiene suma +1 repetida. */
	tap(id: number): void {
		if (id in this.owned) {
			this.owned[id] = (this.owned[id] ?? 0) + 1;
		} else {
			this.owned[id] = 0;
		}
		this.persist();
	}

	/**
	 * Decrementa repetidas. Si ya tiene 0 repetidas, la desmarca por completo.
	 */
	decrement(id: number): void {
		if (!(id in this.owned)) return;
		const count = this.owned[id] ?? 0;
		if (count <= 0) {
			delete this.owned[id];
		} else {
			this.owned[id] = count - 1;
		}
		this.persist();
	}

	/** Desmarca una estampa por completo (la quita de la colección). */
	remove(id: number): void {
		if (id in this.owned) {
			delete this.owned[id];
			this.persist();
		}
	}

	/** Borra toda la colección. */
	clear(): void {
		this.owned = {};
		this.persist();
	}

	/**
	 * Reemplaza por completo la colección con la importada (restaurar / mover a
	 * otro dispositivo). Lo que hubiera antes se descarta.
	 */
	replaceAll(map: OwnedMap): void {
		this.owned = sanitize(map);
		this.persist();
	}

	/**
	 * Combina la colección actual con la importada (unión de poseídas). Para una
	 * estampa presente en ambas se queda con el MAYOR número de repetidas, así
	 * nunca se pierde nada ni se inflan los conteos.
	 */
	merge(map: OwnedMap): void {
		const result: OwnedMap = { ...this.owned };
		for (const [k, v] of Object.entries(sanitize(map))) {
			const id = Number(k);
			result[id] = id in result ? Math.max(result[id] ?? 0, v) : v;
		}
		this.owned = result;
		this.persist();
	}
}

export const collection = new CollectionStore();
