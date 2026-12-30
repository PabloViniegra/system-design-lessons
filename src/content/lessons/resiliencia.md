---
title: Resiliencia y tolerancia a fallos
part: lecciones
order: 6
pages: 9-10
summary: El proveedor de correo deja de responder y los reintentos inmediatos empeoran la avería.
exercise:
  statement: El proveedor de correo deja de responder. Llegan 100 correos/s, cada petición tarda 30 segundos en fallar y hay tres reintentos inmediatos, cuatro intentos en total. Aparece un Retry Storm.
  options:
    - { id: A, text: Más reintentos. }
    - { id: B, text: Exponential Backoff con Jitter., verdict: fundamental, chosen: true, main: true }
    - { id: C, text: Circuit Breaker., verdict: combinar con B }
    - { id: D, text: Reducir timeout., verdict: combinar con B }
    - { id: E, text: Más workers. }
    - { id: F, text: Dead Letter Queue., verdict: combinar con B }
  answer: B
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

B es fundamental y se combina con C, D y F.

**Backoff** separa los reintentos: 1, 2, 4, 8 y 16 segundos. **Jitter** aleatoriza esos intervalos para que miles de workers no coincidan.

```python {5}
import random

def retry_delay(attempt, base=1, maximum=60):
    delay = min(maximum, base * 2 ** attempt)
    return random.uniform(0, delay)
```

Cuando sea posible, conviene programar la reentrega en la cola en lugar de tener un worker esperando.

## Qué limita cada mecanismo

- El **timeout** limita la espera según la latencia habitual.
- La **DLQ** guarda los mensajes que agotan los reintentos, para investigarlos y reprocesarlos.
- **Bulkhead** aísla recursos.
- **Rate Limiting** limita las peticiones.

Todos buscan que un fallo no se propague al resto de la plataforma.
