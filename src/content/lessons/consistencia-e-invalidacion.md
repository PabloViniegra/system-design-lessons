---
title: Consistencia e invalidación
part: lecciones
order: 2
summary: El precio cambia en PostgreSQL y los clientes siguen viendo el antiguo, que está en Redis.
exercise:
  statement: Un producto cuesta 100 € y está cacheado en Redis durante cinco minutos. Un administrador cambia el precio a 150 € en PostgreSQL, pero los clientes siguen viendo 100 €. ¿Qué harías?
  options:
    - { id: A, text: Reducir el TTL a 10 segundos., why: 'El precio antiguo dura menos, aunque sigue apareciendo, y SQL recibe más consultas.' }
    - { id: B, text: Eliminar la entrada al actualizar el producto., verdict: suele ser preferible, main: true }
    - { id: C, text: Actualizar PostgreSQL y Redis en la misma operación lógica del backend., verdict: 'válida, sin atomicidad', why: 'Si PostgreSQL confirma y Redis falla, quedan dos precios.' }
    - { id: D, text: Eliminar la caché., why: 'Todos ven el precio nuevo y todas las lecturas vuelven a SQL.' }
    - { id: E, text: Utilizar eventos para invalidar., why: 'Compensa cuando hay que avisar a varias cachés o servicios. Para una clave es mucha infraestructura.' }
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

Con Cache-Aside suele ser preferible B. C es válida como escritura coordinada, relacionada con write-through, pero no garantiza atomicidad entre los dos sistemas. Si PostgreSQL confirma y Redis falla, siguen existiendo dos precios. Es el **Dual Write Problem**.

```python
def update_price(product_id, price):
    db.update_price(product_id, price)
    redis.set(f"product:{product_id}:price", price, ex=300)
```

Sin `ex`, `SET` borra el TTL anterior y un precio obsoleto podría quedarse indefinidamente.

B consiste en confirmar primero en SQL, eliminar la clave y dejar que la siguiente lectura la reconstruya.

```python {3}
def update_price(product_id, price):
    db.update_price(product_id, price)
    redis.delete(f"product:{product_id}:price")
```

La clave que se invalida debe ser la misma que se consulta. Los ejemplos usan una clave propia para el precio.

La invalidación también puede fallar o competir con una lectura concurrente: un lector lee 100 € en SQL, el administrador confirma 150 € y borra la clave, y el lector guarda después los 100 €. El TTL limita cuánto dura ese error. Si hacen falta más garantías, están los reintentos, Transactional Outbox, los eventos y el versionado.

## Fuerte o eventual

| Garantía | Ejemplo | Implicación |
| --- | --- | --- |
| Consistencia fuerte | Saldo usado para autorizar una transferencia | Una lectura posterior a la escritura confirmada ve el nuevo valor, según el modelo definido. |
| Consistencia eventual | Likes y métricas informativas | Se permiten temporalmente datos divergentes. |
