/**
 * Verifica la integridad de la capa de catálogo: total = 980, cobertura
 * contigua de ids 1..980 sin huecos ni solapes, conteos por tipo de sección, y
 * la estructura por equipo (escudo en #1, foto en #13, 18 jugadores).
 * Correr: `npx tsx scripts/verify-catalog.ts`
 */
import { CATALOG, SECTIONS, entryOf, idsOf } from '../src/lib/catalog/index.ts';
import { TEAMS, PER_TEAM, HISTORY_COUNT, INTRO } from '../src/lib/catalog/data.ts';

let failures = 0;
function check(name: string, cond: boolean, extra?: unknown) {
	if (cond) console.log(`  ok  ${name}`);
	else {
		failures++;
		console.error(`FAIL  ${name}`, extra ?? '');
	}
}

// 1) Total
check('total = 980', CATALOG.totalStamps === 980, CATALOG.totalStamps);
check('48 equipos en data', TEAMS.length === 48, TEAMS.length);

// 2) Cobertura contigua 1..980 sin huecos ni solapes (vía secciones ordenadas)
const ordered = [...SECTIONS].sort((a, b) => a.order - b.order);
let cursor = 1;
let contiguous = true;
for (const s of ordered) {
	if (s.startId !== cursor) contiguous = false;
	if (s.endId < s.startId) contiguous = false;
	cursor = s.endId + 1;
}
check('secciones contiguas desde id 1', contiguous, ordered.map((s) => `${s.key}:${s.startId}-${s.endId}`));
check('cobertura llega exactamente a 980', cursor - 1 === 980, cursor - 1);

// 3) Toda id 1..980 tiene entry y su entry apunta a una sección existente
const keys = new Set(SECTIONS.map((s) => s.key));
let allEntries = true;
let allLinked = true;
for (let id = 1; id <= 980; id++) {
	const e = entryOf(id);
	if (!e) { allEntries = false; break; }
	if (!keys.has(e.sectionKey)) { allLinked = false; break; }
}
check('todo id 1..980 tiene entry', allEntries);
check('toda entry referencia una sección válida', allLinked);

// 4) Conteos por tipo de sección
const intro = SECTIONS.find((s) => s.kind === 'intro')!;
const history = SECTIONS.find((s) => s.kind === 'history')!;
const teams = SECTIONS.filter((s) => s.kind === 'team');
check('apertura = 9', idsOf(intro).length === INTRO.length && INTRO.length === 9, idsOf(intro).length);
check('historia = 11', idsOf(history).length === HISTORY_COUNT, idsOf(history).length);
check('48 secciones de equipo', teams.length === 48, teams.length);
check('cada equipo = 20', teams.every((s) => idsOf(s).length === PER_TEAM));

// 5) Historia AL FINAL (ids 970..980)
check('historia ocupa 970..980', history.startId === 970 && history.endId === 980, `${history.startId}-${history.endId}`);

// 6) Estructura intra-equipo: escudo en slot 1 (foil), foto en slot 13, resto jugadores
const mex = teams.find((s) => s.countryCode === 'MEX')!;
const mexIds = idsOf(mex);
const shield = entryOf(mexIds[0])!;
const photo = entryOf(mexIds[12])!;
const player = entryOf(mexIds[1])!;
check('México escudo en slot 1', shield.type === 'shield' && shield.foil && shield.teamSlot === 1);
check('México foto en slot 13', photo.type === 'team-photo' && photo.teamSlot === 13);
check('México slot 2 es jugador', player.type === 'player' && !player.foil);
const players = mexIds.filter((id) => entryOf(id)!.type === 'player');
check('México tiene 18 jugadores', players.length === 18, players.length);

// 7) Grupo A correcto (cuadra con el álbum del usuario)
const groupA = teams.filter((s) => s.group === 'A').map((s) => s.countryCode);
check('Grupo A = MEX, RSA, KOR, CZE', JSON.stringify(groupA) === JSON.stringify(['MEX', 'RSA', 'KOR', 'CZE']), groupA);

console.log(failures === 0 ? '\nALL PASSED ✅' : `\n${failures} FAILED ❌`);
process.exit(failures === 0 ? 0 : 1);
