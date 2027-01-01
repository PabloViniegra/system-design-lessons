export const PITCH = 8;

function jitter(seed: number) {
	const noise = Math.sin(seed * 12.9898) * 43758.5453;

	return Math.round((noise - Math.floor(noise)) * 40 - 20) / 10;
}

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

/** Lado de la tesela de tráfico; `--animate-stream` recorre la misma distancia. */
export const STREAM_WIDTH = 256;
export const STREAM_HEIGHT = 64;

const GOLDEN = 0.618034;

export function streamPath(count: number) {
	const isSingleFile = count <= 4;
	let path = '';

	for (let index = 0; index < count; index += 1) {
		const x = ((index + 0.5) / count) * (STREAM_WIDTH - PITCH) + PITCH / 2;

		const y = isSingleFile
			? STREAM_HEIGHT / 2
			: PITCH / 2 + ((index * GOLDEN) % 1) * (STREAM_HEIGHT - PITCH);

		path += `M${x.toFixed(1)} ${y.toFixed(1)}h0`;
	}

	return path;
}

let streams = 0;

/** Cada tramo necesita su tesela: si dos compartieran id, al ocultar una desaparecerían las dos. */
export function createStreamId() {
	streams += 1;

	return `trafico-${streams}`;
}
