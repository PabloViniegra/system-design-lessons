---
title: Batch Processing y Backpressure
part: lecciones
order: 17
summary: Entran 20.000 eventos por segundo, salen 5.000 y los usuarios ven datos cada vez más antiguos.
exercise:
  statement: 'Durante una importación masiva, Kafka recibe 20.000 eventos por segundo y los consumidores procesan 5.000. El lag crece en 15.000 eventos por segundo y llega a 54 millones tras una hora. Elasticsearch se sobrecarga y los usuarios ven datos cada vez más antiguos. ¿Qué harías?'
  options:
    - {
        id: A,
        text: Aumentar indefinidamente el almacenamiento de Kafka.,
        why: 'Mientras entren más eventos de los que salen, el retraso crece. El disco solo permite acumular más.',
      }
    - {
        id: B,
        text: Escalar consumidores.,
        verdict: si sigue el desequilibrio,
        why: 'Sirve hasta tener un consumidor por partición, y siempre que Elasticsearch aguante la carga.',
      }
    - {
        id: C,
        text: Limitar la producción según la capacidad.,
        verdict: si sigue el desequilibrio,
        why: 'Evita la saturación a costa de frenar a quien produce. Antes conviene abaratar el consumo.',
      }
    - {
        id: D,
        text: Lotes y Bulk API de Elasticsearch.,
        verdict: primero,
        main: true,
        why: 'Reparte entre muchos documentos el coste de red, cabeceras, conexiones y serialización que antes pagaba cada uno.',
      }
    - {
        id: E,
        text: Descartar eventos antiguos.,
        why: 'Si el evento descartado era el último de un producto, el índice se queda con datos viejos.',
      }
    - {
        id: F,
        text: Monitorizar el Consumer Lag para autoescalar.,
        verdict: si sigue el desequilibrio,
        why: 'Avisa de cuándo añadir consumidores, con los mismos límites que B. No abarata la indexación de cada documento, que es lo primero que conviene mejorar.',
      }
concepts:
  - batch
  - consumer-lag
  - backpressure
  - polling
  - long-polling
  - sse
  - websocket
technologies: [elasticsearch, kafka]
---

## La solución

Se empieza por la D. Enviar los documentos en lotes reparte entre muchos el coste de red, cabeceras, conexiones y serialización que antes pagaba cada uno.

| Tamaño de lote (1.000 documentos) | Peticiones | Tiempo hipotético |
| --------------------------------- | ---------- | ----------------- |
| 1                                 | 1.000      | 5.100 ms          |
| 100                               | 10         | 150 ms            |
| 1.000                             | 1          | 105 ms            |

Son cifras hipotéticas. El rendimiento real depende de la concurrencia, la memoria, la indexación y los propios documentos.

Si después siguen entrando más eventos de los que salen, se combina con F, B y C. Kafka absorbe diferencias temporales de ritmo, no una sobrecarga permanente.

## Indexar sin perder ni retroceder

```python {13}
from elasticsearch.helpers import bulk

def index_products(events):
    actions = [
        {"_op_type": "index",
         "_index": "products",
         "_id": event["product_id"],
         "version": event["version"],
         "version_type": "external",
         "_source": event["product"]}
        for event in events
    ]
    _, errors = bulk(es_client, actions, raise_on_error=False)
    # 409: el índice ya tiene esa versión o una más nueva.
    failed = [e for e in errors if e["index"]["status"] != 409]
    if failed:
        raise RuntimeError(failed)
```

Un lote puede contener eventos repetidos o llegar tarde. Con `version_type: external`, Elasticsearch rechaza los duplicados y las versiones antiguas, siempre que la versión del producto crezca con cada cambio. Los offsets de Kafka se confirman después de procesar bien el lote, para que un fallo no deje eventos sin indexar.

El lote se envía al reunir N documentos o al cumplirse un máximo de espera, por ejemplo 500 documentos o 200 ms. Uno más grande consume más memoria, puede aumentar la latencia y deja más trabajo por repetir si falla.

## Backpressure

Consiste en ajustar el ritmo de producción al de consumo. Se puede hacer con límites, colas acotadas o una señal de saturación que pause al productor y lo reanude después. El autoescalado basado en lag actúa por el otro lado y aumenta la capacidad de consumo.

Añadir consumidores tiene dos topes. Uno es lo que aguanta Elasticsearch. El otro es el número de particiones: en un consumer group clásico de Kafka, cada partición va a un solo consumidor, y los que sobran quedan parados.

## Comunicación en tiempo real

Para llevar los datos nuevos hasta el usuario hay varias técnicas:

| Técnica      | Funcionamiento y caso                                                        |
| ------------ | ---------------------------------------------------------------------------- |
| Polling      | Consultas periódicas; actualizaciones infrecuentes.                          |
| Long Polling | Espera hasta que haya datos o timeout.                                       |
| SSE          | Flujo HTTP del servidor al cliente; notificaciones, dashboards, texto de IA. |
| WebSocket    | Conexión persistente bidireccional; chats y edición colaborativa.            |
