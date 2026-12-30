import { gsap } from 'gsap';

/** Segundos. */
const RESOLVE = 0.16;
const TRAVEL = 0.36;
const COLUMN = 0.06;
const PENDING_OPACITY = 0.25;

/** Unidades del `viewBox` de la flecha; en un tramo cortado, la señal se detiene antes del aspa. */
const ARROW_LENGTH = 40;
const BROKEN_LENGTH = 20;

/** La señal cruza cada flecha y, al llegar, se resuelve el paso. El orden es el del documento. */
function playFlows(scene: HTMLElement) {
	const timeline = gsap.timeline({ defaults: { duration: RESOLVE, ease: 'power4.out' } });

	timeline.to(scene.querySelectorAll('[data-pending]'), { opacity: PENDING_OPACITY });

	for (const flow of scene.querySelectorAll('[data-flow]')) {
		let isParallel = false;

		for (const part of flow.querySelectorAll<HTMLElement | SVGElement>('[data-step], [data-arrow]')) {
			if (part.dataset.arrow === undefined) {
				timeline.to(part.querySelectorAll('[data-pending]'), { opacity: 1 }, isParallel ? '<' : '>');
				isParallel = true;
				continue;
			}

			const packet = part.querySelector('[data-packet]');
			const x = part.dataset.arrow === 'broken' ? BROKEN_LENGTH : ARROW_LENGTH;

			timeline
				.fromTo(
					packet,
					{ x: 0, autoAlpha: 1 },
					{ x, autoAlpha: 1, duration: TRAVEL, ease: 'power3.inOut', immediateRender: false },
				)
				.set(packet, { autoAlpha: 0 });
			isParallel = false;
		}
	}

	return timeline;
}

/** Todas las medidas comparten eje: descubrirlas a la vez reproduce lo que ocurre en fila o en paralelo. */
function playTime(scene: HTMLElement) {
	const timeline = gsap.timeline();

	for (const cover of scene.querySelectorAll<HTMLElement>('[data-cover]')) {
		const columns = Number(cover.dataset.cover);

		timeline.fromTo(
			cover,
			{ scaleX: 1, autoAlpha: 1 },
			{ scaleX: 0, autoAlpha: 1, duration: columns * COLUMN, ease: `steps(${columns})` },
			0,
		);
	}

	return timeline;
}

/** Cada escena se reproduce una vez al llegar a ella y, después, con su botón. */
export function setUpPlayback(scenes: HTMLElement[]) {
	const isStopped = () => document.documentElement.dataset.drift === 'off';

	gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
		const listeners = new AbortController();
		const { signal } = listeners;
		const timelines = new Map<HTMLElement, gsap.core.Timeline>();

		const play = (scene: HTMLElement) => {
			timelines.get(scene)?.revert();
			timelines.set(scene, scene.dataset.timed === undefined ? playFlows(scene) : playTime(scene));
		};

		const observer = new IntersectionObserver(
			(entries) => {
				for (const { isIntersecting, target } of entries) {
					const scene = target.closest<HTMLElement>('[data-scene]');

					if (!isIntersecting || !scene) {
						continue;
					}

					observer.unobserve(target);

					if (!isStopped() && !timelines.has(scene)) {
						play(scene);
					}
				}
			},
			{ rootMargin: '0px 0px -35% 0px' },
		);

		for (const scene of scenes) {
			const button = scene.querySelector<HTMLElement>('[data-play]');
			const diagram = scene.querySelector('[data-diagram]');

			button?.toggleAttribute('data-ready', true);
			button?.addEventListener('click', () => play(scene), { signal });

			if (diagram) {
				observer.observe(diagram);
			}
		}

		for (const toggle of document.querySelectorAll('[data-drift-toggle]')) {
			toggle.addEventListener('click', () => timelines.forEach((timeline) => timeline.progress(1)), { signal });
		}

		return () => {
			observer.disconnect();
			listeners.abort();
			timelines.forEach((timeline) => timeline.revert());
		};
	});
}
