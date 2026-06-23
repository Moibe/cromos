/**
 * Datos del álbum Mundial 2026 (Panini). Editable: para corregir/llenar el
 * catálogo solo se tocan estas constantes; ningún consumidor cambia.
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
}

/**
 * Las 48 selecciones en orden de grupo (A1, A2, A3, A4, B1, …). Confirmadas tras
 * el sorteo final del 5-dic-2025 y los repechajes de marzo 2026.
 */
export const TEAMS: Team[] = [
	// Grupo A
	{ group: 'A', name: 'México', code: 'MEX' },
	{ group: 'A', name: 'Sudáfrica', code: 'RSA' },
	{ group: 'A', name: 'Corea del Sur', code: 'KOR' },
	{ group: 'A', name: 'Chequia', code: 'CZE' },
	// Grupo B
	{ group: 'B', name: 'Canadá', code: 'CAN' },
	{ group: 'B', name: 'Bosnia y Herzegovina', code: 'BIH' },
	{ group: 'B', name: 'Catar', code: 'QAT' },
	{ group: 'B', name: 'Suiza', code: 'SUI' },
	// Grupo C
	{ group: 'C', name: 'Brasil', code: 'BRA' },
	{ group: 'C', name: 'Marruecos', code: 'MAR' },
	{ group: 'C', name: 'Haití', code: 'HAI' },
	{ group: 'C', name: 'Escocia', code: 'SCO' },
	// Grupo D
	{ group: 'D', name: 'Estados Unidos', code: 'USA' },
	{ group: 'D', name: 'Paraguay', code: 'PAR' },
	{ group: 'D', name: 'Australia', code: 'AUS' },
	{ group: 'D', name: 'Turquía', code: 'TUR' },
	// Grupo E
	{ group: 'E', name: 'Alemania', code: 'GER' },
	{ group: 'E', name: 'Curazao', code: 'CUW' },
	{ group: 'E', name: 'Costa de Marfil', code: 'CIV' },
	{ group: 'E', name: 'Ecuador', code: 'ECU' },
	// Grupo F
	{ group: 'F', name: 'Países Bajos', code: 'NED' },
	{ group: 'F', name: 'Japón', code: 'JPN' },
	{ group: 'F', name: 'Suecia', code: 'SWE' },
	{ group: 'F', name: 'Túnez', code: 'TUN' },
	// Grupo G
	{ group: 'G', name: 'Bélgica', code: 'BEL' },
	{ group: 'G', name: 'Egipto', code: 'EGY' },
	{ group: 'G', name: 'Irán', code: 'IRN' },
	{ group: 'G', name: 'Nueva Zelanda', code: 'NZL' },
	// Grupo H
	{ group: 'H', name: 'España', code: 'ESP' },
	{ group: 'H', name: 'Cabo Verde', code: 'CPV' },
	{ group: 'H', name: 'Arabia Saudita', code: 'KSA' },
	{ group: 'H', name: 'Uruguay', code: 'URU' },
	// Grupo I
	{ group: 'I', name: 'Francia', code: 'FRA' },
	{ group: 'I', name: 'Senegal', code: 'SEN' },
	{ group: 'I', name: 'Irak', code: 'IRQ' },
	{ group: 'I', name: 'Noruega', code: 'NOR' },
	// Grupo J
	{ group: 'J', name: 'Argentina', code: 'ARG' },
	{ group: 'J', name: 'Argelia', code: 'ALG' },
	{ group: 'J', name: 'Austria', code: 'AUT' },
	{ group: 'J', name: 'Jordania', code: 'JOR' },
	// Grupo K
	{ group: 'K', name: 'Portugal', code: 'POR' },
	{ group: 'K', name: 'RD Congo', code: 'COD' },
	{ group: 'K', name: 'Uzbekistán', code: 'UZB' },
	{ group: 'K', name: 'Colombia', code: 'COL' },
	// Grupo L
	{ group: 'L', name: 'Inglaterra', code: 'ENG' },
	{ group: 'L', name: 'Croacia', code: 'CRO' },
	{ group: 'L', name: 'Ghana', code: 'GHA' },
	{ group: 'L', name: 'Panamá', code: 'PAN' }
];
