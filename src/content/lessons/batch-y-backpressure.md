---
title: Batch Processing y Backpressure
part: lecciones
order: 17
summary: Entran 20.000 eventos por segundo, salen 5.000 y los usuarios ven datos cada vez más antiguos.
exercise:
  statement: 'Importación masiva: Kafka recibe 20.000 eventos/s y los consumidores procesan 5.000. El lag crece (15.000/s, 54 millones tras una hora). Elasticsearch se sobrecarga y los usuarios ven datos cada vez más antiguos. ¿Qué harías?'
  options:
    - { id: A, text: Aumentar indefinidamente almacenamiento Kafka., why: 'Mientras entren más eventos de los que salen, el retraso crece. El disco solo permite acumular más.' }
    - { id: B, text: Escalar consumidores., verdict: si sigue el desequilibrio, why: 'Sirve hasta tener un consumidor por partición, y siempre que Elasticsearch aguante la carga.' }
    - { id: C, text: Limitar producción según capacidad., verdict: si sigue el desequilibrio, why: 'Evita la saturación a costa de frenar a quien produce. Antes conviene abaratar el consumo.' }
    - { id: D, text: Lotes y Bulk API de Elasticsearch., verdict: primero, main: true }
    - { id: E, text: Descartar eventos antiguos., why: 'Si el evento descartado era el último de un producto, el índice se queda con datos viejos.' }
    - { id: F, text: Monitorizar Consumer Lag para autoescalar., verdict: si sigue el desequilibrio, why: 'Avisa de cuándo añadir consumidores, con los mismos límites que B. No abarata la indexación de cada documento, que es lo primero que conviene mejorar.' }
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

D es una buena optimización inicial: reparte entre muchos documentos el coste de red, cabeceras, conexiones y serialización. Si el desequilibrio continúa, se combina con F, B y C. Kafka absorbe diferencias temporales, no una sobrecarga permanente.

| Tamaño de lote (1.000 documentos) | Peticiones | Tiempo hipotético |
| --- | --- | --- |
| 1 | 1.000 | 5.100 ms |
| 100 | 10 | 150 ms |
| 1.000 | 1 | 105 ms |

El rendimiento real depende de la concurrencia, la memoria, la indexación y los documentos.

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

Con `version_type: external`, Elasticsearch rechaza los duplicados y los eventos antiguos, siempre que la versión del producto crezca con cada cambio. Los offsets se confirman después de procesar bien el lote.

El lote se envía al llegar a N documentos o a un máximo de espera, por ejemplo 500 documentos o 200 ms. Los lotes grandes consumen más memoria y pueden aumentar la latencia y el coste de un fallo.

## Backpressure

Consiste en ajustar el ritmo de producción al de consumo: límites, señal de saturación, colas acotadas, pausa y reanudación, y autoescalado basado en lag. No sirve añadir consumidores más allá de lo que aguanta Elasticsearch, ni más que particiones: en un consumer group clásico de Kafka, cada partición va a un solo consumidor y los que sobran quedan parados.

## Comunicación en tiempo real

| Técnica | Funcionamiento y caso |
| --- | --- |
| Polling | Consultas periódicas; actualizaciones infrecuentes. |
| Long Polling | Espera hasta que haya datos o timeout. |
| SSE | Flujo HTTP del servidor al cliente; notificaciones, dashboards, texto de IA. |
| WebSocket | Conexión persistente bidireccional; chats y edición colaborativa. |
