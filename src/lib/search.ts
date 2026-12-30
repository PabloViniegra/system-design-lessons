import { readPreference, savePreference } from './storage';

/** Minúsculas, sin tildes ni signos, para comparar lo que se escribe con lo que hay en la página. */
export function normalize(text: string) {
	return text
		.normalize('NFD')
		.replaceAll(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.replaceAll(/[^\p{Letter}\p{Number}]+/gu, ' ')
		.trim();
}

/** Palabras sin repetir: la búsqueda va palabra por palabra y no necesita el texto completo. */
export function searchTerms(...texts: string[]) {
	return [...new Set(normalize(texts.join(' ')).split(' '))].join(' ');
}

/** «caches» puede ser el plural de «cach» o de «cache». */
function toSingulars(word: string) {
	return [/s$/, /es$/].flatMap((ending) => (ending.test(word) ? [word.replace(ending, '')] : []));
}

/** Terminaciones que cambian dentro de una familia. Con menos de cuatro letras delante, la raíz es ambigua. */
const FAMILY_ENDING =
	/(?<=^.{4,})(?:abilidad|ibilidad|able|ible|encia|ente|ancia|ante|acion|ado|ada|ar|o|a|e)s?$/;

/** «idempotente» e «idempotencia», «lento» y «lentas». */
const toRoot = (word: string) => word.replace(FAMILY_ENDING, '');

/**
 * Por el principio de palabra: «rpo» no debe encontrar «incorporando».
 * El singular y la raíz solo valen enteros: «redis» no debe encontrar «redirige», ni «evento», «eventual».
 */
export function hasWord(terms: string, word: string) {
	const text = ` ${terms} `;
	const root = toRoot(word);

	return (
		text.includes(` ${word}`) ||
		toSingulars(word).some((singular) => text.includes(` ${singular} `)) ||
		terms.split(' ').some((term) => toRoot(term) === root)
	);
}

/** Una letra de más, de menos, cambiada o en el sitio de la siguiente. */
function isTypo(word: string, target: string) {
	let start = 0;
	let end = 0;

	while (start < word.length && word[start] === target[start]) {
		start += 1;
	}

	while (end < Math.min(word.length, target.length) - start && word.at(-1 - end) === target.at(-1 - end)) {
		end += 1;
	}

	const typed = word.slice(start, word.length - end);
	const meant = target.slice(start, target.length - end);

	return (typed.length <= 1 && meant.length <= 1) || (typed.length === 2 && meant === `${typed[1]}${typed[0]}`);
}

/** Con menos letras, casi cualquier palabra se parece a otra. */
const MIN_TYPO_LENGTH = 4;

/** La palabra parecida que sale en más páginas. */
export function suggestWord(word: string, pages: string[]) {
	if (word.length < MIN_TYPO_LENGTH) {
		return;
	}

	const counts = new Map<string, number>();

	for (const target of pages.flatMap((terms) => terms.split(' '))) {
		if (isTypo(word, target)) {
			counts.set(target, (counts.get(target) ?? 0) + 1);
		}
	}

	return [...counts].sort(([, a], [, b]) => b - a)[0]?.[0];
}

/** Un atajo de una sola tecla debe poder desactivarse: el dictado por voz lo dispara sin querer. */
export function hasSearchShortcut() {
	return readPreference('search-key') !== 'off';
}

export function setSearchShortcut(isOn: boolean) {
	savePreference('search-key', isOn ? 'on' : 'off');
}

/** «/» lleva a la búsqueda, salvo mientras se escribe o si está desactivado. */
export function onSearchShortcut(focusSearch: () => void) {
	document.addEventListener('keydown', (event) => {
		const isTyping = event.target instanceof Element && event.target.matches('input:not([type="range"]), textarea');

		if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || isTyping || !hasSearchShortcut()) {
			return;
		}

		event.preventDefault();
		focusSearch();
	});
}
