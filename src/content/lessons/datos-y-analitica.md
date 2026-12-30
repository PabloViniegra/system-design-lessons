---
title: Datos y analítica
part: arquitectura
order: 10
pages: '29'
summary: Cómo sacar informes sin cargar la base de datos que atiende los pedidos.
technologies: [postgresql, clickhouse, bigquery, kafka, pubsub, spark]
---

## OLTP y OLAP

OLTP son pedidos, usuarios y pagos, en PostgreSQL. OLAP es reporting, agregaciones y tendencias, en BigQuery o ClickHouse. La carga analítica se separa de la transaccional.

ETL es extraer, transformar y cargar. ELT carga primero y transforma en el destino.

## Batch y streaming

| Batch | Streaming |
| --- | --- |
| Periódico | Continuo |
| Mayor latencia de resultado | Menor latencia |
| Informes diarios | Detección en tiempo real |
| Spark y ETL | Flink, Kafka Streams, Dataflow |

## Dónde acaban los datos

- **Data Warehouse**: almacén analítico.
- **Data Lake**: datos de formatos diversos.
- **Lakehouse**: combina propiedades de ambos.
- **Data Pipeline**: flujo de extracción, transformación y transporte.
