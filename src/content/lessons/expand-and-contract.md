---
title: Expand and Contract
part: lecciones
order: 15
pages: '18'
summary: Hay que sustituir una columna mientras dos versiones de la aplicación usan la misma tabla.
exercise:
  statement: 'Tabla customers (id, full_name NOT NULL). v2 sustituye full_name por first_name y last_name. Durante Canary conviven ambas versiones: eliminar full_name rompe v1 y dificulta rollback.'
  options:
    - { id: A, text: 'Parar servicios, migrar y desplegar.' }
    - { id: B, text: Añadir columnas sin eliminar la antigua., verdict: paso 1, main: true }
    - { id: C, text: Backfill de datos históricos., verdict: paso 3, main: true }
    - { id: D, text: Mantener ambos formatos sincronizados., verdict: paso 2, chosen: true, main: true }
    - { id: E, text: Eliminar columna antigua cuando nadie dependa de ella y se cierre ventana de rollback., verdict: paso 4, chosen: true, main: true }
    - { id: F, text: Base de datos por cada versión. }
  answer: D y luego E
concepts:
  - expand-and-contract
  - backend-de-transicion
  - backfill
  - ventana-de-rollback
  - cambio-compatible
technologies: [kafka, vue]
---

## La solución

B → D → C → E. Primero se expande, después se sincroniza desde todas las rutas de escritura relevantes, se migra por lotes, se valida y se retira lo antiguo.

```sql {2-3}
ALTER TABLE customers
ADD COLUMN first_name VARCHAR(100),
ADD COLUMN last_name VARCHAR(100);

-- Solo tras validar y retirar versiones antiguas:
ALTER TABLE customers DROP COLUMN full_name;
```

## Lo que se suele escapar

- Si v1 modifica `full_name`, hay que cubrir esa escritura con una versión intermedia o un trigger diseñado con cuidado.
- En una misma base de datos sí es posible una transacción atómica para las columnas.
- El backfill va en lotes y no debe sobrescribir escrituras concurrentes.
- Separar nombres compuestos y apellidos es ambiguo. Hay que validar antes de perder el original.

## Compatibilidad

Añadir una columna nullable o un campo opcional suele ser compatible. Eliminar campos, renombrarlos o cambiar su significado o tipo puede romper consumidores. Vale para REST, OpenAPI, Protobuf, eventos Kafka, librerías Vue y bases de datos.
