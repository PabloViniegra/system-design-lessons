---
title: Cache Stampede y Singleflight
part: lecciones
order: 10
summary: La clave de un producto popular expira y miles de peticiones van a SQL en el mismo instante.
exercise:
  statement: Un producto recibe 10.000 RPS, TTL 60 s. Al expirar la clave, miles de peticiones consultan SQL simultáneamente. ¿Qué harías?
  options:
    - { id: A, text: Eliminar TTL., why: 'Sin expiración no hay pico. A cambio, si falla una invalidación, el dato queda obsoleto hasta que otra escritura lo corrija o Redis lo expulse.' }
    - { id: B, text: Bloqueo por clave y una petición reconstruye caché., verdict: solución }
    - { id: C, text: Aleatorizar TTL de claves., verdict: combinar con B, why: 'Reparte la expiración de claves distintas. Aquí el problema es una sola clave.' }
    - { id: D, text: Stale-While-Revalidate., verdict: combinar con B, why: 'Mientras quede una copia antigua, se sirve esa y nadie espera. Aun así, solo una petición debe refrescarla.' }
    - { id: E, text: Aumentar recursos SQL., why: 'La base de datos aguanta un pico mayor y sigue repitiendo la misma consulta miles de veces.' }
    - { id: F, text: Refrescar preventivamente claves populares., verdict: combinar con B, why: 'Aquí puede evitar el pico, porque ya se sabe que el producto es popular. B cubre los refrescos que fallan y las claves que se vuelven populares de repente.' }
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

B evita el Cache Stampede, o Thundering Herd, mediante Request Coalescing, Singleflight o Cache Locking. Si el negocio tolera datos temporalmente antiguos, se combinan B, C y D.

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

La segunda comprobación es imprescindible: otro worker pudo reconstruir el dato entre la primera lectura y el lock. Si todos esperasen el lock, lo obtendrían de uno en uno solo para releer la caché, y con 10.000 RPS muchos agotarían la espera. Si se tolera un dato antiguo, es mejor servirlo que esperar.

Quien no obtiene el lock espera aquí alrededor de un segundo. Si la consulta suele tardar más, hay que ampliar esa espera o servir un dato antiguo. El lock también debe durar más que la consulta: si caduca antes, otra petición puede repetirla. Faltaría gestionar los errores de Redis.

Singleflight dentro de un proceso deja una consulta por instancia; el lock distribuido, una para todas.

## Qué aportan las demás

- **C**, TTL jitter, evita que distintas claves expiren juntas.
- **D** sirve datos stale mientras se refrescan. Se relaciona con las estrategias de frescura de TanStack Query.
- **F** renueva las claves antes de que expiren.
