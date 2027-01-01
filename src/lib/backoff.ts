/** Por reintento, en segundos: la espera sin jitter, que también es el máximo con él. */
const WAITS = [1, 2, 4, 8, 16];

/** Espera de cada reintento, por worker, cuando toda ella es aleatoria. */
const RANDOM_WAITS = [
	[1, 1, 3, 6, 12],
	[1, 2, 1, 5, 7],
	[1, 1, 4, 7, 15],
	[1, 2, 4, 1, 12],
];

/** Segundo de cada intento, por worker. `share` es la parte aleatoria de la espera, de 0 a 1. */
export function getAttempts(share: number) {
	return RANDOM_WAITS.map((waits) => {
		let second = 0;

		const retries = waits.map((wait, index) => {
			const fixed = WAITS[index] ?? wait;

			second += fixed + (wait - fixed) * share;

			return Math.round(second);
		});

		return [0, ...retries];
	});
}
