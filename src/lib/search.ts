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

/** Un atajo de una sola tecla debe poder desactivarse: el dictado por voz lo dispara sin querer. */
export function hasSearchShortcut() {
	return localStorage.getItem('search-key') !== 'off';
}

export function setSearchShortcut(isOn: boolean) {
	localStorage.setItem('search-key', isOn ? 'on' : 'off');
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
