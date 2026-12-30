---
title: CAP, PACELC y degradación controlada
part: lecciones
order: 8
pages: '11'
summary: Queda una unidad, dos regiones creen tenerla y se corta la comunicación entre ellas.
exercise:
  statement: Madrid y Fráncfort reciben pedidos. Solo queda una unidad, ambos nodos creen tener stock y se corta la comunicación. Dos clientes intentan comprar.
  options:
    - { id: A, text: Aceptar ambas compras y resolver después. }
    - { id: B, text: Una autoridad de escritura para el inventario; rechazar las compras incomunicadas., verdict: solución, chosen: true }
    - { id: C, text: Ambas regiones siguen aceptando compras independientemente. }
    - { id: D, text: Consistencia para inventario; disponibilidad para catálogo y valoraciones., verdict: solución, chosen: true }
  answer: Seria B o D
concepts:
  - particion-de-red
  - cap
  - consistencia-cap
  - disponibilidad-cap
  - pacelc
  - consistencia-eventual
  - graceful-degradation
---

## La solución

B y D juntas. El negocio no puede vender dos veces una única unidad. Las operaciones que toleran datos algo antiguos, como el catálogo, siguen en marcha aunque comprar esté restringido durante un tiempo. Eso es **Graceful Degradation**.

## CAP

- **C**, consistencia en el sentido del teorema: linealizabilidad.
- **A**, disponibilidad: cada petición a un nodo operativo obtiene una respuesta válida.
- **P**, tolerancia a particiones.

Ante una partición de red no se garantizan C y A a la vez. El teorema no consiste en escoger siempre dos letras.

| Dominio | Prioridad |
| --- | --- |
| Inventario y operaciones críticas | Mantener las invariantes y la consistencia requerida. |
| Catálogo y valoraciones | Pueden tolerar consistencia eventual. |
| Analítica | Asíncrona, con datos agregados. |

## PACELC

Si hay partición (P), se equilibran disponibilidad (A) y consistencia (C). Si no la hay (E, de *else*), se equilibran latencia (L) y consistencia (C). Elegir entre replicación síncrona y asíncrona es un ejemplo de lo segundo. Cada dominio puede necesitar garantías distintas.
