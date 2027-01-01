import { dotPath } from './dots';

const numberFormat = new Intl.NumberFormat('es-ES', {
	useGrouping: 'always',
	maximumFractionDigits: 1,
});

export const formatNumber = (value: number) => numberFormat.format(value);

function find<T extends Element>(root: ParentNode, selector: string) {
	const element = root.querySelector<T>(selector);

	if (!element) {
		throw new Error(`Falta ${selector} en la simulación`);
	}

	return element;
}

export function getSimulation(name: string) {
	const root = find<HTMLElement>(document, `[data-simulation="${name}"]`);

	return {
		root,
		setText(key: string, text: string) {
			find(root, `[data-text="${key}"]`).textContent = text;
		},
		setDots(key: string, start: number, count: number, rows: number, scatter = false) {
			find(root, `[data-dots="${key}"]`).setAttribute('d', dotPath(start, count, rows, scatter));
		},
		onRange(update: (value: number) => void) {
			const input = find<HTMLInputElement>(root, 'input[type="range"]');

			input.addEventListener('input', () => update(input.valueAsNumber));
			// El navegador puede restaurar el valor al volver atrás.
			update(input.valueAsNumber);
		},
	};
}
