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
		pages: z.string(),
		summary: z.string(),
		exercise: z
			.object({
				statement: z.string(),
				options: z.array(
					z.object({
						id: z.string(),
						text: z.string(),
						verdict: z.string().optional(),
						/** La que el PDF pone por delante cuando no hay una única solución. */
						main: z.boolean().default(false),
						chosen: z.boolean().default(false),
					}),
				),
				answer: z.string(),
			})
			.optional(),
		/** El texto va antes que los diagramas. */
		textFirst: z.boolean().default(false),
		keyLesson: z.string().optional(),
		concepts: z.array(reference('concepts')).optional(),
		/** Las que nombra la lección y tienen icono. */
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

export const collections = { lessons, concepts };
