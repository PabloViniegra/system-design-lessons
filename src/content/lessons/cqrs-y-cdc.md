---
title: CQRS, buscadores y CDC
part: lecciones
order: 16
summary: Buscar con ILIKE entre diez millones de productos lleva la CPU de PostgreSQL al 92 %.
exercise:
  statement: 'Un e-commerce con diez millones de productos recibe 2.000 búsquedas por segundo, que se resuelven con consultas ILIKE sobre las descripciones. El P95 es de 3.200 ms y la CPU de PostgreSQL está al 92 %. Además, el buscador necesita tolerancia a errores, filtros combinados y relevancia. ¿Qué harías?'
  options:
    - {
        id: A,
        text: 'Optimizar PostgreSQL con GIN, pg_trgm y Full-Text Search.',
        why: 'Conviene probarla primero, porque pg_trgm acelera ILIKE. Puede quedarse corta en relevancia y volumen de búsquedas.',
      }
    - {
        id: B,
        text: Cachear todas las búsquedas en Redis.,
        why: 'Alivia las búsquedas que se repiten. Las combinaciones poco frecuentes de texto y filtros siguen llegando a PostgreSQL, y la relevancia no mejora.',
      }
    - {
        id: C,
        text: 'Introducir Elasticsearch, OpenSearch o Meilisearch.',
        verdict: solución,
        why: 'Un motor especializado recupera la información y la ordena por relevancia.',
      }
    - {
        id: D,
        text: PostgreSQL como fuente de verdad y sincronizar búsqueda con eventos o CDC.,
        verdict: solución,
        why: 'PostgreSQL conserva las transacciones y la integridad. El índice puede ir con retraso, así que el precio y el stock se validan en PostgreSQL al comprar.',
      }
    - {
        id: E,
        text: Sustituir completamente PostgreSQL por Elasticsearch.,
        why: 'Pedidos y stock necesitan transacciones y restricciones que Elasticsearch no ofrece.',
      }
    - {
        id: F,
        text: Réplicas dedicadas a búsquedas.,
        why: 'Repartir la carga puede bajar la latencia. Cada ILIKE cuesta el mismo trabajo, y siguen faltando la tolerancia a errores y la relevancia.',
      }
concepts:
  - cqrs
  - indice-invertido
  - bm25
  - fuente-de-verdad
  - cdc
  - transactional-outbox
  - persistencia-poliglota
technologies:
  [postgresql, redis, mongodb, neo4j, elasticsearch, clickhouse, kafka, pubsub, cloud-storage, aws]
---

## La solución

C y D. Las búsquedas pasan a un motor especializado, y PostgreSQL sigue siendo la fuente de verdad. PostgreSQL se ocupa de las transacciones, las relaciones y la integridad, y Elasticsearch, de recuperar información y ordenarla por relevancia.

El índice se actualiza después que la base de datos, así que puede ir con retraso: es eventualmente consistente. Por eso el precio y el stock se validan en PostgreSQL al comprar.

Antes de añadir un buscador conviene medir hasta dónde llega PostgreSQL. `pg_trgm` acelera `ILIKE`, y para una tienda pequeña puede ser suficiente su Full-Text Search.

Separar así el modelo que escribe del que lee se llama **CQRS**. El patrón no exige bases de datos separadas ni microservicios, aunque en este caso haya dos almacenes.

## Índice invertido

Un índice invertido guarda, para cada término, los documentos que lo contienen, y así evita recorrer todas las descripciones. Después, algoritmos como BM25 ponderan la relevancia de cada resultado. PostgreSQL también permite indexar texto.

## CDC

Change Data Capture (CDC) detecta los cambios en los registros y los envía a otros sistemas. En PostgreSQL puede apoyarse en la replicación lógica, que lee el WAL. Debezium captura los cambios, Kafka o Pub/Sub los transportan y un consumidor actualiza el índice.

Hay que vigilar el replication slot. Si Debezium deja de leerlo, PostgreSQL retiene el WAL pendiente, por defecto sin límite, y puede llenar el disco.

La alternativa es una Outbox. El CDC directo informa de cambios en filas, mientras que la Outbox contiene eventos de negocio explícitos. También se pueden combinar y usar CDC para publicar la Outbox.

Si el índice se pierde, se puede reconstruir desde PostgreSQL, siempre que se conserven los datos y las transformaciones.

## Persistencia políglota

Usar varias bases de datos, cada una para lo que mejor resuelve, se llama persistencia políglota. Cada tecnología nueva hay que operarla y mantenerla sincronizada, así que solo se añade cuando los patrones de acceso lo justifican.

| Tecnología         | Para qué         |
| ------------------ | ---------------- |
| PostgreSQL         | Transacciones    |
| Redis              | Caché y sesiones |
| Elasticsearch      | Búsqueda         |
| MongoDB            | Documentos       |
| Neo4j              | Grafos           |
| ClickHouse         | Analítica        |
| Cloud Storage / S3 | Objetos          |
