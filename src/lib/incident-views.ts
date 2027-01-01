import { isCalm } from './motion';

export function setUpIncidentViews() {
	const views = document.querySelector<HTMLElement>('[data-incident]');
	const inputs = document.querySelectorAll<HTMLInputElement>('[data-choice="momento"] input');

	if (!views) {
		return;
	}

	const show = (view: string) => {
		views.dataset.view = view;

		for (const input of inputs) {
			input.checked = input.value === view;
		}

		views.dispatchEvent(new Event('incidentchange'));
	};

	const { mistake } = views.dataset;
	const option = document.querySelector<HTMLInputElement>(`#opcion-${mistake}`);
	const mistakeInput = [...inputs].find((input) => input.value === 'mistake');
	const mistakeLabel = mistakeInput?.labels?.[0]?.querySelector('span');

	const nameMistake = () => {
		if (mistakeLabel) {
			mistakeLabel.textContent = option?.checked
				? `con tu opción, la ${mistake}`
				: `con la opción ${mistake}`;
		}
	};

	option?.addEventListener('change', nameMistake);
	nameMistake();

	document.querySelector('[data-show-mistake]')?.addEventListener('click', () => {
		show('mistake');
		mistakeInput?.focus({ preventScroll: true });
		views.closest('[data-scene]')?.scrollIntoView({ behavior: isCalm() ? 'instant' : 'smooth' });
	});

	for (const input of inputs) {
		input.addEventListener('change', () => show(input.value));
	}

	document.addEventListener('reviewchange', () => {
		show(document.documentElement.dataset.review === 'on' ? 'problem' : 'solution');
	});
}
