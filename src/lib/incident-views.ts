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

	for (const input of inputs) {
		input.addEventListener('change', () => show(input.value));
	}

	document.addEventListener('reviewchange', () => {
		show(document.documentElement.dataset.review === 'on' ? 'problem' : 'solution');
	});
}
