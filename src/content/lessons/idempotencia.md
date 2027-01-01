---
title: Idempotencia y garantías de entrega
part: lecciones
order: 5
summary: El relay cae antes de marcar un evento como publicado, lo repite y el cliente recibe dos correos.
exercise:
  statement: 'El relay publica AppointmentCreated, pero cae antes de marcarlo como publicado. Al reiniciarse lo publica otra vez y el correo se envía dos veces. ¿Cómo evitas el correo duplicado?'
  options:
    - {
        id: A,
        text: Eliminar reintentos.,
        why: 'Evita duplicados y pierde correos: tras un fallo temporal, nadie vuelve a intentarlo.',
      }
    - {
        id: B,
        text: Marcar publicado antes de enviarlo.,
        why: 'Si cae entre marcar y enviar, el evento no se publica nunca.',
      }
    - {
        id: C,
        text: Identificador único de evento y detección de procesados.,
        verdict: solución,
        why: 'El identificador no cambia en los reenvíos, así que el consumidor reconoce el evento repetido y lo descarta.',
      }
    - {
        id: D,
        text: Deduplicación con Redis.,
        why: 'Es una forma de aplicar C. Si la clave expira o Redis la pierde, el correo puede repetirse.',
      }
    - {
        id: E,
        text: Más workers.,
        why: 'El duplicado aparece porque el relay repite la publicación. Más workers no lo detectan, y dos de ellos podrían procesar las dos copias a la vez.',
      }
keyLesson: 'En sistemas distribuidos: at-least-once + consumidores idempotentes suele ser una opción práctica.'
concepts:
  - idempotencia
  - idempotent-consumer
  - event-id
  - clave-de-idempotencia
  - at-most-once
  - at-least-once
  - exactly-once
technologies: [redis]
---

## La solución

La opción C, conocida como **Idempotent Consumer Pattern**. El evento lleva un `event_id` que no cambia en los reenvíos, y cada consumidor registra los que ya ha procesado. Si le llega uno repetido, lo descarta.

```sql {5}
CREATE TABLE processed_events (
    event_id VARCHAR(100),
    consumer_name VARCHAR(100),
    processed_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (event_id, consumer_name)
);
```

La clave primaria combina el evento y el consumidor porque varios consumidores pueden recibir el mismo evento, y cada uno necesita su propio registro.

Así el consumidor se vuelve idempotente: procesar un evento varias veces produce el mismo efecto que procesarlo una sola. Algunas operaciones ya lo son sin hacer nada más. `balance = 150` deja el mismo saldo aunque se repita; `balance += 50`, no.

## Comprobar, enviar y marcar no basta

Si el consumidor comprueba el registro, envía el correo y después lo marca, todavía puede duplicarlo. Dos workers pueden hacer la comprobación a la vez, o uno puede caer después de enviar y antes de marcar.

Cuando el efecto está en SQL, se evita guardando el registro y la escritura en la misma transacción. Un correo queda fuera de esa transacción, así que la deduplicación tiene que hacerla el proveedor, si admite una clave de idempotencia.

```python {4}
email_provider.send(
    recipient=event.email,
    template="confirmation",
    idempotency_key=f"{event.id}:confirmation"
)
```

La clave incluye el tipo de correo porque un mismo evento puede generar varios.

## Garantías de entrega

| Entrega       | Garantía                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------- |
| At-most-once  | Sin duplicados de entrega; puede perderse.                                                  |
| At-least-once | Se reintenta bajo las condiciones del sistema; puede duplicarse.                            |
| Exactly-once  | Garantía delimitada por el sistema; no implica que todo efecto externo ocurra una sola vez. |
