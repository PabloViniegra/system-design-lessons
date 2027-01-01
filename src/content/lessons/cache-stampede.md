---
title: Cache Stampede y Singleflight
part: lecciones
order: 10
summary: La clave de un producto popular expira y miles de peticiones van a SQL en el mismo instante.
exercise:
  statement: 'Un producto recibe 10.000 RPS y está cacheado con un TTL de 60 segundos. Cuando la clave expira, miles de peticiones consultan SQL a la vez. ¿Qué harías?'
  options:
    - {
        id: A,
        text: Eliminar el TTL.,
        why: 'Sin expiración no hay pico. A cambio, si falla una invalidación, el dato queda obsoleto hasta que otra escritura lo corrija o Redis lo expulse.',
      }
    - {
        id: B,
        text: Bloquear por clave para que una sola petición reconstruya la caché.,
        verdict: solución,
        why: 'Una sola petición consulta SQL y las demás esperan ese resultado.',
      }
    - {
        id: C,
        text: Aleatorizar el TTL de las claves.,
        verdict: combinar con B,
        why: 'Reparte la expiración de claves distintas. Aquí el problema es una sola clave.',
      }
    - {
        id: D,
        text: Stale-While-Revalidate.,
        verdict: combinar con B,
        why: 'Mientras quede una copia antigua, se sirve esa y nadie espera. Aun así, solo una petición debe refrescarla.',
      }
    - {
        id: E,
        text: Aumentar los recursos de SQL.,
        why: 'La base de datos aguanta un pico mayor y sigue repitiendo la misma consulta miles de veces.',
      }
    - {
        id: F,
        text: Refrescar las claves populares antes de que expiren.,
        verdict: combinar con B,
        why: 'Aquí puede evitar el pico, porque ya se sabe que el producto es popular. B cubre los refrescos que fallan y las claves que se vuelven populares de repente.',
      }
concepts:
  - cache-stampede
  - ttl
  - singleflight
  - double-check
  - ttl-jitter
  - stale-while-revalidate
technologies: [redis]
---

## La solución

La opción B. Cuando la clave expira, una sola petición consulta SQL y reconstruye la caché; las demás esperan ese resultado. El problema se conoce como Cache Stampede o Thundering Herd, y esta forma de evitarlo, como Singleflight, Request Coalescing o Cache Locking. Si el negocio tolera datos temporalmente antiguos, B se combina con C y D.

```python {12}
import time
from redis.exceptions import LockNotOwnedError

def get_product(product_id):
    key = f"product:{product_id}"
    for _ in range(20):
        cached = redis.get(key)
        if cached is not None:
            return json.loads(cached)
        lock = redis.lock(f"lock:{key}", timeout=10)
        # Sin bloqueo: quien no lo obtiene vuelve a mirar la caché.
        if lock.acquire(blocking=False):
            try:
                cached = redis.get(key)  # Double-check
                if cached is not None:
                    return json.loads(cached)
                product = db.get_product(product_id)
                redis.setex(key, 60, json.dumps(product))
                return product
            finally:
                try:
                    lock.release()
                except LockNotOwnedError:
                    pass  # Caducó, pero el dato ya se ha leído.
        time.sleep(0.05)
    raise TimeoutError(key)
```

Quien obtiene el lock vuelve a mirar la caché antes de ir a SQL. Esa segunda comprobación es imprescindible, porque otro worker pudo reconstruir el dato entre la primera lectura y el lock.

Quien no lo obtiene tampoco se queda en la cola del lock: espera un momento y vuelve a mirar la caché. Si todos hicieran cola, irían obteniendo el lock de uno en uno solo para releer un dato que ya está, y con 10.000 RPS muchos agotarían la espera.

## Los tiempos del lock

En este código, quien no obtiene el lock espera alrededor de un segundo antes de fallar. Si la consulta suele tardar más, hay que ampliar ese margen. Si se tolera un dato antiguo, es mejor servirlo que hacer esperar.

El lock, por su parte, debe durar más que la consulta. Si caduca antes, otra petición puede repetirla. Al ejemplo le faltaría también gestionar los errores de Redis.

El lock distribuido deja una sola consulta para todas las instancias. Si Singleflight se aplica solo dentro de cada proceso, habrá una consulta por instancia.

## Qué aportan las demás

- **C**, el TTL jitter, evita que muchas claves distintas expiren juntas.
- **D** sirve el dato anterior mientras se refresca. TanStack Query aplica una estrategia de frescura parecida en el frontend.
- **F** renueva las claves populares antes de que expiren.
