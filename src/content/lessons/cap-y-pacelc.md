---
title: CAP, PACELC y degradación controlada
part: lecciones
order: 8
summary: Queda una unidad, dos regiones creen tenerla y se corta la comunicación entre ellas.
exercise:
  statement: Madrid y Fráncfort reciben pedidos. Solo queda una unidad, ambos nodos creen tener stock y se corta la comunicación. Dos clientes intentan comprar. El negocio no admite vender dos veces la misma unidad. ¿Qué harías?
  options:
    - {
        id: A,
        text: Aceptar ambas compras y resolver después.,
        why: 'Sería razonable si el negocio aceptara sobreventa y compensara después. Aquí no la acepta.',
      }
    - {
        id: B,
        text: Una autoridad de escritura para el inventario; rechazar las compras incomunicadas.,
        verdict: solución,
        why: 'Una sola región decide sobre la última unidad, y la que queda incomunicada no puede venderla otra vez.',
      }
    - {
        id: C,
        text: Ambas regiones siguen aceptando compras independientemente.,
        why: 'Sin comunicación entre ellas, las dos regiones pueden vender la última unidad.',
      }
    - {
        id: D,
        text: Consistencia para inventario; disponibilidad para catálogo y valoraciones.,
        verdict: solución,
        why: 'El catálogo y las valoraciones toleran datos algo antiguos, así que siguen funcionando durante el corte.',
      }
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

B y D juntas. Como el negocio no admite vender dos veces la misma unidad, una sola región tiene autoridad sobre el inventario y la que queda incomunicada rechaza las compras. El catálogo y las valoraciones toleran datos algo antiguos, así que siguen funcionando en las dos regiones durante el corte. Mantener lo que se pueda mientras una parte está restringida se llama **Graceful Degradation**.

## CAP

El teorema habla de tres propiedades:

- **C**, consistencia, en el sentido de linealizabilidad: el sistema se comporta como si hubiera una sola copia de los datos.
- **A**, disponibilidad: cada petición a un nodo operativo obtiene una respuesta válida.
- **P**, tolerancia a particiones: el sistema sigue funcionando aunque se corte la comunicación entre nodos.

Se suele resumir como «elige dos de tres», pero lo que dice es más concreto: mientras dura una partición de red, no se pueden garantizar C y A a la vez. En el ejercicio, Fráncfort tiene que elegir entre rechazar la compra y arriesgarse a vender una unidad que ya no existe.

La elección no tiene que ser la misma para todo el sistema:

| Dominio                           | Prioridad                                             |
| --------------------------------- | ----------------------------------------------------- |
| Inventario y operaciones críticas | Mantener las invariantes y la consistencia requerida. |
| Catálogo y valoraciones           | Pueden tolerar consistencia eventual.                 |
| Analítica                         | Asíncrona, con datos agregados.                       |

## PACELC

CAP solo describe lo que ocurre durante una partición. PACELC añade el resto del tiempo: si hay partición (P), se elige entre disponibilidad (A) y consistencia (C); si no la hay (E, de _else_), entre latencia (L) y consistencia (C).

La replicación es un ejemplo de lo segundo. La síncrona da más consistencia a cambio de escrituras más lentas, y la asíncrona, al revés. También aquí cada dominio puede necesitar garantías distintas.
