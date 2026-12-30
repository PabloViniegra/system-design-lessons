import { getCollection } from 'astro:content';

export const parts = [
	{ id: 'lecciones', title: 'Lecciones', entry: 'Lección' },
	{ id: 'arquitectura', title: 'Arquitectura', entry: 'Arquitectura' },
	{ id: 'referencia', title: 'Referencia', entry: 'Referencia' },
] as const;

/** Partes en el orden del PDF, cada una con sus entradas ordenadas. */
export async function getParts() {
	const lessons = await getCollection('lessons');

	return parts.map((part) => ({
		...part,
		lessons: lessons
			.filter((lesson) => lesson.data.part === part.id)
			.sort((a, b) => a.data.order - b.data.order),
	}));
}
