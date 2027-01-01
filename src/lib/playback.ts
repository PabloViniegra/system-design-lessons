import { gsap } from 'gsap';

const RESOLVE = 0.16;
const TRAVEL = 0.36;
const COLUMN = 0.06;
const PENDING_OPACITY = 0.45;

const ARROW_LENGTH = 40;
const BROKEN_LENGTH = 20;

function playFlows(scene: HTMLElement) {
	const timeline = gsap.timeline({ defaults: { duration: RESOLVE, ease: 'power4.out' } });
	const flows = scene.querySelectorAll('[data-flow]:not([data-inactive] *)');
	let stepCount = 0;

	timeline.to(scene.querySelectorAll('[data-pending]:not([data-inactive] *)'), {
		opacity: PENDING_OPACITY,
	});

	for (const flow of flows) {
		let isParallel = false;

		for (const part of flow.querySelectorAll<HTMLElement | SVGElement>(
			'[data-step], [data-arrow]',
		)) {
			if (part.dataset.arrow === undefined) {
				timeline.to(
					part.querySelectorAll('[data-pending]'),
					{ opacity: 1 },
					isParallel ? '<' : '>',
				);

				if (!isParallel) {
					stepCount += 1;
					timeline.addLabel(`step-${stepCount}`, '>');
				}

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

	return { timeline, stepCount };
}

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

export function setUpPlayback(scenes: HTMLElement[]) {
	const isStopped = () => document.documentElement.dataset.drift === 'off';

	gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
		const listeners = new AbortController();
		const { signal } = listeners;

		const timelines = new Map<
			HTMLElement,
			{ timeline: gsap.core.Timeline; stepCount: number; currentStep: number }
		>();

		const setStepStatus = (scene: HTMLElement, text: string) => {
			const status = scene.querySelector<HTMLElement>('[data-step-status]');

			if (status) {
				status.textContent = text;
				status.toggleAttribute('data-active', text.length > 0);
			}
		};

		const play = (scene: HTMLElement) => {
			timelines.get(scene)?.timeline.revert();
			setStepStatus(scene, '');

			if (scene.dataset.timed === undefined) {
				const { timeline, stepCount } = playFlows(scene);

				timelines.set(scene, { timeline, stepCount, currentStep: 0 });
			} else {
				timelines.set(scene, { timeline: playTime(scene), stepCount: 0, currentStep: 0 });
			}
		};

		const stepNext = (scene: HTMLElement) => {
			let entry = timelines.get(scene);

			if (!entry || entry.currentStep === 0 || entry.currentStep >= entry.stepCount) {
				entry?.timeline.revert();

				const { timeline, stepCount } = playFlows(scene);

				timeline.pause(0);
				entry = { timeline, stepCount, currentStep: 0 };
				timelines.set(scene, entry);
			}

			if (entry.stepCount === 0) {
				return;
			}

			entry.currentStep += 1;

			const label = `step-${entry.currentStep}`;

			if (isStopped()) {
				entry.timeline.seek(label);
			} else {
				entry.timeline.tweenTo(label);
			}

			setStepStatus(scene, `paso ${entry.currentStep}/${entry.stepCount}`);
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
			const stepButton = scene.querySelector<HTMLElement>('[data-step-next]');
			const diagram = scene.querySelector('[data-diagram]');

			button?.toggleAttribute('data-ready', true);
			stepButton?.toggleAttribute('data-ready', true);
			button?.addEventListener('click', () => play(scene), { signal });
			stepButton?.addEventListener('click', () => stepNext(scene), { signal });
			scene.addEventListener(
				'viewchange',
				() => {
					timelines.get(scene)?.timeline.revert();
					timelines.delete(scene);
					setStepStatus(scene, '');

					if (!isStopped()) {
						play(scene);
					}
				},
				{ signal },
			);

			if (diagram) {
				observer.observe(diagram);
			}
		}

		for (const toggle of document.querySelectorAll('[data-drift-toggle]')) {
			toggle.addEventListener(
				'click',
				() => {
					timelines.forEach((entry, scene) => {
						entry.timeline.progress(1);
						entry.currentStep = 0;
						setStepStatus(scene, '');
					});
				},
				{ signal },
			);
		}

		return () => {
			observer.disconnect();
			listeners.abort();
			timelines.forEach(({ timeline }) => timeline.revert());
		};
	});
}
