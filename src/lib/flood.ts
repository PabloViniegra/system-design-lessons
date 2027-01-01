import { isCalm } from './motion';

const PEAK = 10_000;

/** Parte de la primera fila que se llena en cada paso con el tráfico máximo. */
const DENSITY = 0.16;
const STEP_MS = 1000 / 30;
const MAX_STEPS = 6;

/** Distancia a la que una petición busca hueco: nivela la superficie como un líquido. */
const SPREAD = 12;

/** Pasos quieta antes de contar como espera. */
const WAITING = 4;
const WARM_UP = 150;
const SETTLED = 480;
const DRAIN_SPEED = 3;

interface Wall {
	top: number;
	bottom: number;
	left: number;
	right: number;
	rate: number;
	budget: number;
}

function createTower(columns: number, rows: number, walls: Wall[]) {
	const cells = new Uint8Array(columns * rows);
	const movedAt = new Uint32Array(columns * rows);
	const center = columns / 2;

	const fromCenter = Array.from({ length: columns }, (_, x) => x).sort(
		(a, b) => Math.abs(a + 0.5 - center) - Math.abs(b + 0.5 - center),
	);

	let tick = 0;
	let arriving = 0;

	const isFree = (x: number, y: number) =>
		x >= 0 &&
		x < columns &&
		cells[y * columns + x] === 0 &&
		walls.every(
			({ top, bottom, left, right }) => y < top || y >= bottom || (x >= left && x < right),
		);

	const move = (index: number, target: number) => {
		cells[index] = 0;
		cells[target] = 1;
		movedAt[target] = tick;
	};

	const findSlope = (x: number, y: number) => {
		const first = Math.random() < 0.5 ? -1 : 1;

		for (const direction of [first, -first]) {
			for (
				let distance = 1;
				distance <= SPREAD && isFree(x + direction * distance, y);
				distance += 1
			) {
				if (isFree(x + direction * distance, y + 1)) {
					return direction;
				}
			}
		}

		return 0;
	};

	const advance = (x: number, y: number) => {
		const index = y * columns + x;

		if (cells[index] === 0 || movedAt[index] === tick) {
			return;
		}

		if (y + 1 === rows) {
			cells[index] = 0;

			return;
		}

		const gate = walls.find(({ top }) => top === y + 1);

		if (isFree(x, y + 1) && (!gate || gate.budget >= 1)) {
			if (gate) {
				gate.budget -= 1;
			}

			move(index, index + columns);

			return;
		}

		let direction = 0;

		if (!gate) {
			direction = findSlope(x, y);
		} else if (x < gate.left || x >= gate.right) {
			direction = x < center ? 1 : -1;
		}

		if (direction !== 0 && isFree(x + direction, y)) {
			move(index, index + direction);
		} else {
			cells[index] = Math.min(WAITING, (cells[index] ?? 0) + 1);
		}
	};

	return {
		cells,
		step(incoming: number) {
			tick += 1;

			for (const wall of walls) {
				wall.budget = Math.min(wall.budget + wall.rate, wall.rate + 1);
			}

			for (let y = rows - 1; y >= 0; y -= 1) {
				for (const x of fromCenter) {
					advance(x, y);
				}
			}

			arriving += (incoming / PEAK) * columns * DENSITY;

			for (; arriving >= 1; arriving -= 1) {
				const x = Math.floor(Math.random() * columns);

				if (cells[x] === 0) {
					cells[x] = 1;
				}
			}
		},
	};
}

export function setUpFlood(canvas: HTMLCanvasElement, bars: HTMLElement[]) {
	const context = canvas.getContext('2d');

	if (!context) {
		throw new Error('El navegador no permite dibujar en el canvas');
	}

	const narrowest = Math.min(...bars.map(({ dataset }) => Number(dataset.capacity)));
	let cell = 0;
	let columns = 0;
	let tower = createTower(0, 0, []);
	let incoming = 0;
	let isVisible = false;
	let frame = 0;
	let last = 0;

	const draw = () => {
		const styles = getComputedStyle(canvas);
		const radius = cell * 0.42;

		context.clearRect(0, 0, canvas.width, canvas.height);

		for (const isWaiting of [false, true]) {
			context.fillStyle = styles.getPropertyValue(isWaiting ? '--color-signal' : '--color-ivory');
			context.beginPath();

			for (const [index, age] of tower.cells.entries()) {
				if (age === 0 || age >= WAITING !== isWaiting) {
					continue;
				}

				const x = ((index % columns) + 0.5) * cell;
				const y = (Math.floor(index / columns) + 0.5) * cell;

				context.moveTo(x + radius, y);
				context.arc(x, y, radius, 0, Math.PI * 2);
			}

			context.fill();
		}
	};

	const run = (steps: number) => {
		for (let step = 0; step < steps; step += 1) {
			tower.step(incoming);
		}
	};

	const rebuild = () => {
		const { clientWidth, clientHeight } = canvas;
		const size = matchMedia('(width >= 48rem)').matches ? 12 : 8;

		columns = Math.max(1, Math.round(clientWidth / size));
		cell = clientWidth / columns;

		tower = createTower(
			columns,
			Math.ceil(clientHeight / cell),
			bars.map((bar) => {
				const capacity = Number(bar.dataset.capacity) / PEAK;
				const reach = Math.max(1, Math.round((columns * capacity) / 2));

				return {
					top: Math.round(bar.offsetTop / cell),
					bottom: Math.round((bar.offsetTop + bar.offsetHeight) / cell),
					left: Math.floor(columns / 2) - reach,
					right: Math.ceil(columns / 2) + reach,
					rate: capacity * columns * DENSITY,
					budget: 0,
				};
			}),
		);

		canvas.width = clientWidth * devicePixelRatio;
		canvas.height = clientHeight * devicePixelRatio;
		context.scale(devicePixelRatio, devicePixelRatio);
		run(isCalm() ? SETTLED : WARM_UP);
		draw();
	};

	const animate = (now: number) => {
		if (!isVisible || isCalm()) {
			frame = 0;

			return;
		}

		const steps = Math.min(MAX_STEPS, Math.floor((now - last) / STEP_MS));

		if (steps > 0) {
			last = steps === MAX_STEPS ? now : last + steps * STEP_MS;
			run(incoming < narrowest ? steps * DRAIN_SPEED : steps);
			draw();
		}

		frame = requestAnimationFrame(animate);
	};

	const start = () => {
		if (frame === 0) {
			last = performance.now();
			frame = requestAnimationFrame(animate);
		}
	};

	new ResizeObserver(rebuild).observe(canvas);
	new IntersectionObserver(([entry]) => {
		isVisible = entry?.isIntersecting ?? false;
		start();
	}).observe(canvas);
	new MutationObserver(start).observe(document.documentElement, {
		attributeFilter: ['data-drift'],
	});
	matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', start);

	return (value: number) => {
		incoming = value;

		if (isCalm() && columns > 0) {
			rebuild();
		}
	};
}
