---
title: Bases de datos y estructuras
part: arquitectura
order: 4
summary: Qué base elegir según el acceso, qué garantiza ACID y cómo escriben un B-Tree y un LSM Tree.
technologies: [postgresql, mysql, redis, mongodb, cassandra, dynamodb, neo4j, clickhouse, bigquery]
---

## Elegir por patrón de acceso

La elección depende de cómo se van a leer y escribir los datos, de la consistencia que necesitan y del modelo en que encajan mejor.

| Tipo               | Ejemplos y uso                                          |
| ------------------ | ------------------------------------------------------- |
| Relacional         | PostgreSQL, MySQL: transacciones y relaciones.          |
| Documental         | MongoDB, Firestore: documentos flexibles.               |
| Clave-valor        | Redis, DynamoDB: acceso por clave.                      |
| Wide-column        | Cassandra, Bigtable: gran volumen y patrones conocidos. |
| Grafos             | Neo4j: relaciones y recomendaciones.                    |
| Series temporales  | InfluxDB, TimescaleDB: sensores y métricas.             |
| Analítica columnar | BigQuery, ClickHouse: agregaciones.                     |
| Vectorial          | Qdrant, pgvector: embeddings y búsqueda semántica.      |

## ACID

Son las cuatro garantías de una transacción:

- **Atomicidad**: se aplican todos los cambios o ninguno.
- **Consistencia**: se preservan las restricciones definidas.
- **Aislamiento**: limita cómo se afectan entre sí las transacciones concurrentes.
- **Durabilidad**: los cambios confirmados sobreviven a los fallos cubiertos.

## Qué puede salir mal sin aislamiento

Cuando varias transacciones coinciden, un aislamiento insuficiente permite estas anomalías:

| Anomalía              | Qué ocurre                                             |
| --------------------- | ------------------------------------------------------ |
| Dirty Read            | Se leen cambios no confirmados.                        |
| Non-repeatable Read   | Se relee una fila y su valor es distinto.              |
| Phantom Read          | Se repite una consulta y el conjunto es distinto.      |
| Serialization Anomaly | El resultado es incompatible con una ejecución serial. |

El estándar ANSI define cuatro niveles de aislamiento, de menos a más estricto: Read Uncommitted, Read Committed, Repeatable Read y Serializable. Las garantías concretas varían según el motor, y PostgreSQL implementa algunos de forma más estricta que el mínimo del estándar.

## B-Tree y LSM Tree

Son dos formas de organizar los datos en disco. PostgreSQL usa B-Tree en muchos de sus índices, y Cassandra y RocksDB usan LSM Tree. El B-Tree sirve bien para búsquedas y rangos; el LSM favorece las cargas con muchas escrituras. Cada uno tiene sus costes de lectura, de amplificación de escritura y de almacenamiento.
