/**
 * Verificación del flujo Exportar/Importar de la sección "Cargar Álbum".
 * Prueba el round-trip (encode→decode) y las dos semánticas de importación,
 * replicando EXACTAMENTE los algoritmos de `collection.replaceAll`/`merge`
 * (el store no se puede importar aquí porque depende de `$app/environment`).
 * Correr: `npx tsx scripts/verify-cargar-album.ts`
 */
import { encode, decode, type OwnedMap } from '../src/lib/exchange.ts';

let failures = 0;
function check(name: string, cond: boolean, extra?: unknown) {
	if (cond) console.log(`  ok  ${name}`);
	else {
		failures++;
		console.error(`FAIL  ${name}`, extra ?? '');
	}
}
function eqMap(a: OwnedMap, b: OwnedMap): boolean {
	const ak = Object.keys(a).sort();
	const bk = Object.keys(b).sort();
	if (ak.length !== bk.length) return false;
	return ak.every((k, i) => k === bk[i] && a[Number(k)] === b[Number(k)]);
}

// — réplicas verbatim de la lógica del store —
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
function replaceAll(_current: OwnedMap, incoming: OwnedMap): OwnedMap {
	return sanitize(incoming);
}
function merge(current: OwnedMap, incoming: OwnedMap): OwnedMap {
	const result: OwnedMap = { ...current };
	for (const [k, v] of Object.entries(sanitize(incoming))) {
		const id = Number(k);
		result[id] = id in result ? Math.max(result[id] ?? 0, v) : v;
	}
	return result;
}

const TOTAL = 980;

// 1) Round-trip exportar → importar conserva la colección tal cual.
const original: OwnedMap = { 1: 0, 5: 3, 12: 0, 200: 1, 980: 7 };
const exported = encode(original, TOTAL);
const imported = decode(exported);
check('export → import round-trip', imported !== null && eqMap(imported!, original), imported);

// 2) Reemplazar descarta lo actual y deja solo lo importado.
const current: OwnedMap = { 1: 0, 2: 0, 3: 5 };
check('reemplazar deja solo lo importado', eqMap(replaceAll(current, imported!), original));

// 3) Combinar = unión de poseídas.
const a: OwnedMap = { 1: 0, 5: 2 };
const b: OwnedMap = { 5: 4, 9: 0 };
const merged = merge(a, b);
check('combinar: unión de ids', eqMap({ ...merged }, { 1: 0, 5: 4, 9: 0 }));

// 4) Combinar en repetidas toma el MÁXIMO (no suma, no pierde).
check('combinar: repetidas = max(2,4)=4', merged[5] === 4);
check('combinar: conserva la propia (id 1)', merged[1] === 0);
check('combinar: agrega la nueva (id 9)', merged[9] === 0);

// 5) Saneo: ignora ids inválidos y clampa valores raros.
const dirty = { '0': 1, '-3': 2, '5': -1, '7': 2.9, abc: 3 } as unknown as OwnedMap;
const clean = sanitize(dirty);
check('saneo: descarta id 0 y negativos y no-numéricos', !(0 in clean) && !(-3 in clean) && !('abc' in clean), clean);
check('saneo: valor negativo → 0', clean[5] === 0);
check('saneo: decimal truncado (2.9 → 2)', clean[7] === 2);

// 6) Round-trip de una colección vacía (export de colección recién creada).
check('round-trip vacío', eqMap(decode(encode({}, TOTAL))!, {}));

console.log(failures === 0 ? '\nALL PASSED ✅' : `\n${failures} FAILED ❌`);
process.exit(failures === 0 ? 0 : 1);
