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
