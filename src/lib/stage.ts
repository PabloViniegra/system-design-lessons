import { isCalm } from './motion';

export function setUpStage() {
	const incident = document.querySelector<HTMLElement>('[data-incident]');
	const replay = document.querySelector<HTMLElement>('[data-replay]');

	if (!incident || !replay) {
		return;
	}

	let isVisible = false;

	const play = () => {
		delete incident.dataset.playing;
		// Sin forzar el cálculo de estilos, la animación no vuelve a empezar.
		incident.getBoundingClientRect();
		incident.dataset.playing = isVisible ? 'on' : 'armed';
	};

	const playUnlessCalm = () => {
		if (isCalm()) {
			delete incident.dataset.playing;
		} else {
			play();
		}
	};

	new IntersectionObserver(
		([entry]) => {
			isVisible = entry?.isIntersecting ?? false;

			if (isVisible && incident.dataset.playing === 'armed') {
				incident.dataset.playing = 'on';
			}
		},
		{ rootMargin: '0px 0px -45% 0px' },
	).observe(incident);

	replay.toggleAttribute('data-ready', true);
	replay.addEventListener('click', play);
	incident.addEventListener('incidentchange', playUnlessCalm);

	new MutationObserver(() => {
		if (isCalm()) {
			delete incident.dataset.playing;
		}
	}).observe(document.documentElement, { attributeFilter: ['data-drift'] });

	playUnlessCalm();
}
