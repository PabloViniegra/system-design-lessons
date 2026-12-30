const roles = new Map([
	['table', 'table'],
	['thead', 'rowgroup'],
	['tbody', 'rowgroup'],
	['tr', 'row'],
	['th', 'columnheader'],
]);

/** A partir de este número de columnas, una tabla no cabe en móvil. */
const MIN_COLUMNS = 3;

function toLabel(html: string) {
	return html.replaceAll(/<[^>]+>/g, '').replaceAll('"', '&quot;');
}

/**
 * Prepara las tablas anchas para apilarse en móvil: cada celda lleva el rótulo de su columna.
 * Los roles son explícitos porque el navegador deja de tratarla como tabla al cambiar su `display`.
 */
export function labelCells(html: string) {
	return html.replaceAll(/<table>.*?<\/table>/gs, (table) => {
		const labels = Array.from(table.matchAll(/<th\b[^>]*>(.*?)<\/th>/gs), ([, label = '']) => toLabel(label));

		if (labels.length < MIN_COLUMNS) {
			return table;
		}

		let cell = 0;

		return table
			.replaceAll(/<(table|thead|tbody|tr|th)\b/g, (tag, name: string) => `${tag} role="${roles.get(name)}"`)
			.replace('<table', '<table data-stacked')
			.replaceAll(/<td\b([^>]*)>(.*?)<\/td>/gs, (_, attributes: string, content: string) => {
				const label = labels[cell % labels.length];
				cell += 1;

				return `<td role="cell" data-label="${label}"${attributes}><div class="min-w-0">${content}</div></td>`;
			});
	});
}

/** Una tabla con desplazamiento recibe el foco y necesita nombre: el título que la precede o, si no hay, el de la página. */
export function nameTables(html: string) {
	let heading = 'titulo';

	return html.replaceAll(/<h[2-6]\b[^>]*\bid="([^"]+)"|<table\b/g, (tag, id: string | undefined) => {
		if (id) {
			heading = id;

			return tag;
		}

		return `${tag} aria-labelledby="${heading}"`;
	});
}

/** Permite partir «observabilidad/resiliencia» tras la barra: entera, ensancha la tabla más que un móvil. */
export function breakSlashes(html: string) {
	return html.replaceAll(/<table\b.*?<\/table>/gs, (table) =>
		table.replaceAll(/>[^<]+/g, (text) => text.replaceAll(/(?<=\p{Letter})\/(?=\p{Letter})/gu, '/<wbr>')),
	);
}
