---
title: Catálogo de patrones
part: referencia
order: 1
pages: '30'
summary: Qué problema resuelve cada patrón, con enlace a la lección donde aparece.
---

| Patrón | Problema |
| --- | --- |
| [Load Balancing](../redes/) / [Auto Scaling](../batch-y-backpressure/) | Repartir carga y adaptar capacidad. |
| [Cache-Aside](../cuellos-de-botella/) / [Write-Through](../consistencia-e-invalidacion/) | Reducir lecturas y coordinar caché con escrituras. |
| [Singleflight / SWR](../cache-stampede/) | Evitar refrescos redundantes; servir stale mientras se vuelve a validar. |
| [Sharding](../sharding/) / [Replication](../replicacion/) | Distribuir datos; capacidad de lectura y disponibilidad. |
| [Circuit Breaker / Bulkhead](../resiliencia/) | Aislar dependencias y recursos. |
| [Exponential Backoff / Jitter](../resiliencia/) | Espaciar y desincronizar reintentos. |
| [Rate Limiting](../seguridad/) / [Backpressure](../batch-y-backpressure/) | Limitar tráfico y adaptar productor a consumidor. |
| [Dead Letter Queue](../resiliencia/) | Conservar operaciones fallidas. |
| [Transactional Outbox](../asincronia-y-outbox/) | Evitar pérdida entre commit y publicación. |
| [Idempotent Consumer](../idempotencia/) | Gestionar duplicados. |
| [Saga](../saga/) | Compensar transacciones distribuidas. |
| [CQRS](../cqrs-y-cdc/) | Separar modelo de lectura y escritura. |
| Event Sourcing | Derivar estado de eventos persistentes. |
| [CDC](../cqrs-y-cdc/) | Capturar cambios en datos. |
| [BFF](../comunicacion-entre-servicios/) / [Scatter-Gather](../sharding/) | Componer APIs para frontend, paralelizar. |
| Strangler Fig | Sustituir sistemas legacy progresivamente. |
| Sidecar | Capacidades auxiliares junto a la aplicación. |
| Anti-Corruption Layer | Aislar modelos de negocio externos. |
| [Canary / Blue-Green](../despliegues-seguros/) | Reducir riesgo y revertir despliegues. |
| [Feature Flags](../despliegues-seguros/) | Separar deploy y release. |
| [Expand and Contract](../expand-and-contract/) | Evolucionar contratos y esquemas. |
| [Graceful Degradation](../cap-y-pacelc/) | Mantener funciones esenciales ante fallos. |
