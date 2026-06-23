/**
 * Codifica/decodifica la colección para transmitirla vía QR, y calcula el
 * intercambio entre dos coleccionistas.
 *
 * Portado de `mobile/lib/services/exchange_service.dart`. El formato binario es
 * IDÉNTICO al de la app móvil (mismo layout, little-endian, base64 estándar),
 * así que un QR generado en el móvil se puede escanear en la web y viceversa.
 *
 * Formato binario compacto:
 *   [version:1][totalStamps:2][bitmap:ceil(total/8)][repeatCount:2][entries:3*N]
 *   - bitmap: bit i = estampa (i+1) está poseída
 *   - entries: [stampId:2][count:1] solo para estampas con repeats > 0
 * Todo little-endian, codificado finalmente en base64. ~123 bytes de bitmap
 * para 980 estampas → entra holgado en un QR.
 *
 * `OwnedMap`: clave = id de estampa, valor = nº de repetidas (0 = la tiene sin
 * repetidas, 1+ = cantidad de repetidas).
 */

export type OwnedMap = Record<number, number>;

const VERSION = 1;

// ─── base64 binario (equivalente a base64Encode/Decode de Dart) ──────────────

function bytesToBase64(bytes: Uint8Array): string {
	let binary = '';
	for (let i = 0; i < bytes.length; i++) {
		binary += String.fromCharCode(bytes[i]);
	}
	return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
	const binary = atob(b64);
	const out = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) {
		out[i] = binary.charCodeAt(i);
	}
	return out;
}

// ─── encode / decode ─────────────────────────────────────────────────────────

/** Codifica un ownedMap en un string base64 apto para QR. */
export function encode(ownedMap: OwnedMap, totalStamps: number): string {
	const bitmapBytes = (totalStamps + 7) >> 3;
	const bitmap = new Uint8Array(bitmapBytes);

	// Construir bitmap y lista de repetidas
	const repeats: Array<[number, number]> = [];
	for (const [key, value] of Object.entries(ownedMap)) {
		const id = Number(key);
		if (id >= 1 && id <= totalStamps) {
			bitmap[(id - 1) >> 3] |= 1 << ((id - 1) & 7);
			if (value > 0) {
				repeats.push([id, value]);
			}
		}
	}
	repeats.sort((a, b) => a[0] - b[0]);

	// Header(3) + bitmap + repeatCount(2) + entries(3 c/u)
	const totalSize = 3 + bitmapBytes + 2 + repeats.length * 3;
	const buffer = new ArrayBuffer(totalSize);
	const view = new DataView(buffer);
	let offset = 0;

	// Header
	view.setUint8(offset++, VERSION);
	view.setUint16(offset, totalStamps, true);
	offset += 2;

	// Bitmap
	for (let i = 0; i < bitmapBytes; i++) {
		view.setUint8(offset++, bitmap[i]);
	}

	// Repeat count
	view.setUint16(offset, repeats.length, true);
	offset += 2;

	// Repeat entries
	for (const [id, count] of repeats) {
		view.setUint16(offset, id, true);
		offset += 2;
		view.setUint8(offset++, Math.max(0, Math.min(255, count)));
	}

	return bytesToBase64(new Uint8Array(buffer));
}

/** Decodifica el string del QR de vuelta a un ownedMap. Retorna null si es inválido. */
export function decode(data: string): OwnedMap | null {
	try {
		const bytes = base64ToBytes(data.trim());
		if (bytes.length < 3) return null;

		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		let offset = 0;

		const version = view.getUint8(offset++);
		if (version !== VERSION) return null;

		const totalStamps = view.getUint16(offset, true);
		offset += 2;

		const bitmapBytes = (totalStamps + 7) >> 3;
		if (bytes.length < 3 + bitmapBytes + 2) return null;

		// Leer bitmap
		const result: OwnedMap = {};
		for (let i = 0; i < bitmapBytes; i++) {
			const byte = view.getUint8(offset++);
			for (let bit = 0; bit < 8; bit++) {
				if ((byte & (1 << bit)) !== 0) {
					const stampId = i * 8 + bit + 1;
					if (stampId <= totalStamps) {
						result[stampId] = 0;
					}
				}
			}
		}

		// Leer repetidas
		const repeatCount = view.getUint16(offset, true);
		offset += 2;

		if (bytes.length < offset + repeatCount * 3) return null;

		for (let i = 0; i < repeatCount; i++) {
			const id = view.getUint16(offset, true);
			offset += 2;
			const count = view.getUint8(offset++);
			if (id >= 1 && id <= totalStamps) {
				result[id] = count;
			}
		}

		return result;
	} catch {
		return null;
	}
}

// ─── comparación de intercambio ───────────────────────────────────────────────

export interface ExchangeResult {
	/** Estampas que yo tengo repetidas y el otro NO tiene (yo le doy). id -> repetidas. */
	iCanGive: OwnedMap;
	/** Estampas que el otro tiene repetidas y yo NO tengo (me da). id -> repetidas. */
	theyCanGive: OwnedMap;
	totalStamps: number;
	myOwned: number;
	theirOwned: number;
	myMissing: number;
	theirMissing: number;
	/** Cuántas estampas se pueden intercambiar mutuamente (min de ambas listas). */
	mutualExchangeCount: number;
}

/** Calcula la comparación entre dos colecciones. */
export function compare(
	myMap: OwnedMap,
	theirMap: OwnedMap,
	totalStamps: number
): ExchangeResult {
	const iCanGive: OwnedMap = {};
	const theyCanGive: OwnedMap = {};

	for (let id = 1; id <= totalStamps; id++) {
		const myRepeats = id in myMap ? myMap[id] : -1;
		const theyHave = id in theirMap;

		// Yo tengo repetidas y el otro NO la tiene
		if (myRepeats > 0 && !theyHave) {
			iCanGive[id] = myRepeats;
		}

		const theirRepeats = id in theirMap ? theirMap[id] : -1;
		const iHave = id in myMap;

		// El otro tiene repetidas y yo NO la tengo
		if (theirRepeats > 0 && !iHave) {
			theyCanGive[id] = theirRepeats;
		}
	}

	const myOwned = Object.keys(myMap).length;
	const theirOwned = Object.keys(theirMap).length;
	const giveCount = Object.keys(iCanGive).length;
	const receiveCount = Object.keys(theyCanGive).length;

	return {
		iCanGive,
		theyCanGive,
		totalStamps,
		myOwned,
		theirOwned,
		myMissing: totalStamps - myOwned,
		theirMissing: totalStamps - theirOwned,
		mutualExchangeCount: Math.min(giveCount, receiveCount)
	};
}
