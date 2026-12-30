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

const stop = z.object({
	kind: z.enum(['client', 'service', 'cache', 'database', 'queue', 'storage', 'external']),
	label: z.string(),
	note: z.string().optional(),
	state: z.object({ kind: z.enum(['success', 'wait', 'failure']), label: z.string() }).optional(),
	focus: z.boolean().default(false),
});

const view = z.object({
	caption: z.string(),
	/** Cada recorrido empieza cuando acaba el anterior. */
	sequential: z.boolean().default(false),
	tracks: z.array(
		z.object({
			from: stop,
			hops: z.array(
				z.object({
					count: z.number().int().positive(),
					tone: z.enum(['front', 'mid', 'signal']).default('front'),
					jam: z.number().int().max(72).default(0),
					broken: z.boolean().default(false),
					slow: z.boolean().default(false),
					label: z.string().optional(),
					to: stop,
				}),
			),
		}),
	),
});

/** El fallo de cada ejercicio, en marcha. El título y la vista del problema no adelantan la respuesta. */
const incidents = defineCollection({
	loader: file('src/content/incidents.yaml'),
	schema: z.object({
		title: z.string(),
		legend: z.string(),
		problem: view,
		solution: view,
	}),
});

export const collections = { lessons, concepts, incidents };
