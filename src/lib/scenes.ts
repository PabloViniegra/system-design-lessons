/** Archivo de `src/components/scenes/` de cada página. Las de catálogo no tienen diagrama. */
export const sceneNames = new Map([
	['fundamentos', 'Fundamentals'],
	['cuellos-de-botella', 'SqlAndCache'],
	['consistencia-e-invalidacion', 'DualWrite'],
	['concurrencia-y-reservas', 'DoubleBooking'],
	['asincronia-y-outbox', 'AsyncOutbox'],
	['idempotencia', 'Idempotency'],
	['resiliencia', 'Backoff'],
	['replicacion', 'ReplicaLag'],
	['cap-y-pacelc', 'Partition'],
	['sharding', 'HotShard'],
	['cache-stampede', 'Stampede'],
	['comunicacion-entre-servicios', 'ParallelCalls'],
	['saga', 'Saga'],
	['observabilidad', 'Trace'],
	['despliegues-seguros', 'Canary'],
	['expand-and-contract', 'ExpandContract'],
	['cqrs-y-cdc', 'SearchIndex'],
	['batch-y-backpressure', 'ConsumerLag'],
	['websockets', 'ChatRouting'],
	['ordenacion-y-relojes', 'ClockSkew'],
	['monolitos-y-ddd', 'Monoliths'],
	['redes', 'RequestPath'],
	['apis', 'Pagination'],
	['bases-de-datos', 'StorageTrees'],
	['consenso', 'Quorum'],
	['seguridad', 'TokenBucket'],
	['almacenamiento', 'SignedUpload'],
	['disaster-recovery', 'Recovery'],
	['cloud-y-contenedores', 'Kubernetes'],
	['datos-y-analitica', 'Analytics'],
	['capacidad-y-costes', 'LittlesLaw'],
	['metodologia', 'ReferenceSystems'],
]);

const sources = import.meta.glob<string>('../components/scenes/*.astro', {
	query: '?raw',
	import: 'default',
	eager: true,
});

/** Títulos de los diagramas y sus variantes, para la búsqueda. */
export function getSceneTitles(lessonId: string) {
	const name = sceneNames.get(lessonId);

	if (!name) {
		return [];
	}

	const source = sources[`../components/scenes/${name}.astro`];

	if (source === undefined) {
		throw new Error(`No existe el diagrama «${name}» de la página «${lessonId}».`);
	}

	return Array.from(source.matchAll(/\btitle="([^"]+)"/g), ([, title = '']) => title);
}
