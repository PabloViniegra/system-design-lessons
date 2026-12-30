---
title: Bases de datos y estructuras
part: arquitectura
order: 4
pages: '26'
summary: Qué base elegir según el acceso, qué garantiza ACID y cómo escriben un B-Tree y un LSM Tree.
technologies: [postgresql, mysql, redis, mongodb, cassandra, dynamodb, neo4j, clickhouse, bigquery]
---

## Elegir por patrón de acceso

La elección depende de los patrones de acceso, la consistencia y el modelo.

| Tipo | Ejemplos y uso |
| --- | --- |
| Relacional | PostgreSQL, MySQL: transacciones y relaciones. |
| Documental | MongoDB, Firestore: documentos flexibles. |
| Clave-valor | Redis, DynamoDB: acceso por clave. |
| Wide-column | Cassandra, Bigtable: gran volumen y patrones conocidos. |
| Grafos | Neo4j: relaciones y recomendaciones. |
| Series temporales | InfluxDB, TimescaleDB: sensores y métricas. |
| Analítica columnar | BigQuery, ClickHouse: agregaciones. |
| Vectorial | Qdrant, pgvector: embeddings y búsqueda semántica. |

## ACID

- **Atomicidad**: todo o nada.
- **Consistencia**: se preservan las restricciones.
- **Aislamiento**: garantías entre transacciones concurrentes.
- **Durabilidad**: los cambios confirmados sobreviven a los fallos cubiertos.

## Qué puede salir mal sin aislamiento

| Anomalía | Qué ocurre |
| --- | --- |
| Dirty Read | Se leen cambios no confirmados. |
| Non-repeatable Read | Se relee una fila y su valor es distinto. |
| Phantom Read | Se repite una consulta y el conjunto es distinto. |
| Serialization Anomaly | El resultado es incompatible con una ejecución serial. |

Los niveles ANSI son Read Uncommitted, Read Committed, Repeatable Read y Serializable. Las garantías concretas varían según el motor; PostgreSQL implementa algunos de forma más estricta que el mínimo del estándar.

## B-Tree y LSM Tree

PostgreSQL usa B-Tree en muchos índices. Cassandra y RocksDB son ejemplos de LSM. Cada diseño tiene sus costes de lectura, amplificación de escritura y almacenamiento.
