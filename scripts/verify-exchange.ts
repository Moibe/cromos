/**
 * Verificación del codec de intercambio: round-trip, paridad de bytes con el
 * formato Dart, clamp, fronteras y compare(). Correr: `npx tsx scripts/verify-exchange.ts`
 */
import { encode, decode, compare, type OwnedMap } from '../src/lib/exchange.ts';

let failures = 0;
function check(name: string, cond: boolean, extra?: unknown) {
	if (cond) {
		console.log(`  ok  ${name}`);
	} else {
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
function b64ToBytes(b64: string): number[] {
	const bin = atob(b64);
	return Array.from({ length: bin.length }, (_, i) => bin.charCodeAt(i));
}

// 1) Vacío round-trip
check('empty round-trip', eqMap(decode(encode({}, 980))!, {}));

// 2) Bytes exactos para total=10, owned={1:0,3:2}
const exact = encode({ 1: 0, 3: 2 }, 10);
check('exact bytes [1,10,0,5,0,1,0,3,0,2]', JSON.stringify(b64ToBytes(exact)) === JSON.stringify([1, 10, 0, 5, 0, 1, 0, 3, 0, 2]), b64ToBytes(exact));
check('exact decode {1:0,3:2}', eqMap(decode(exact)!, { 1: 0, 3: 2 }));

// 3) Clamp count 300 -> 255
const clamped = decode(encode({ 5: 300 }, 10))!;
check('clamp 300 -> 255', clamped[5] === 255, clamped[5]);

// 4) Fronteras: ids 1 y 980; id 981 fuera de rango se ignora
const border = decode(encode({ 1: 0, 980: 3, 981: 1 }, 980))!;
check('border id 1 present', border[1] === 0);
check('border id 980 present (3 repeats)', border[980] === 3);
check('out-of-range id 981 ignored', !(981 in border));

// 5) Basura / inválidos -> null
check('garbage -> null', decode('!!!notbase64!!!') === null);
check('empty string -> null', decode('') === null);
check('version mismatch -> null', decode(btoa(String.fromCharCode(99, 10, 0))) === null);
check('truncated -> null', decode(btoa(String.fromCharCode(1, 10, 0))) === null);

// 6) Round-trip de un mapa rico
const rich: OwnedMap = { 1: 0, 2: 5, 100: 0, 500: 1, 980: 255 };
check('rich round-trip', eqMap(decode(encode(rich, 980))!, rich));

// 7) compare(): yo tengo 5 y 8 con repetidas; el otro tiene 5 (no 8)
const r1 = compare({ 5: 2, 8: 1 }, { 5: 0 }, 980);
check('compare iCanGive incluye 8', r1.iCanGive[8] === 1);
check('compare iCanGive NO incluye 5 (el otro la tiene)', !(5 in r1.iCanGive));
check('compare myOwned=2', r1.myOwned === 2, r1.myOwned);
check('compare theirOwned=1', r1.theirOwned === 1, r1.theirOwned);

// 8) compare(): theyCanGive — el otro tiene 12 repetida y yo no la tengo
const r2 = compare({ 1: 0 }, { 1: 0, 12: 3 }, 980);
check('compare theyCanGive incluye 12', r2.theyCanGive[12] === 3);
check('compare mutual = min(give,receive)', r2.mutualExchangeCount === Math.min(Object.keys(r2.iCanGive).length, Object.keys(r2.theyCanGive).length));
check('compare myMissing = 980-1', r2.myMissing === 979);

console.log(failures === 0 ? '\nALL PASSED ✅' : `\n${failures} FAILED ❌`);
process.exit(failures === 0 ? 0 : 1);
