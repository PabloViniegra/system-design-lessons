---
title: Expand and Contract
part: lecciones
order: 15
summary: Hay que sustituir una columna mientras dos versiones de la aplicación usan la misma tabla.
exercise:
  statement: 'La tabla customers tiene las columnas id y full_name, esta última NOT NULL. La v2 sustituye full_name por first_name y last_name. Durante el canary conviven ambas versiones, y eliminar full_name rompería v1 y dificultaría el rollback. ¿Qué pasos sigues y en qué orden?'
  options:
    - {
        id: A,
        text: 'Parar los servicios, migrar y desplegar.',
        why: 'Vale si se acepta un corte. Volver a v1 después sigue siendo difícil.',
      }
    - {
        id: B,
        text: Añadir columnas sin eliminar la antigua.,
        verdict: paso 1,
        main: true,
        why: 'Las dos versiones siguen encontrando las columnas que usan.',
      }
    - {
        id: C,
        text: Backfill de datos históricos.,
        verdict: paso 3,
        main: true,
        why: 'Los datos anteriores al cambio también tienen que estar en las columnas nuevas. Se rellenan por lotes y se validan.',
      }
    - {
        id: D,
        text: Mantener ambos formatos sincronizados.,
        verdict: paso 2,
        main: true,
        why: 'Lo que se escribe durante la transición queda en las columnas antiguas y en las nuevas.',
      }
    - {
        id: E,
        text: Eliminar la columna antigua cuando nadie dependa de ella y se cierre la ventana de rollback.,
        verdict: último paso,
        main: true,
        why: 'Si se elimina antes, falla cualquier versión que todavía la lea o la escriba.',
      }
    - {
        id: F,
        text: Base de datos por cada versión.,
        why: 'Obliga a sincronizar dos bases en ambos sentidos, que es más difícil que convivir en una tabla.',
      }
concepts:
  - expand-and-contract
  - backend-de-transicion
  - backfill
  - ventana-de-rollback
  - cambio-compatible
technologies: [kafka, vue]
---

## La solución

El orden es B → D → C → E, con un paso intermedio que las opciones no nombran: dejar de usar `full_name` antes de eliminarla. Primero se amplía el esquema, después se migra y solo al final se retira lo antiguo, de modo que las versiones en marcha siempre encuentren las columnas que usan.

1. **Expandir.** Se añaden las columnas nuevas.
2. **Sincronizar.** Todas las rutas de escritura relevantes escriben en ambos formatos.
3. **Rellenar.** Se hace el backfill de los datos históricos por lotes y se valida.
4. **Cambiar las lecturas.** Se lee de las columnas nuevas, cuando también las escrituras de v1 las mantengan al día.
5. **Retirar v1.** Se cierra su ventana de rollback. Después se quita el `NOT NULL` y se deja de escribir `full_name`.
6. **Contraer.** Se elimina la columna cuando no la use ninguna versión en marcha ni ninguna a la que se pueda volver.

Sin los pasos 4 y 5, el `DROP` rompería también la versión de transición, que todavía lee y escribe `full_name`.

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

- **Los bloqueos.** Estos `ALTER TABLE` toman un bloqueo `ACCESS EXCLUSIVE`. Suele ser breve, pero si tiene que esperar a otra transacción frena a todas las que llegan detrás. `lock_timeout` limita esa espera.
- **Las escrituras de v1.** Si v1 modifica `full_name`, las columnas nuevas se quedan atrás. Hay que cubrir ese caso con una versión intermedia o con un trigger diseñado con cuidado.
- **La atomicidad.** Como las columnas están en la misma base de datos, ambos formatos sí se pueden escribir en una transacción.
- **El backfill.** Mientras se ejecuta, la aplicación sigue escribiendo, y no debe sobrescribir esos cambios.
- **Los nombres ambiguos.** No siempre está claro dónde acaba un nombre compuesto y empieza el apellido. Hay que validar el resultado antes de perder el original.

## Qué cambios son compatibles

Añadir una columna nullable o un campo opcional suele ser compatible, porque quien no lo conoce puede ignorarlo. Eliminar un campo, renombrarlo o cambiar su tipo o su significado puede romper a quien lo usa. La misma regla vale para REST, OpenAPI, Protobuf, eventos de Kafka, librerías de Vue y bases de datos.
