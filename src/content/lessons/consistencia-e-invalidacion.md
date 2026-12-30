---
title: Consistencia e invalidación
part: lecciones
order: 2
pages: 5-6
summary: El precio cambia en PostgreSQL y los clientes siguen viendo el antiguo, que está en Redis.
exercise:
  statement: Un producto cuesta 100 € y está cacheado en Redis durante cinco minutos. Un administrador cambia el precio a 150 € en PostgreSQL, pero los clientes siguen viendo 100 €. ¿Qué harías?
  options:
    - { id: A, text: Reducir el TTL a 10 segundos. }
    - { id: B, text: Eliminar la entrada al actualizar el producto., verdict: suele ser preferible, main: true }
    - { id: C, text: Actualizar PostgreSQL y Redis en la misma operación lógica del backend., verdict: 'válida, sin atomicidad', chosen: true }
    - { id: D, text: Eliminar la caché. }
    - { id: E, text: Utilizar eventos para invalidar. }
  answer: C
keyLesson: No todos los datos de una aplicación necesitan las mismas garantías de consistencia.
concepts:
  - dual-write
  - write-through
  - cache-aside
  - invalidacion
  - consistencia-fuerte
  - consistencia-eventual
technologies: [postgresql, redis]
---

## La solución

C es válida como escritura coordinada, relacionada con write-through, pero no garantiza atomicidad entre los dos sistemas. Si PostgreSQL confirma y Redis falla, siguen existiendo dos precios. Es el **Dual Write Problem**.

```python
def update_price(product_id, price):
    db.update_price(product_id, price)
    redis.set(f"product:{product_id}:price", price)
```

Con Cache-Aside suele ser preferible B: confirmar primero en SQL, eliminar la clave y dejar que la siguiente lectura la reconstruya.

```python {3}
def update_price(product_id, price):
    db.update_price(product_id, price)
    redis.delete(f"product:{product_id}:price")
```

La clave que se invalida debe ser la misma que se consulta. Los ejemplos usan una clave propia para el precio.

La invalidación también puede fallar o competir con una lectura concurrente. Si hacen falta más garantías, están los reintentos, Transactional Outbox, los eventos y el versionado.

## Fuerte o eventual

| Garantía | Ejemplo | Implicación |
| --- | --- | --- |
| Consistencia fuerte | Saldo usado para autorizar una transferencia | Una lectura posterior a la escritura confirmada ve el nuevo valor, según el modelo definido. |
| Consistencia eventual | Likes y métricas informativas | Se permiten temporalmente datos divergentes. |
