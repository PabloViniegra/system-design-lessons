---
title: Cache Stampede y Singleflight
part: lecciones
order: 10
pages: '13'
summary: La clave de un producto popular expira y miles de peticiones van a SQL en el mismo instante.
exercise:
  statement: Un producto recibe 10.000 RPS, TTL 60 s. Al expirar la clave, miles de peticiones consultan SQL simultáneamente.
  options:
    - { id: A, text: Eliminar TTL. }
    - { id: B, text: Bloqueo por clave y una petición reconstruye caché., verdict: solución, chosen: true }
    - { id: C, text: Aleatorizar TTL de claves., verdict: combinar con B }
    - { id: D, text: Stale-While-Revalidate., verdict: combinar con B }
    - { id: E, text: Aumentar recursos SQL. }
    - { id: F, text: Refrescar preventivamente claves populares. }
  answer: Claramente la mejor solucion es la B, una peticion llama al servidor y refresca la cache del resto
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

```python {8}
def get_product(product_id):
    key = f"product:{product_id}"
    cached = redis.get(key)
    if cached is not None:
        return json.loads(cached)
    with redis.lock(f"lock:{key}", timeout=10,
                    blocking_timeout=3):
        cached = redis.get(key)  # Double-check
        if cached is not None:
            return json.loads(cached)
        product = db.get_product(product_id)
        redis.setex(key, 60, json.dumps(product))
        return product
```

La segunda comprobación es imprescindible: otro worker pudo reconstruir el dato mientras este esperaba el lock. También hay que gestionar la expiración del lock, el timeout y los errores de Redis.

## Qué aportan las demás

- **C**, TTL jitter, evita que distintas claves expiren juntas.
- **D** sirve datos stale mientras se refrescan. Se relaciona con las estrategias de frescura de TanStack Query.
- **F** renueva las claves antes de que expiren.
