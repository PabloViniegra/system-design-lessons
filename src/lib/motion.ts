export const isCalm = () =>
	matchMedia('(prefers-reduced-motion: reduce)').matches ||
	document.documentElement.dataset.drift === 'off';
