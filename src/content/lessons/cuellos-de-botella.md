---
title: Cuellos de botella y caché
part: lecciones
order: 1
summary: Una API tarda 200 ms y 150 son SQL, y se espera multiplicar por diez el tráfico.
exercise:
  statement: Una API FastAPI en Cloud Run con Cloud SQL tiene una instancia. Cada petición tarda 200 ms, de los que 150 ms son SQL. El 90 % son lecturas y esperamos multiplicar por diez el tráfico. ¿Qué harías primero y por qué?
  options:
    - { id: '1', text: Migrar a microservicios., why: 'Las consultas lentas siguen siendo lentas y ahora hay llamadas de red entre servicios.' }
    - { id: '2', text: Añadir instancias., why: 'Más instancias mandan más consultas a la misma base de datos, que es donde se va el tiempo.' }
    - { id: '3', text: Analizar y optimizar las consultas SQL., verdict: solución }
    - { id: '4', text: Introducir Redis como caché., why: 'Puede venir después. Si se pone antes de medir, tapa las consultas lentas y obliga a invalidar.' }
    - { id: '5', text: Aumentar recursos de la base de datos., why: 'Da margen, a cambio de pagar más por ejecutar las mismas consultas ineficientes.' }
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

La 3: primero se mide y se optimiza SQL. `EXPLAIN ANALYZE`, que ejecuta de verdad la consulta, y `pg_stat_statements` ayudan a encontrar índices ausentes, N+1, full scans, JOIN costosos, bloqueos y datos innecesarios.

Si SQL pasa de 150 a 30 ms, la petición baja de 200 a 80 ms. Es un 60 % menos de latencia sin añadir infraestructura.

Menos latencia no demuestra que se aguante diez veces el tráfico. Hay que probarlo con carga y revisar la concurrencia por instancia, el tamaño del pool y el máximo de conexiones de la base de datos: al escalar, cada instancia de Cloud Run abre las suyas.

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
