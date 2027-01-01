---
title: Cuellos de botella y caché
part: lecciones
order: 1
summary: Una API tarda 200 ms y 150 son SQL, y se espera multiplicar por diez el tráfico.
exercise:
  statement: Una API FastAPI en Cloud Run con Cloud SQL tiene una instancia. Cada petición tarda 200 ms, de los que 150 ms son SQL. El 90 % son lecturas y esperamos multiplicar por diez el tráfico. ¿Qué harías primero y por qué?
  options:
    - {
        id: A,
        text: Migrar a microservicios.,
        why: 'Las consultas lentas siguen siendo lentas y ahora hay llamadas de red entre servicios.',
      }
    - {
        id: B,
        text: Añadir instancias.,
        why: 'Más instancias mandan más consultas a la misma base de datos, que es donde se va el tiempo.',
      }
    - {
        id: C,
        text: Analizar y optimizar las consultas SQL.,
        verdict: solución,
        why: 'SQL ocupa 150 de los 200 ms. Optimizar ahí baja la latencia sin añadir infraestructura.',
      }
    - {
        id: D,
        text: Introducir Redis como caché.,
        why: 'Puede venir después. Si se pone antes de medir, tapa las consultas lentas y obliga a invalidar.',
      }
    - {
        id: E,
        text: Aumentar recursos de la base de datos.,
        why: 'Da margen, a cambio de pagar más por ejecutar las mismas consultas ineficientes.',
      }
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

La opción C. SQL ocupa 150 de los 200 ms, así que lo primero es medir y optimizar las consultas. `pg_stat_statements` muestra cuáles consumen más tiempo, y `EXPLAIN ANALYZE` ejecuta una de ellas y enseña cómo la resuelve PostgreSQL. Con esa información se buscan índices ausentes, full scans, JOIN costosos, bloqueos, problemas N+1 y columnas o filas que se piden sin necesitarlas.

Si SQL baja de 150 a 30 ms, la petición pasa de 200 a 80 ms. Es un 60 % menos de latencia sin añadir infraestructura.

Eso todavía no demuestra que el sistema aguante diez veces más tráfico, así que hay que hacer una prueba de carga. Al escalar, cada instancia de Cloud Run abre sus propias conexiones, y entre todas pueden agotar las que admite la base de datos. Por eso se revisan a la vez la concurrencia por instancia, el tamaño del pool y el máximo de conexiones.

## Cache-Aside

Si después de optimizar sigue haciendo falta una caché, Cache-Aside es una forma de incorporarla. El backend pregunta primero a Redis y, si el dato está (cache hit), lo devuelve. Si no está (cache miss), lo lee de PostgreSQL, lo guarda en Redis con un tiempo de expiración, el TTL, y responde.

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

PostgreSQL sigue siendo la fuente de verdad y Redis guarda una copia que puede quedarse antigua. El TTL limita cuánto dura esa copia. Cuando el dato cambia antes de que expire, hay que invalidarla, es decir, borrarla o actualizarla.

Supongamos 1.000 RPS, con un 90 % de lecturas y un 80 % de aciertos. De las 900 lecturas por segundo, la caché resuelve 720. A SQL llegan las otras 180 y las 100 escrituras, 280 operaciones en total. Es una reducción del 72 %, sin contar el trabajo de invalidación.
