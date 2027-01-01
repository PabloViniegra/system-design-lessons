---
title: Datos y analítica
part: arquitectura
order: 10
summary: Cómo sacar informes sin cargar la base de datos que atiende los pedidos.
technologies: [postgresql, clickhouse, bigquery, kafka, pubsub, spark]
---

## OLTP y OLAP

OLTP es la carga transaccional de la aplicación: pedidos, usuarios y pagos, por ejemplo en PostgreSQL. OLAP es la analítica: informes, agregaciones y tendencias, por ejemplo en BigQuery o ClickHouse. Se separan para que los informes no compitan por recursos con los pedidos.

Los datos pasan de un lado a otro de dos formas. En ETL se extraen, se transforman y se cargan ya preparados. En ELT se cargan primero y se transforman en el destino.

## Batch y streaming

El batch procesa los datos cada cierto tiempo; el streaming, según llegan.

| Batch                       | Streaming                      |
| --------------------------- | ------------------------------ |
| Periódico                   | Continuo                       |
| Mayor latencia de resultado | Menor latencia                 |
| Informes diarios            | Detección en tiempo real       |
| Spark y ETL                 | Flink, Kafka Streams, Dataflow |

## Dónde acaban los datos

- Un **Data Warehouse** es un almacén preparado para la analítica.
- Un **Data Lake** guarda datos de formatos diversos.
- Un **Lakehouse** combina propiedades de ambos.

El **Data Pipeline** es el flujo que extrae los datos, los transforma y los lleva hasta allí.
