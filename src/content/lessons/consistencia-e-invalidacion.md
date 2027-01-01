---
title: Consistencia e invalidación
part: lecciones
order: 2
summary: El precio cambia en PostgreSQL y los clientes siguen viendo el antiguo, que está en Redis.
exercise:
  statement: Un producto cuesta 100 € y está cacheado en Redis durante cinco minutos. Un administrador cambia el precio a 150 € en PostgreSQL, pero los clientes siguen viendo 100 €. ¿Qué harías?
  options:
    - {
        id: A,
        text: Reducir el TTL a 10 segundos.,
        why: 'El precio antiguo dura menos, aunque sigue apareciendo, y SQL recibe más consultas.',
      }
    - {
        id: B,
        text: Eliminar la entrada al actualizar el producto.,
        verdict: suele ser preferible,
        main: true,
        why: 'La siguiente lectura reconstruye la clave con el precio ya confirmado en PostgreSQL.',
      }
    - {
        id: C,
        text: Actualizar PostgreSQL y Redis en la misma operación lógica del backend.,
        verdict: 'válida, sin atomicidad',
        why: 'Si PostgreSQL confirma y Redis falla, quedan dos precios.',
      }
    - {
        id: D,
        text: Eliminar la caché.,
        why: 'Todos ven el precio nuevo y todas las lecturas vuelven a SQL.',
      }
    - {
        id: E,
        text: Utilizar eventos para invalidar.,
        why: 'Compensa cuando hay que avisar a varias cachés o servicios. Para una clave es mucha infraestructura.',
      }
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

Con Cache-Aside suele ser preferible la B: se confirma el precio nuevo en SQL, se borra la clave de Redis y la siguiente lectura la reconstruye con el valor actual.

```python {3}
def update_price(product_id, price):
    db.update_price(product_id, price)
    redis.delete(f"product:{product_id}:price")
```

La clave que se borra debe ser la misma que se consulta. Estos ejemplos usan una clave propia para el precio.

## Por qué no escribir en los dos sitios

La opción C, relacionada con write-through, actualiza PostgreSQL y después Redis. Es válida, pero no hay atomicidad entre los dos sistemas: si PostgreSQL confirma y Redis falla, quedan dos precios distintos. Es el **Dual Write Problem**.

```python
def update_price(product_id, price):
    db.update_price(product_id, price)
    redis.set(f"product:{product_id}:price", price, ex=300)
```

El `ex` es necesario porque, sin él, `SET` borra el TTL anterior y un precio obsoleto podría quedarse en la caché indefinidamente.

## Lo que puede fallar al invalidar

Borrar la clave también puede fallar, o coincidir con una lectura en curso. Por ejemplo:

1. Un lector no encuentra la clave y lee 100 € en SQL.
2. El administrador confirma 150 € y borra la clave.
3. El lector guarda en Redis los 100 € que había leído.

El precio antiguo vuelve a la caché y se queda allí hasta que expire el TTL. Si el negocio necesita más garantías, se puede recurrir a reintentos, Transactional Outbox, eventos o versionado.

## Fuerte o eventual

Cuánto importa ese desfase depende del dato. Un contador de likes puede ir atrasado un rato; el saldo con el que se autoriza una transferencia, no.

| Garantía              | Ejemplo                                      | Implicación                                                                                  |
| --------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Consistencia fuerte   | Saldo usado para autorizar una transferencia | Una lectura posterior a la escritura confirmada ve el nuevo valor, según el modelo definido. |
| Consistencia eventual | Likes y métricas informativas                | Se permiten temporalmente datos divergentes.                                                 |
