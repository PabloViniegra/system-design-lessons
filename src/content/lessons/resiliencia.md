---
title: Resiliencia y tolerancia a fallos
part: lecciones
order: 6
summary: El proveedor de correo deja de responder y los reintentos inmediatos empeoran la avería.
exercise:
  statement: El proveedor de correo deja de responder. Llegan 100 correos/s, cada petición tarda 30 segundos en fallar y hay tres reintentos inmediatos, cuatro intentos en total. Aparece un Retry Storm. ¿Qué harías?
  options:
    - { id: A, text: Más reintentos., why: 'Manda todavía más peticiones a un proveedor que ya no responde.' }
    - { id: B, text: Exponential Backoff con Jitter., verdict: fundamental, main: true }
    - { id: C, text: Circuit Breaker., verdict: combinar con B, why: 'Deja de llamar al proveedor mientras falla, y los workers quedan libres.' }
    - { id: D, text: Reducir timeout., verdict: combinar con B, why: 'Un intento fallido deja de ocupar un worker durante 30 segundos.' }
    - { id: E, text: Más workers., why: 'Los workers nuevos también acaban esperando, y el proveedor recibe más peticiones.' }
    - { id: F, text: Dead Letter Queue., verdict: combinar con B, why: 'Guarda aparte los mensajes que agotan los intentos, para revisarlos y reenviarlos.' }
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

B es fundamental y se combina con C, D y F. Con 100 correos/s, 30 segundos por intento y cuatro intentos, habría unas 12.000 peticiones en curso a la vez. El backoff separa los intentos, pero no acorta cada uno: eso lo hacen el timeout y el circuit breaker.

Solo se reintentan errores transitorios y operaciones idempotentes, con un límite y en una sola capa. Si reintentan varias, los intentos se multiplican.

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
- El **Circuit Breaker** deja de llamar a la dependencia que falla y, pasado un tiempo, prueba con unas pocas peticiones.
- La **DLQ** guarda los mensajes que agotan los reintentos, para investigarlos y reprocesarlos.
- **Bulkhead** aísla recursos.
- **Rate Limiting** limita las peticiones.

Todos buscan que un fallo no se propague al resto de la plataforma.
