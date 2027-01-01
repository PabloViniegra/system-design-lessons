/** Iconos de 8 × 8 de los patrones del catálogo que no aparecen en ninguna lección. */
export const patternIcons = {
	/** Hechos apilados y, al pie, el estado que sale de ellos. */
	'event-sourcing': [
		'######..',
		'........',
		'######..',
		'........',
		'######..',
		'........',
		'oooooooo',
		'oooooooo',
	],
	/** Lo nuevo rodea lo antiguo y lo va ocupando. */
	'strangler-fig': [
		'oooooooo',
		'o......o',
		'o.###..o',
		'o.###.oo',
		'o.##.ooo',
		'o...oooo',
		'oooooooo',
		'........',
	],
	/** Una pieza pequeña, pegada a la aplicación. */
	sidecar: [
		'#####...',
		'#####...',
		'#####...',
		'#####.oo',
		'#####.oo',
		'#####.oo',
		'#####.oo',
		'........',
	],
	/** Una barrera entre dos modelos de forma distinta. */
	'anti-corruption-layer': [
		'...oo...',
		'##.oo.#.',
		'##.oo.##',
		'...oo...',
		'...oo...',
		'##.oo.##',
		'##.oo.#.',
		'...oo...',
	],
};

type PatternIconId = keyof typeof patternIcons;

// SAFETY: `Object.keys` devuelve justo las claves del objeto literal de arriba.
export const patternIconIds = Object.keys(patternIcons) as PatternIconId[];
