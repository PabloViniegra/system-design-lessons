---
title: WebSockets y mensajería distribuida
part: lecciones
order: 18
summary: A escribe a B, pero el WebSocket de B está abierto en otra instancia del backend.
exercise:
  statement: Chat con 100.000 usuarios conectados y cuatro backends. A está conectado al backend 1 y B al backend 4; la instancia 1 no tiene el WebSocket de B. ¿Cómo llega el mensaje de A a B?
  options:
    - { id: A, text: Sticky Sessions., why: 'Cada usuario vuelve a su instancia mientras siga disponible. La de A sigue sin poder escribir en el socket de B.' }
    - { id: B, text: Redis Pub/Sub para comunicar instancias., verdict: solución }
    - { id: C, text: PostgreSQL y polling continuo., why: 'Los mensajes llegan con más retraso y la mayoría de las consultas no trae nada nuevo.' }
    - { id: D, text: Registro distribuido usuario → instancia., verdict: 'válida, más compleja', why: 'El mensaje va directo a la instancia de B. Hay que mantener el registro al día tras caídas y reconexiones.' }
    - { id: E, text: Única instancia., why: 'Con una sola instancia no hay nada que comunicar. Si cae, cae el chat entero, y no se puede repartir la carga.' }
    - { id: F, text: Broker con enrutamiento hacia instancia correspondiente., verdict: 'válida, más compleja', why: 'El broker lleva cada mensaje a la cola de la instancia de B y puede guardarlo si se configura así. Hay que operarlo y mantener las rutas al día.' }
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

Redis Pub/Sub es at-most-once y no guarda eventos para las reconexiones, así que no basta para un chat durable. Los mensajes se persisten en PostgreSQL, Redis avisa en tiempo real y el cliente resincroniza el historial al reconectar o al detectar huecos. Si se pierde el último mensaje no hay hueco visible hasta que llegue otro, así que también hace falta una sincronización periódica.

Outbox garantiza que se intente publicar cada mensaje guardado, no que llegue: Pub/Sub no recupera los que se pierdan.

| Tecnología | Persistencia | Reprocesamiento |
| --- | --- | --- |
| Redis Pub/Sub | No | No |
| Redis Streams | Sí, con configuración | Sí |
| RabbitMQ | Configurable | En colas, limitado tras ACK; con Streams, sí |
| Kafka | Sí | Sí, durante retención |

Para un proyecto personal, PostgreSQL, WebSockets y Redis Pub/Sub antes que Kafka.
