---
title: Procesamiento asíncrono y Outbox
part: lecciones
order: 4
summary: El usuario espera a que salga un correo que no necesita para saber que su cita está reservada.
exercise:
  statement: Al reservar, guardar en SQL tarda 50 ms, enviar correo 800 ms, notificar al salón 300 ms y registrar analítica 150 ms. El total secuencial es 1.300 ms; si falla el correo, el usuario recibe error aunque su reserva exista. ¿Qué harías?
  options:
    - { id: A, text: Ejecutar las cuatro operaciones en paralelo., why: 'El usuario espera lo que tarde el correo, unos 800 ms, y si el correo falla sigue viendo un error.' }
    - { id: B, text: 'Guardar la reserva, publicar un evento y procesar las demás operaciones en segundo plano.', verdict: solución }
    - { id: C, text: Crear cuatro microservicios., why: 'Separar el código no quita la espera: si la petición llama a los servicios uno tras otro, tarda lo mismo o más. Tampoco evita el error si falla el correo.' }
    - { id: D, text: Aumentar recursos., why: 'Casi todo el tiempo se pasa esperando a otros sistemas. Una máquina más grande espera igual.' }
    - { id: E, text: Reintentar todas las operaciones ante cualquier fallo., why: 'La espera crece y se repiten operaciones que ya habían salido bien, como el correo.' }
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

B separa el camino crítico del trabajo secundario. El usuario necesita la confirmación de la reserva y puede recibir el correo después.

Si guardar cuesta 50 ms y publicar 20 ms, la respuesta puede bajar a unos 70 ms, una reducción hipotética del 94,6 %. El trabajo total sigue existiendo. Esa cifra publica dentro de la petición; con Outbox, más abajo, la publicación también sale del camino crítico.

En GCP serían Cloud Run, Cloud SQL, Pub/Sub y consumidores en Cloud Run. Una cola entrega cada mensaje a un consumidor de un grupo, con posibles reentregas. Pub/Sub lo distribuye a varias suscripciones independientes.

## Transactional Outbox

Si la reserva se confirma y la publicación falla, el evento se pierde. Es otra vez el Dual Write. Outbox lo resuelve guardando la reserva y el evento en la misma transacción SQL; un relay publica después los pendientes.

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

Si falla la transacción, no hay ni reserva ni evento. Si cae el broker, el evento sigue pendiente.

El relay puede publicar duplicados si cae después de publicar y antes de marcar. No se garantiza la entrega exactamente una vez, así que los consumidores deben ser idempotentes. El `event_id` no cambia en los reenvíos y permite reconocerlos.
