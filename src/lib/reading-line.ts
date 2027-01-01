import { isCalm } from './motion';

interface Stop {
	target: HTMLElement;
	item: HTMLElement;
	link: HTMLElement;
	scroll: number;
	y: number;
}

const CUT = 0.25;
const TITLE_MARGIN = 64;

export function setUpReadingLine() {
	const line = document.querySelector<HTMLElement>('[data-reading-line]');
	const list = line?.querySelector<HTMLElement>('[data-stops]');
	const reader = line?.querySelector<SVGElement>('[data-reader]');
	const template = line?.querySelector('template');
	const main = document.querySelector('main');

	if (!line || !list || !reader || !template || !main) {
		return;
	}

	let stops: Stop[] = [];

	const update = () => {
		const reached = Math.max(
			0,
			stops.findLastIndex(({ scroll }) => scroll <= scrollY + 1),
		);

		// Sin ver la solución, el punto no pasa del corte aunque la página llegue al final.
		const cut = stops.findIndex(({ item }) => item.dataset.cut !== undefined);
		const index = cut === -1 ? reached : Math.min(reached, cut);
		const from = stops[index];
		const to = stops[index + 1];

		if (!from) {
			return;
		}

		const progress = to
			? Math.max(0, Math.min(1, (scrollY - from.scroll) / Math.max(1, to.scroll - from.scroll)))
			: 0;

		const reach = from.item.dataset.cut === undefined ? progress : Math.min(progress, CUT);

		reader.style.transform = `translateY(${from.y + (to ? to.y - from.y : 0) * reach}px)`;

		stops.forEach(({ item, link }, position) => {
			item.toggleAttribute('data-reached', position <= index);
			item.toggleAttribute('data-passed', position < index);

			if (position === index) {
				link.setAttribute('aria-current', 'true');
			} else {
				link.removeAttribute('aria-current');
			}
		});
	};

	const measure = () => {
		const limit = Math.max(0, document.documentElement.scrollHeight - innerHeight);

		const getAligned = ({ target }: Stop) =>
			Math.max(0, target.getBoundingClientRect().top + scrollY - TITLE_MARGIN);

		const last = stops.at(-1);
		const end = last ? getAligned(last) : 0;

		// Los últimos títulos no pueden llegar arriba: se reparten el final del desplazamiento, sin perder el orden.
		const knee = Math.max(0, limit - innerHeight / 2);
		const squeeze = end > limit ? (limit - knee) / (end - knee) : 1;

		stops.forEach((stop, index) => {
			const aligned = getAligned(stop);
			const isEnd = index > 0 && stop.target.dataset.next !== undefined;

			stop.scroll = isEnd ? limit : Math.min(aligned, knee + (aligned - knee) * squeeze);
			stop.y = stop.link.offsetTop + stop.link.offsetHeight / 2;
		});
		update();
	};

	const createStop = (target: HTMLElement) => {
		const item = template.content.querySelector('li')?.cloneNode(true);
		const link = item instanceof HTMLElement ? item.querySelector('a') : null;
		const label = link?.querySelector('[data-stop-label]');

		if (!(item instanceof HTMLElement) || !link || !label) {
			throw new Error('Falta la plantilla de las paradas');
		}

		link.href = `#${target.id}`;
		label.textContent = target.dataset.next ?? target.textContent;
		item.toggleAttribute(
			'data-cut',
			target.dataset.exerciseTitle !== undefined &&
				document.documentElement.dataset.review === 'on',
		);

		const stop: Stop = { target, item, link, scroll: 0, y: 0 };

		link.addEventListener('click', (event) => {
			if (event.metaKey || event.ctrlKey || event.shiftKey) {
				return;
			}

			// El salto del navegador no coincide con el punto en los últimos títulos.
			event.preventDefault();
			history.replaceState(history.state, '', link.hash);

			if (target.tabIndex < 0) {
				target.tabIndex = -1;
			}

			target.focus({ preventScroll: true });
			scrollTo({ top: Math.ceil(stop.scroll), behavior: isCalm() ? 'instant' : 'smooth' });
		});

		return stop;
	};

	const build = () => {
		stops = [];

		main.querySelectorAll<HTMLElement>('h1, h2, [data-next]').forEach((target, index) => {
			target.id ||= `parada-${index + 1}`;

			if (target.checkVisibility()) {
				stops.push(createStop(target));
			}
		});

		list.replaceChildren(...stops.map(({ item }) => item));
		line.hidden = stops.length < 2;
		measure();
	};

	let frame = 0;

	addEventListener(
		'scroll',
		() => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(update);
		},
		{ passive: true },
	);

	build();
	document.addEventListener('reviewchange', build);
	// `toggle` no sube por el árbol: solo se oye en la fase de captura.
	main.addEventListener('toggle', build, true);
	new ResizeObserver(measure).observe(main);
	addEventListener('resize', measure);
}
