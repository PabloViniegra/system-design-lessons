export const PITCH = 8;

/** Desvío estable entre -2 y 2, para que el tráfico parezca polvo y no una rejilla. */
function jitter(seed: number) {
	const noise = Math.sin(seed * 12.9898) * 43758.5453;

	return Math.round((noise - Math.floor(noise)) * 40 - 20) / 10;
}

/** Puntos por columnas: cada tramo de longitud cero se pinta redondo con `stroke-linecap`. */
export function dotPath(start: number, count: number, rows: number, scatter = false) {
	let path = '';

	for (let index = start; index < start + count; index += 1) {
		const x = Math.floor(index / rows) * PITCH + PITCH / 2;
		const y = (index % rows) * PITCH + PITCH / 2;
		const dx = scatter ? jitter(index + 1) : 0;
		const dy = scatter ? jitter(index + 501) : 0;

		path += `M${x + dx} ${y + dy}h0`;
	}

	return path;
}
