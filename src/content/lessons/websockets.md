---
title: WebSockets y mensajería distribuida
part: lecciones
order: 18
pages: 21-22
summary: A escribe a B, pero el WebSocket de B está abierto en otra instancia del backend.
exercise:
  statement: Chat con 100.000 usuarios conectados y cuatro backends. A está conectado al backend 1 y B al backend 4; la instancia 1 no tiene el WebSocket de B.
  options:
    - { id: A, text: Sticky Sessions. }
    - { id: B, text: Redis Pub/Sub para comunicar instancias., verdict: solución, chosen: true }
    - { id: C, text: PostgreSQL y polling continuo. }
    - { id: D, text: Registro distribuido usuario → instancia. }
    - { id: E, text: Única instancia. }
    - { id: F, text: Broker con enrutamiento hacia instancia correspondiente. }
  answer: B
concepts:
  - websocket
  - redis-pub-sub
  - at-most-once
  - resincronizacion
  - transactional-outbox
  - redis-streams
technologies: [postgresql, redis, kafka, rabbitmq]
---

## La solución

Redis Pub/Sub distribuye los mensajes entre instancias, y el backend de destino mantiene el socket local. Sticky Sessions no da acceso a la conexión de otro usuario.

```python {2,5}
# Cada instancia se suscribe al canal del usuario local.
await pubsub.subscribe(f"user:{user_id}")

# En el backend del remitente:
await redis.publish(
    f"user:{recipient_id}",
    json.dumps({"sender_id": sender_id,
                "message": "Hola!"})
)
```

Quedan por gestionar las desconexiones, varios dispositivos por usuario, las suscripciones compartidas y la autorización.

## Que el mensaje no se pierda

Redis Pub/Sub es at-most-once y no guarda eventos para las reconexiones, así que no basta para un chat durable. Los mensajes se persisten en PostgreSQL, Redis avisa en tiempo real y el cliente resincroniza el historial al reconectar o al detectar huecos.

Outbox puede publicar notificaciones fiables desde la persistencia, aunque Pub/Sub no recupera las que se hayan perdido.

| Tecnología | Persistencia | Reprocesamiento |
| --- | --- | --- |
| Redis Pub/Sub | No | No |
| Redis Streams | Sí, con configuración | Sí |
| RabbitMQ | Configurable | Limitado tras ACK |
| Kafka | Sí | Sí, durante retención |

Para un proyecto personal, PostgreSQL, WebSockets y Redis Pub/Sub antes que Kafka.
