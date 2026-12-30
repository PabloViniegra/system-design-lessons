---
title: Expand and Contract
part: lecciones
order: 15
summary: Hay que sustituir una columna mientras dos versiones de la aplicación usan la misma tabla.
exercise:
  statement: 'Tabla customers (id, full_name NOT NULL). v2 sustituye full_name por first_name y last_name. Durante Canary conviven ambas versiones: eliminar full_name rompe v1 y dificulta rollback. ¿Qué pasos sigues y en qué orden?'
  options:
    - { id: A, text: 'Parar servicios, migrar y desplegar.', why: 'Vale si se acepta un corte. Volver a v1 después sigue siendo difícil.' }
    - { id: B, text: Añadir columnas sin eliminar la antigua., verdict: paso 1, main: true }
    - { id: C, text: Backfill de datos históricos., verdict: paso 3, main: true }
    - { id: D, text: Mantener ambos formatos sincronizados., verdict: paso 2, main: true }
    - { id: E, text: Eliminar columna antigua cuando nadie dependa de ella y se cierre ventana de rollback., verdict: último paso, main: true }
    - { id: F, text: Base de datos por cada versión., why: 'Obliga a sincronizar dos bases en ambos sentidos, que es más difícil que convivir en una tabla.' }
concepts:
  - expand-and-contract
  - backend-de-transicion
  - backfill
  - ventana-de-rollback
  - cambio-compatible
technologies: [kafka, vue]
---

## La solución

B → D → C → E, con un paso intermedio que las opciones no nombran: dejar de usar `full_name` antes de eliminarla.

1. Expandir: añadir las columnas nuevas.
2. Escribir en ambos formatos desde todas las rutas de escritura relevantes.
3. Hacer el backfill por lotes y validar.
4. Leer de las columnas nuevas, cuando también las escrituras de v1 las mantengan al día.
5. Cerrar la ventana de rollback a v1 y retirarla. Después, quitar el `NOT NULL` y dejar de escribir `full_name`.
6. Eliminarla cuando no la use ninguna versión en marcha ni ninguna a la que se pueda volver.

Sin los pasos 4 y 5, el `DROP` rompe también la versión de transición.

```sql {4-5}
SET lock_timeout = '2s';

ALTER TABLE customers
ADD COLUMN first_name VARCHAR(100),
ADD COLUMN last_name VARCHAR(100);

-- Cuando ya nadie lea full_name y no haga falta volver a v1:
ALTER TABLE customers ALTER COLUMN full_name DROP NOT NULL;

-- Cuando no la use ninguna versión a la que se pueda volver:
ALTER TABLE customers DROP COLUMN full_name;
```

## Lo que se suele escapar

- Estos `ALTER TABLE` toman un bloqueo `ACCESS EXCLUSIVE`. Suelen ser breves, pero si esperan a otra transacción frenan a las que llegan detrás; `lock_timeout` limita esa espera.
- Si v1 modifica `full_name`, hay que cubrir esa escritura con una versión intermedia o un trigger diseñado con cuidado.
- En una misma base de datos sí es posible una transacción atómica para las columnas.
- El backfill va en lotes y no debe sobrescribir escrituras concurrentes.
- Separar nombres compuestos y apellidos es ambiguo. Hay que validar antes de perder el original.

## Compatibilidad

Añadir una columna nullable o un campo opcional suele ser compatible. Eliminar campos, renombrarlos o cambiar su significado o tipo puede romper consumidores. Vale para REST, OpenAPI, Protobuf, eventos Kafka, librerías Vue y bases de datos.
