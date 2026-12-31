import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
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
		solution: z.string(),
		/** Tesela que se repite entre secciones: `#` es una celda. */
		trail: z.array(z.string()),
	}),
});

export const collections = { lessons, concepts, incidents };
