import type { ShikiTransformer } from 'shiki';

type LineHook = NonNullable<ShikiTransformer['line']>;

type Element = Parameters<LineHook>[0];

const languageNames = new Map([
	['python', 'Python'],
	['sql', 'SQL'],
	['ts', 'TypeScript'],
]);

/** Convierte `{2,5-7}` en los números de línea que marca. */
function parseKeyLines(meta = '') {
	const ranges = /\{([\d,-]+)\}/.exec(meta)?.[1]?.split(',') ?? [];

	return new Set(
		ranges.flatMap((range) => {
			const [start = 0, end = start] = range.split('-').map(Number);

			return Array.from({ length: end - start + 1 }, (_, index) => start + index);
		}),
	);
}

/** Saca la sangría del primer token, para que la selección empiece donde empieza el código. */
function takeIndent(line: Element) {
	const token = line.children[0];
	const text = token?.type === 'element' ? token.children[0] : undefined;

	if (text?.type !== 'text') {
		return '';
	}

	const code = text.value.trimStart();
	const indent = text.value.slice(0, text.value.length - code.length);
	text.value = code;

	return indent;
}

function createHeader(language: string): Element {
	return {
		type: 'element',
		tagName: 'div',
		properties: { class: 'flex flex-wrap gap-x-8 font-pixel text-label' },
		children: [
			{
				type: 'element',
				tagName: 'span',
				properties: { class: 'text-bone' },
				children: [{ type: 'text', value: language }],
			},
			{
				type: 'element',
				tagName: 'button',
				properties: {
					type: 'button',
					hidden: true,
					dataCopy: '',
					ariaLive: 'polite',
					class: 'tap-area cursor-pointer text-ash hover:text-ivory',
				},
				children: [{ type: 'text', value: 'copiar código' }],
			},
		],
	};
}

/** Rótulo del lenguaje, botón de copiar y líneas que hay que recordar, indicadas como ```` ```python {2} ````. */
export const codeBlocks: ShikiTransformer = {
	name: 'code-blocks',
	line(line, number) {
		if (line.children.length === 0) {
			return;
		}

		const isKey = parseKeyLines(this.options.meta?.__raw).has(number);
		const indent = takeIndent(line);

		line.children = [
			{ type: 'text', value: indent },
			{
				type: 'element',
				tagName: 'span',
				properties: {
					class: isKey
						? 'selected -mx-1 inline-block in-data-[review=on]:mx-0 [&>span]:text-inherit!'
						: 'copy-sweep -mx-1 inline-block px-1',
					style: `--line: ${number}`,
				},
				children: line.children,
			},
		];
	},
	root(root) {
		const language = languageNames.get(this.options.lang);

		// En móvil el código llega hasta los bordes de la pantalla; el margen de `md` deja sitio a la selección.
		this.addClassToHast(
			this.pre,
			'-mx-6 mt-2 scrollbar-thin scrollbar-thumb-dust-mid scrollbar-track-transparent px-6 py-1 text-code-block focus-visible:-outline-offset-3 md:-mx-1 md:px-1',
		);

		root.children = [
			{
				type: 'element',
				tagName: 'figure',
				properties: { class: 'my-8', dataCode: '' },
				children: language ? [createHeader(language), this.pre] : [this.pre],
			},
		];
	},
};
