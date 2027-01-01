---
title: Procesamiento asíncrono y Outbox
part: lecciones
order: 4
summary: El usuario espera a que salga un correo que no necesita para saber que su cita está reservada.
exercise:
  statement: Al reservar, guardar en SQL tarda 50 ms, enviar correo 800 ms, notificar al salón 300 ms y registrar analítica 150 ms. El total secuencial es 1.300 ms; si falla el correo, el usuario recibe error aunque su reserva exista. ¿Qué harías?
  options:
    - {
        id: A,
        text: Ejecutar las cuatro operaciones en paralelo.,
        why: 'El usuario espera lo que tarde el correo, unos 800 ms, y si el correo falla sigue viendo un error.',
      }
    - {
        id: B,
        text: 'Guardar la reserva, publicar un evento y procesar las demás operaciones en segundo plano.',
        verdict: solución,
        why: 'Para confirmar la cita basta con guardarla. El resto se hace después, sin que el usuario espere ni reciba un error si falla.',
      }
    - {
        id: C,
        text: Crear cuatro microservicios.,
        why: 'Separar el código no quita la espera: si la petición llama a los servicios uno tras otro, tarda lo mismo o más. Tampoco evita el error si falla el correo.',
      }
    - {
        id: D,
        text: Aumentar recursos.,
        why: 'Casi todo el tiempo se pasa esperando a otros sistemas. Una máquina más grande espera igual.',
      }
    - {
        id: E,
        text: Reintentar todas las operaciones ante cualquier fallo.,
        why: 'La espera crece y se repiten operaciones que ya habían salido bien, como el correo.',
      }
concepts:
  - camino-critico
  - broker
  - cola
  - pub-sub
  - dual-write
  - transactional-outbox
  - relay
technologies: [postgresql, pubsub, cloud-run]
---

## La solución

La opción B. Para confirmar la cita basta con guardarla, y ese es el camino crítico. El correo, el aviso al salón y la analítica pueden hacerse después, en segundo plano, sin que el usuario espere ni reciba un error si fallan.

Si guardar cuesta 50 ms y publicar el evento 20 ms, la respuesta puede bajar de 1.300 a unos 70 ms, una reducción hipotética del 94,6 %. El trabajo total sigue siendo el mismo, pero el usuario ya no lo espera.

En GCP, el backend y los consumidores pueden ejecutarse en Cloud Run, con los datos en Cloud SQL y los eventos en Pub/Sub. Aquí encaja Pub/Sub porque entrega cada evento a varias suscripciones independientes: una para el correo, otra para el aviso y otra para la analítica. En una cola, en cambio, cada mensaje va a un solo consumidor del grupo, con posibles reentregas.

## Transactional Outbox

Si la reserva se confirma y la publicación falla, el evento se pierde y el correo no sale nunca. Es el Dual Write Problem: se escribe en dos sistemas sin atomicidad entre ellos.

Transactional Outbox lo resuelve guardando la reserva y el evento en la misma transacción SQL. Después, un proceso aparte, el relay, lee los eventos pendientes y los publica.

```python {4}
from uuid import uuid4

def create_appointment(data):
    with db.transaction():
        appointment = db.create_appointment(data)
        db.outbox.insert({
            "event_id": str(uuid4()),
            "event": "AppointmentCreated",
            "appointment_id": appointment.id,
            "status": "pending"
        })
    return appointment
```

Si falla la transacción, no quedan ni la reserva ni el evento. Si cae el broker, el evento sigue pendiente en la tabla y se publica más tarde. Como la petición ya no publica nada, tampoco espera los 20 ms que costaba hacerlo.

El relay puede caer justo después de publicar un evento y antes de marcarlo como publicado. Al reiniciarse lo publicará otra vez, así que no se garantiza la entrega exactamente una vez y los consumidores deben ser idempotentes. Para eso está el `event_id`, que no cambia en los reenvíos y permite reconocer los repetidos.
