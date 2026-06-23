/**
 * Datos del álbum Mundial 2026 (Panini). Editable: para corregir/llenar el
 * catálogo solo se tocan estas constantes; ningún consumidor cambia.
 *
 * DECISIÓN DE PRODUCTO: los jugadores NO llevan nombre — no se tiene la licencia.
 * Son slots numerados a propósito (no es un dato pendiente por completar). NO
 * agregar nombres de jugadores. Lo que sí lleva etiqueta es el equipo, el escudo
 * y la foto/plantilla (derivado del nombre del país, no contenido licenciado).
 *
 * Fuente: investigación verificada (set base 980 = 48 equipos × 20 + 20
 * especiales) + sorteo final del 5-dic-2025 (48 selecciones en 12 grupos A–L).
 *
 * TBD a verificar contra el álbum físico (cambiar aquí si difiere):
 *   - Posición de la sección Historia (asumida AL FINAL, ids 970–980).
 *   - Slot exacto de la foto de equipo (asumido #13).
 *   - Contenido fino de Apertura e Historia (títulos provisionales).
 */

/** Estampas por equipo (uniforme para los 48). */
export const PER_TEAM = 20;
/** Slot del escudo dentro del equipo (1-based). Dato firme. */
export const SHIELD_SLOT = 1;
/** Slot de la foto de equipo (1-based). Asumido — verificar en el álbum. */
export const TEAM_PHOTO_SLOT = 13;
/** Nº de estampas de la sección "FIFA World Cup History". */
export const HISTORY_COUNT = 11;

/** Estampas de apertura/intro (foil), en orden. Títulos asumidos. */
export const INTRO: string[] = [
	'Logo / portada',
	'Emblema oficial',
	'Mascotas oficiales',
	'Eslogan oficial',
	'Trofeo',
	'Balón oficial',
	'Sede: Canadá',
	'Sede: México',
	'Sede: Estados Unidos'
];

export interface Team {
	group: string; // 'A'..'L'
	name: string; // nombre en español
	code: string; // código FIFA de 3 letras
	iso2: string; // código de bandera flag-icons (ISO 3166-1 alpha-2; ej. 'gb-eng')
}

/**
 * Las 48 selecciones en orden de grupo (A1, A2, A3, A4, B1, …). Confirmadas tras
 * el sorteo final del 5-dic-2025 y los repechajes de marzo 2026.
 */
export const TEAMS: Team[] = [
	// Grupo A
	{ group: 'A', name: 'México', code: 'MEX', iso2: 'mx' },
	{ group: 'A', name: 'Sudáfrica', code: 'RSA', iso2: 'za' },
	{ group: 'A', name: 'Corea del Sur', code: 'KOR', iso2: 'kr' },
	{ group: 'A', name: 'Chequia', code: 'CZE', iso2: 'cz' },
	// Grupo B
	{ group: 'B', name: 'Canadá', code: 'CAN', iso2: 'ca' },
	{ group: 'B', name: 'Bosnia y Herzegovina', code: 'BIH', iso2: 'ba' },
	{ group: 'B', name: 'Catar', code: 'QAT', iso2: 'qa' },
	{ group: 'B', name: 'Suiza', code: 'SUI', iso2: 'ch' },
	// Grupo C
	{ group: 'C', name: 'Brasil', code: 'BRA', iso2: 'br' },
	{ group: 'C', name: 'Marruecos', code: 'MAR', iso2: 'ma' },
	{ group: 'C', name: 'Haití', code: 'HAI', iso2: 'ht' },
	{ group: 'C', name: 'Escocia', code: 'SCO', iso2: 'gb-sct' },
	// Grupo D
	{ group: 'D', name: 'Estados Unidos', code: 'USA', iso2: 'us' },
	{ group: 'D', name: 'Paraguay', code: 'PAR', iso2: 'py' },
	{ group: 'D', name: 'Australia', code: 'AUS', iso2: 'au' },
	{ group: 'D', name: 'Turquía', code: 'TUR', iso2: 'tr' },
	// Grupo E
	{ group: 'E', name: 'Alemania', code: 'GER', iso2: 'de' },
	{ group: 'E', name: 'Curazao', code: 'CUW', iso2: 'cw' },
	{ group: 'E', name: 'Costa de Marfil', code: 'CIV', iso2: 'ci' },
	{ group: 'E', name: 'Ecuador', code: 'ECU', iso2: 'ec' },
	// Grupo F
	{ group: 'F', name: 'Países Bajos', code: 'NED', iso2: 'nl' },
	{ group: 'F', name: 'Japón', code: 'JPN', iso2: 'jp' },
	{ group: 'F', name: 'Suecia', code: 'SWE', iso2: 'se' },
	{ group: 'F', name: 'Túnez', code: 'TUN', iso2: 'tn' },
	// Grupo G
	{ group: 'G', name: 'Bélgica', code: 'BEL', iso2: 'be' },
	{ group: 'G', name: 'Egipto', code: 'EGY', iso2: 'eg' },
	{ group: 'G', name: 'Irán', code: 'IRN', iso2: 'ir' },
	{ group: 'G', name: 'Nueva Zelanda', code: 'NZL', iso2: 'nz' },
	// Grupo H
	{ group: 'H', name: 'España', code: 'ESP', iso2: 'es' },
	{ group: 'H', name: 'Cabo Verde', code: 'CPV', iso2: 'cv' },
	{ group: 'H', name: 'Arabia Saudita', code: 'KSA', iso2: 'sa' },
	{ group: 'H', name: 'Uruguay', code: 'URU', iso2: 'uy' },
	// Grupo I
	{ group: 'I', name: 'Francia', code: 'FRA', iso2: 'fr' },
	{ group: 'I', name: 'Senegal', code: 'SEN', iso2: 'sn' },
	{ group: 'I', name: 'Irak', code: 'IRQ', iso2: 'iq' },
	{ group: 'I', name: 'Noruega', code: 'NOR', iso2: 'no' },
	// Grupo J
	{ group: 'J', name: 'Argentina', code: 'ARG', iso2: 'ar' },
	{ group: 'J', name: 'Argelia', code: 'ALG', iso2: 'dz' },
	{ group: 'J', name: 'Austria', code: 'AUT', iso2: 'at' },
	{ group: 'J', name: 'Jordania', code: 'JOR', iso2: 'jo' },
	// Grupo K
	{ group: 'K', name: 'Portugal', code: 'POR', iso2: 'pt' },
	{ group: 'K', name: 'RD Congo', code: 'COD', iso2: 'cd' },
	{ group: 'K', name: 'Uzbekistán', code: 'UZB', iso2: 'uz' },
	{ group: 'K', name: 'Colombia', code: 'COL', iso2: 'co' },
	// Grupo L
	{ group: 'L', name: 'Inglaterra', code: 'ENG', iso2: 'gb-eng' },
	{ group: 'L', name: 'Croacia', code: 'CRO', iso2: 'hr' },
	{ group: 'L', name: 'Ghana', code: 'GHA', iso2: 'gh' },
	{ group: 'L', name: 'Panamá', code: 'PAN', iso2: 'pa' }
];
