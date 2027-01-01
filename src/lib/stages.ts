export type StageView = 'problem' | 'mistake' | 'solution';

export const stageNames = new Map([
	['cuellos-de-botella', 'SlowQuery'],
	['consistencia-e-invalidacion', 'TwoPrices'],
	['concurrencia-y-reservas', 'SameSlot'],
	['asincronia-y-outbox', 'TaskChain'],
	['idempotencia', 'DoubleStamp'],
	['resiliencia', 'RetryWall'],
	['replicacion', 'LateCopy'],
	['cap-y-pacelc', 'SplitScreen'],
	['sharding', 'HotColumn'],
	['cache-stampede', 'FallenWall'],
	['comunicacion-entre-servicios', 'Staircase'],
	['saga', 'Tower'],
	['observabilidad', 'Searchlight'],
	['despliegues-seguros', 'Exposure'],
	['expand-and-contract', 'TornTable'],
	['cqrs-y-cdc', 'FullScan'],
	['batch-y-backpressure', 'RisingTank'],
	['websockets', 'LooseCable'],
	['ordenacion-y-relojes', 'ShuffledChat'],
]);
