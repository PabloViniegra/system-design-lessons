---
title: Comunicación entre servicios y latencia
part: lecciones
order: 11
summary: Cuatro servicios independientes se llaman en fila, y si falla el último cae toda la página.
exercise:
  statement: 'Una página de producto llama uno tras otro a cuatro servicios independientes: Product Service (80 ms), Inventory (120 ms), Reviews (200 ms) y Recommendations (300 ms). En total tarda 700 ms y, si falla Recommendations, toda la página devuelve un error 500. ¿Qué harías?'
  options:
    - {
        id: A,
        text: Sustituir REST por gRPC.,
        verdict: 'optimiza el protocolo, no el flujo',
        why: 'Cada llamada puede tardar menos, pero siguen en fila y el fallo de una tumba la página.',
      }
    - {
        id: B,
        text: Ejecutar las llamadas en paralelo.,
        verdict: prioritaria,
        main: true,
        why: 'Los servicios son independientes: la página pasa a depender de la llamada más lenta, no de la suma.',
      }
    - {
        id: C,
        text: Timeouts y respuestas parciales para servicios no críticos.,
        verdict: prioritaria,
        main: true,
        why: 'Las reseñas y las recomendaciones no son imprescindibles. Si fallan o tardan demasiado, la página sale sin ellas.',
      }
    - {
        id: D,
        text: Kafka para todas las comunicaciones.,
        why: 'La página necesita los datos en ese momento. Pedirlos por un broker obliga a esperar y casar las respuestas.',
      }
    - {
        id: E,
        text: Backend For Frontend (BFF).,
        verdict: centraliza la composición,
        why: 'Es un buen sitio para componer la página, pero el paralelismo y los timeouts hay que programarlos igual.',
      }
    - {
        id: F,
        text: Fusionar microservicios.,
        why: 'Ahorra saltos de red y quita independencia a los equipos. Este problema se arregla sin llegar a eso.',
      }
keyLesson: Optimizar el protocolo no sustituye a optimizar el flujo de comunicación.
concepts:
  - llamadas-en-paralelo
  - timeout
  - respuesta-parcial
  - bff
  - rest
  - grpc
  - webhook
  - sse
technologies: [kafka, rabbitmq, pubsub, vue, grpc]
---

## La solución

Primero B y C. Los cuatro servicios son independientes, así que se les puede llamar a la vez, y la página pasa a depender de la llamada más lenta en lugar de la suma. Las reseñas y las recomendaciones no son imprescindibles: si fallan o tardan demasiado, la página sale sin ellas.

```python {11}
import asyncio

async def optional_call(operation, timeout=0.5):
    try:
        return await asyncio.wait_for(operation, timeout)
    except (TimeoutError, ConnectionError):
        return None

async def get_product_page(product_id):
    product, stock, reviews, recommendations = (
        await asyncio.gather(
            product_service.get(product_id),
            inventory_service.get(product_id),
            optional_call(reviews_service.get(product_id)),
            optional_call(recommendations_service.get(product_id))
        )
    )
    return {"product": product, "stock": stock,
            "reviews": reviews,
            "recommendations": recommendations}
```

La opción A, gRPC, puede abaratar la serialización y la red con Protobuf y HTTP/2. Pero cambia el protocolo de cada llamada, no el orden en que se hacen: seguirían en fila y un fallo seguiría tumbando la página.

## Cómo fijar el timeout

El timeout debe quedar por encima de la latencia habitual, por ejemplo a partir del P99. Recommendations tarda 300 ms, así que con un límite de 250 ms se descartaría siempre, aunque funcionase bien.

El ejemplo captura `TimeoutError`, que es lo que lanza `wait_for` desde Python 3.11; antes era `asyncio.TimeoutError`. En producción también hacen falta timeouts en los servicios críticos, excepciones más específicas y trazas.

## Dónde componer la página

Un Backend For Frontend (BFF) es un buen sitio para reunir estas llamadas. Vue le hace una sola petición REST/JSON, y el BFF llama en paralelo por gRPC a los servicios internos.

## Qué usar para cada comunicación

| Tecnología | Uso                         |
| ---------- | --------------------------- |
| REST       | APIs públicas web           |
| gRPC       | RPC y streaming interno     |
| WebSocket  | Bidireccional persistente   |
| SSE        | Eventos servidor → cliente  |
| Webhook    | Callback HTTP               |
| RabbitMQ   | Tareas y mensajes           |
| Kafka      | Event streaming persistente |
| Pub/Sub    | Distribución de eventos     |
