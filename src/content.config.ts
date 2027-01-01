import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { everydayIconIds } from './lib/everyday-icons';
import { patternIconIds } from './lib/pattern-icons';
import { technologyIds } from './lib/technologies';

const lessons = defineCollection({
	loader: glob({ base: './src/content/lessons', pattern: '*.md' }),
	schema: z.object({
		title: z.string(),
		part: z.enum(['lecciones', 'arquitectura', 'referencia']),
		order: z.number().int(),
		summary: z.string(),
		exercise: z
			.object({
				statement: z.string(),
				options: z.array(
					z.object({
						id: z.string(),
						text: z.string(),
						verdict: z.string().optional(),
						why: z.string(),
						main: z.boolean().default(false),
					}),
				),
			})
			.optional(),
		textFirst: z.boolean().default(false),
		keyLesson: z.string().optional(),
		concepts: z.array(reference('concepts')).optional(),
		technologies: z.array(z.enum(technologyIds)).default([]),
	}),
});

const concepts = defineCollection({
	loader: file('src/content/concepts.yaml'),
	schema: z.object({
		term: z.string(),
		definition: z.string(),
	}),
});

/** El fallo de cada ejercicio, en marcha. El título y la vista del problema no adelantan la respuesta. */
const incidents = defineCollection({
	loader: file('src/content/incidents.yaml'),
	schema: z.object({
		title: z.string(),
		legend: z.string(),
		problem: z.string(),
		/** Qué pasa al elegir esa opción del ejercicio. Sale de su `why`. */
		mistake: z.object({ option: z.string(), caption: z.string() }),
		solution: z.string(),
		/** Tesela que se repite entre secciones: `#` es una celda. */
		trail: z.array(z.string()),
	}),
});

/** Cada página contada con una escena cotidiana. La escena y las parejas no adelantan la respuesta del ejercicio. */
const everyday = defineCollection({
	loader: file('src/content/everyday.yaml'),
	schema: z.object({
		title: z.string(),
		story: z.string(),
		pairs: z
			.array(z.object({ icon: z.enum(everydayIconIds), life: z.string(), system: z.string() }))
			.min(2),
		fix: z.string(),
		system: z.string(),
		limit: z.string(),
		check: z.object({
			question: z.string(),
			options: z
				.array(z.object({ text: z.string(), why: z.string(), right: z.boolean().default(false) }))
				.refine(
					(options) => options.filter(({ right }) => right).length === 1,
					'Debe haber una sola opción correcta.',
				),
		}),
	}),
});

/** Cada fila del catálogo. Un patrón sin lección necesita su propio icono. */
const patterns = defineCollection({
	loader: file('src/content/patterns.yaml'),
	schema: z.object({
		order: z.number().int(),
		names: z
			.array(
				z.union([
					z.strictObject({ label: z.string(), lesson: reference('lessons') }),
					z.strictObject({ label: z.string(), icon: z.enum(patternIconIds) }),
				]),
			)
			.min(1),
		problem: z.string(),
	}),
});

export const collections = { lessons, concepts, incidents, everyday, patterns };
