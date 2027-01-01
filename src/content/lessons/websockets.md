---
title: WebSockets y mensajería distribuida
part: lecciones
order: 18
summary: A escribe a B, pero el WebSocket de B está abierto en otra instancia del backend.
exercise:
  statement: 'Un chat tiene 100.000 usuarios conectados y repartidos entre cuatro backends. A está conectado al backend 1 y B al backend 4, así que el backend 1 no tiene el WebSocket de B. ¿Cómo llega el mensaje de A a B?'
  options:
    - {
        id: A,
        text: Sticky Sessions.,
        why: 'Cada usuario vuelve a su instancia mientras siga disponible. La de A sigue sin poder escribir en el socket de B.',
      }
    - {
        id: B,
        text: Redis Pub/Sub para comunicar las instancias.,
        verdict: solución,
        why: 'El backend 1 publica en el canal de B. El backend 4, que está suscrito, entrega el mensaje por su WebSocket.',
      }
    - {
        id: C,
        text: PostgreSQL y polling continuo.,
        why: 'Los mensajes llegan con más retraso y la mayoría de las consultas no trae nada nuevo.',
      }
    - {
        id: D,
        text: Registro distribuido usuario → instancia.,
        verdict: 'válida, más compleja',
        why: 'El mensaje va directo a la instancia de B. Hay que mantener el registro al día tras caídas y reconexiones.',
      }
    - {
        id: E,
        text: Única instancia.,
        why: 'Con una sola instancia no hay nada que comunicar. Si cae, cae el chat entero, y no se puede repartir la carga.',
      }
    - {
        id: F,
        text: Broker que enruta cada mensaje a la instancia correspondiente.,
        verdict: 'válida, más compleja',
        why: 'El broker lleva cada mensaje a la cola de la instancia de B y puede guardarlo si se configura así. Hay que operarlo y mantener las rutas al día.',
      }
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

La opción B. Cada instancia se suscribe en Redis a los canales de los usuarios que tiene conectados. Cuando A escribe, el backend 1 publica en el canal de B; el backend 4, que está suscrito, recibe el mensaje y lo entrega por el WebSocket que mantiene abierto.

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

El ejemplo deja por resolver las desconexiones, los usuarios con varios dispositivos, las suscripciones compartidas y la autorización.

## Que el mensaje no se pierda

Redis Pub/Sub es at-most-once: si B está desconectado cuando se publica el mensaje, Redis no lo guarda para después. Para un chat que conserve los mensajes hace falta persistirlos en PostgreSQL y usar Redis solo para avisar en tiempo real.

Al reconectar, o al detectar un hueco en la conversación, el cliente vuelve a pedir el historial. Si lo que se pierde es el último mensaje, no hay ningún hueco visible hasta que llegue otro, así que también conviene sincronizar de forma periódica.

Una Outbox garantiza que se intente publicar cada mensaje guardado, pero no que llegue, porque Pub/Sub no recupera los avisos perdidos.

| Tecnología    | Persistencia          | Reprocesamiento                              |
| ------------- | --------------------- | -------------------------------------------- |
| Redis Pub/Sub | No                    | No                                           |
| Redis Streams | Sí, con configuración | Sí                                           |
| RabbitMQ      | Configurable          | En colas, limitado tras ACK; con Streams, sí |
| Kafka         | Sí                    | Sí, durante retención                        |

Para un proyecto personal, conviene empezar por PostgreSQL, WebSockets y Redis Pub/Sub antes que por Kafka.
