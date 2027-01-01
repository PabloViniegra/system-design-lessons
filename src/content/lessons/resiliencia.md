---
title: Resiliencia y tolerancia a fallos
part: lecciones
order: 6
summary: El proveedor de correo deja de responder y los reintentos inmediatos empeoran la avería.
exercise:
  statement: 'El proveedor de correo deja de responder. Llegan 100 correos por segundo, cada petición tarda 30 segundos en fallar y se reintenta tres veces de inmediato, así que hay cuatro intentos por correo. Los reintentos se acumulan en un Retry Storm. ¿Qué harías?'
  options:
    - {
        id: A,
        text: Más reintentos.,
        why: 'Manda todavía más peticiones a un proveedor que ya no responde.',
      }
    - {
        id: B,
        text: Exponential Backoff con Jitter.,
        verdict: fundamental,
        main: true,
        why: 'Cada reintento espera más que el anterior, y el jitter evita que todos los workers vuelvan a la vez. No acorta los intentos, así que no basta por sí sola.',
      }
    - {
        id: C,
        text: Circuit Breaker.,
        verdict: combinar con B,
        why: 'Deja de llamar al proveedor mientras falla, y los workers quedan libres.',
      }
    - {
        id: D,
        text: Reducir el timeout.,
        verdict: combinar con B,
        why: 'Un intento fallido deja de ocupar un worker durante 30 segundos.',
      }
    - {
        id: E,
        text: Más workers.,
        why: 'Los workers nuevos también acaban esperando, y el proveedor recibe más peticiones.',
      }
    - {
        id: F,
        text: Dead Letter Queue.,
        verdict: combinar con B,
        why: 'Guarda aparte los mensajes que agotan los intentos, para revisarlos y reenviarlos.',
      }
concepts:
  - retry-storm
  - exponential-backoff
  - jitter
  - circuit-breaker
  - timeout
  - dead-letter-queue
  - bulkhead
  - rate-limiting
---

## La solución

La B es fundamental, pero no basta por sí sola. Con 100 correos por segundo, cuatro intentos por correo y 30 segundos por intento, habría unas 12.000 peticiones en curso a la vez. El backoff separa los intentos sin acortar ninguno. Para eso hacen falta un timeout más corto (D) y un circuit breaker (C), y los mensajes que agoten los intentos necesitan una Dead Letter Queue (F).

Solo se reintentan los errores transitorios y las operaciones idempotentes, siempre con un límite. Además, conviene reintentar en una sola capa, porque si lo hacen varias los intentos se multiplican.

## Backoff con jitter

Con **Exponential Backoff**, cada reintento espera más que el anterior: 1, 2, 4, 8 y 16 segundos. Pero si miles de workers fallan a la vez, también volverán a la vez en cada uno de esos instantes. El **jitter** aleatoriza la espera para que no coincidan.

```python {5}
import random

def retry_delay(attempt, base=1, maximum=60):
    delay = min(maximum, base * 2 ** attempt)
    return random.uniform(0, delay)
```

Cuando sea posible, es mejor programar la reentrega en la cola que tener un worker ocupado mientras espera.

## Qué limita cada mecanismo

Todos buscan que un fallo no se propague al resto de la plataforma, y cada uno actúa en un punto distinto:

- El **timeout** corta las esperas demasiado largas. Se fija a partir de la latencia habitual.
- El **Circuit Breaker** deja de llamar a la dependencia que falla y, pasado un tiempo, prueba con unas pocas peticiones para ver si se ha recuperado.
- La **DLQ** guarda los mensajes que agotan los reintentos, para investigarlos y reprocesarlos.
- El **Bulkhead** aísla recursos, de modo que una dependencia lenta no agote los que necesitan las demás.
- El **Rate Limiting** limita las peticiones que se admiten.
