---
title: Cuellos de botella y caché
part: lecciones
order: 1
pages: 4-5
summary: Una API tarda 200 ms y 150 son SQL, y se espera multiplicar por diez el tráfico.
exercise:
  statement: Una API FastAPI en Cloud Run con Cloud SQL tiene una instancia. Cada petición tarda 200 ms, de los que 150 ms son SQL. El 90 % son lecturas y esperamos multiplicar por diez el tráfico. ¿Qué harías primero y por qué?
  options:
    - { id: '1', text: Migrar a microservicios. }
    - { id: '2', text: Añadir instancias. }
    - { id: '3', text: Analizar y optimizar las consultas SQL., verdict: solución, chosen: true }
    - { id: '4', text: Introducir Redis como caché. }
    - { id: '5', text: Aumentar recursos de la base de datos. }
  answer: Yo iria por la solucion 3, ya que el cuello de botella se encuentra en las consultas SQL. Sino iria por la 4 y la introducción de cache
keyLesson: Medir → optimizar consultas → volver a medir → cachear si procede → escalar cuando esté justificado.
concepts:
  - cuello-de-botella
  - cache-aside
  - cache-hit
  - cache-miss
  - ttl
  - invalidacion
  - fuente-de-verdad
technologies: [postgresql, redis, cloud-run, fastapi]
---

## La solución

Correcto: primero se mide y se optimiza SQL. `EXPLAIN ANALYZE` y `pg_stat_statements` ayudan a encontrar índices ausentes, N+1, full scans, JOIN costosos, bloqueos y datos innecesarios.

Si SQL pasa de 150 a 30 ms, la petición baja de 200 a 80 ms. Es un 60 % menos de latencia sin añadir infraestructura.

## Cache-Aside

El backend pregunta primero a Redis. Si hay cache hit, devuelve el valor. Si hay cache miss, consulta PostgreSQL, guarda el resultado con un TTL y responde. PostgreSQL sigue siendo la fuente de verdad.

```python {7}
def get_product(product_id):
    key = f"product:{product_id}"
    cached = redis.get(key)
    if cached:
        return json.loads(cached)
    product = db.get_product(product_id)
    redis.setex(key, 300, json.dumps(product))
    return product
```

El TTL es el tiempo de expiración. Invalidar es retirar o actualizar los datos obsoletos.

Con 1.000 RPS, un 90 % de lecturas y un 80 % de aciertos, 720 lecturas por segundo se resuelven en caché y 280 operaciones llegan a SQL. Es una reducción del 72 %, sin contar el trabajo de invalidación.
