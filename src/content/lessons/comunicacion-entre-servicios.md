---
title: Comunicación entre servicios y latencia
part: lecciones
order: 11
summary: Cuatro servicios independientes se llaman en fila, y si falla el último cae toda la página.
exercise:
  statement: 'Página de producto: Product Service 80 ms, Inventory 120 ms, Reviews 200 ms, Recommendations 300 ms. Todos son independientes. Total secuencial 700 ms y, si falla recomendaciones, error 500 de toda la página. ¿Qué harías?'
  options:
    - { id: A, text: Sustituir REST por gRPC., verdict: 'optimiza el protocolo, no el flujo', why: 'Cada llamada puede tardar menos, pero siguen en fila y el fallo de una tumba la página.' }
    - { id: B, text: Ejecutar llamadas en paralelo., verdict: prioritaria, main: true }
    - { id: C, text: Timeouts y respuestas parciales para servicios no críticos., verdict: prioritaria, main: true }
    - { id: D, text: Kafka para todas las comunicaciones., why: 'La página necesita los datos en ese momento. Pedirlos por un broker obliga a esperar y casar las respuestas.' }
    - { id: E, text: Backend For Frontend (BFF)., verdict: centraliza la composición, why: 'Buen sitio para componer la página. El paralelismo y los timeouts hay que programarlos igual.' }
    - { id: F, text: Fusionar microservicios., why: 'Ahorra saltos de red y quita independencia a los equipos. Este problema se arregla sin llegar a eso.' }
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

Primero van B y C. A puede optimizar la serialización y la red con HTTP/2 y Protobuf, pero las llamadas siguen en fila y los fallos se siguen propagando.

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

Si fallan las reseñas o las recomendaciones, la página sale sin ellas. El timeout se fija por encima de la latencia habitual, por ejemplo según el P99: con 250 ms, Recommendations se descartaría siempre, aunque funcione. `TimeoutError` captura el de `wait_for` desde Python 3.11; antes era `asyncio.TimeoutError`.

En producción también hacen falta timeouts en los servicios críticos, excepciones específicas y trazas.

Con un BFF, Vue habla REST/JSON con el BFF y este llama por gRPC en paralelo a los servicios internos.

## Qué usar para cada comunicación

| Tecnología | Uso |
| --- | --- |
| REST | APIs públicas web |
| gRPC | RPC y streaming interno |
| WebSocket | Bidireccional persistente |
| SSE | Eventos servidor → cliente |
| Webhook | Callback HTTP |
| RabbitMQ | Tareas y mensajes |
| Kafka | Event streaming persistente |
| Pub/Sub | Distribución de eventos |
