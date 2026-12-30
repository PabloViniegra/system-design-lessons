---
title: Idempotencia y garantías de entrega
part: lecciones
order: 5
summary: El relay cae antes de marcar un evento como publicado, lo repite y el cliente recibe dos correos.
exercise:
  statement: El relay publica AppointmentCreated, pero cae antes de marcarlo como publicado. Al reiniciarse repite la publicación y el correo se envía dos veces. ¿Cómo evitas el correo duplicado?
  options:
    - { id: A, text: Eliminar reintentos., why: 'Evita duplicados y pierde correos: tras un fallo temporal, nadie vuelve a intentarlo.' }
    - { id: B, text: Marcar publicado antes de enviarlo., why: 'Si cae entre marcar y enviar, el evento no se publica nunca.' }
    - { id: C, text: Identificador único de evento y detección de procesados., verdict: solución }
    - { id: D, text: Deduplicación con Redis., why: 'Es una forma de aplicar C. Si la clave expira o Redis la pierde, el correo puede repetirse.' }
    - { id: E, text: Más workers., why: 'El duplicado aparece porque el relay repite la publicación. Más workers no lo detectan, y dos de ellos podrían procesar las dos copias a la vez.' }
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

Es el **Idempotent Consumer Pattern**. Una operación es idempotente si ejecutarla varias veces produce el mismo efecto que una sola: `balance += 50` no lo es; `balance = 150`, sí.

El `event_id` se mantiene estable en los reenvíos y cada consumidor registra lo que ya ha procesado.

```sql {5}
CREATE TABLE processed_events (
    event_id VARCHAR(100),
    consumer_name VARCHAR(100),
    processed_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (event_id, consumer_name)
);
```

Si tres consumidores reciben el mismo evento, cada uno tiene su propio registro.

## Comprobar, enviar y marcar no basta

Dos workers pueden competir, y un fallo después del envío provoca un duplicado. Si el efecto está en SQL, la deduplicación y la escritura van en la misma transacción. Si es externo, se usa una clave de idempotencia en el proveedor, cuando la ofrece. La clave incluye el tipo de correo, porque un mismo evento puede generar varios.

```python {4}
email_provider.send(
    recipient=event.email,
    template="confirmation",
    idempotency_key=f"{event.id}:confirmation"
)
```

## Garantías de entrega

| Entrega | Garantía |
| --- | --- |
| At-most-once | Sin duplicados de entrega; puede perderse. |
| At-least-once | Se reintenta bajo las condiciones del sistema; puede duplicarse. |
| Exactly-once | Garantía delimitada por el sistema; no implica que todo efecto externo ocurra una sola vez. |
