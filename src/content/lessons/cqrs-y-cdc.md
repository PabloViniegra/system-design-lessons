---
title: CQRS, buscadores y CDC
part: lecciones
order: 16
summary: Buscar con ILIKE entre diez millones de productos lleva la CPU de PostgreSQL al 92 %.
exercise:
  statement: E-commerce de diez millones de productos, 2.000 búsquedas/s, P95 de 3.200 ms y CPU de PostgreSQL del 92 %. Se usan consultas ILIKE sobre descripciones. Se necesitan tolerancia a errores, filtros combinados y relevancia. ¿Qué harías?
  options:
    - { id: A, text: 'Optimizar PostgreSQL con GIN, pg_trgm y Full-Text Search.', why: 'Conviene probarla primero, porque pg_trgm acelera ILIKE. Puede quedarse corta en relevancia y volumen de búsquedas.' }
    - { id: B, text: Cachear todas las búsquedas en Redis., why: 'Alivia las búsquedas que se repiten. Las combinaciones poco frecuentes de texto y filtros siguen llegando a PostgreSQL, y la relevancia no mejora.' }
    - { id: C, text: 'Introducir Elasticsearch, OpenSearch o Meilisearch.', verdict: solución }
    - { id: D, text: PostgreSQL como fuente de verdad y sincronizar búsqueda con eventos o CDC., verdict: solución }
    - { id: E, text: Sustituir completamente PostgreSQL por Elasticsearch., why: 'Pedidos y stock necesitan transacciones y restricciones que Elasticsearch no ofrece.' }
    - { id: F, text: Réplicas dedicadas a búsquedas., why: 'Repartir la carga puede bajar la latencia. Cada ILIKE cuesta el mismo trabajo, y siguen faltando la tolerancia a errores y la relevancia.' }
concepts:
  - cqrs
  - indice-invertido
  - bm25
  - fuente-de-verdad
  - cdc
  - transactional-outbox
  - persistencia-poliglota
technologies: [postgresql, redis, mongodb, neo4j, elasticsearch, clickhouse, kafka, pubsub, cloud-storage, aws]
---

## La solución

C y D. PostgreSQL está especializado en transacciones, relaciones e integridad; Elasticsearch, en recuperación de información, relevancia e índices invertidos. El índice no debe reemplazar toda la base transaccional.

El índice va con retraso: es eventualmente consistente. El precio y el stock se validan en PostgreSQL al comprar.

Para una tienda pequeña, PostgreSQL Full-Text Search puede ser suficiente, y `pg_trgm` acelera `ILIKE`. Conviene medirlo antes de añadir un buscador.

**CQRS** separa los modelos de escritura y lectura. No exige bases separadas ni microservicios.

## Índice invertido

Se llega a los documentos por sus términos. Algoritmos como BM25 ponderan la relevancia. PostgreSQL también soporta indexación textual.

## CDC

Change Data Capture detecta cambios en los registros, por ejemplo mediante la replicación lógica o WAL de PostgreSQL. Debezium captura los cambios, Kafka o Pub/Sub los transportan y un consumidor actualiza el índice. Hay que vigilar el replication slot: si Debezium deja de leerlo, PostgreSQL retiene WAL, por defecto sin límite, y puede llenar el disco.

Una Outbox representa eventos de negocio explícitos; el CDC directo, cambios en filas. También se puede usar CDC para publicar la Outbox.

## Persistencia políglota

| Tecnología | Para qué |
| --- | --- |
| PostgreSQL | Transacciones |
| Redis | Caché y sesiones |
| Elasticsearch | Búsqueda |
| MongoDB | Documentos |
| Neo4j | Grafos |
| ClickHouse | Analítica |
| Cloud Storage / S3 | Objetos |

Cada tecnología se añade solo cuando los patrones de acceso lo justifican. El índice se puede reconstruir desde la fuente de verdad si se conservan los datos y las transformaciones.
