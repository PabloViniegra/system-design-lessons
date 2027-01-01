---
title: Saga y transacciones distribuidas
part: lecciones
order: 12
summary: El pedido existe y el stock está reservado, pero el pago falla y no hay un rollback que lo deshaga todo.
exercise:
  statement: 'En una compra, Order Service crea el pedido, Inventory Service reserva el stock y Payment Service rechaza el cobro. Cada microservicio tiene su propia base de datos, así que no hay un rollback SQL global. ¿Cómo dejas el sistema en un estado coherente?'
  options:
    - {
        id: A,
        text: Compartir la base de datos.,
        why: 'Pedido y stock cabrían en una transacción. El proveedor de pagos quedaría fuera, y los servicios, acoplados.',
      }
    - {
        id: B,
        text: 'Compensar: liberar el stock y cancelar el pedido.',
        verdict: solución,
        why: 'No hay un rollback que abarque las tres bases de datos, así que lo hecho se deshace con operaciones nuevas.',
      }
    - {
        id: C,
        text: Reintentar el cobro indefinidamente.,
        why: 'Un cobro rechazado, por ejemplo por falta de saldo, puede rechazarse una y otra vez. Mientras se insiste, el stock queda retenido.',
      }
    - {
        id: D,
        text: Coordinador de pasos y compensaciones.,
        verdict: 'una forma de coordinar B',
        main: true,
        why: 'Lleva el estado de la saga y lanza las compensaciones. La otra forma es la coreografía.',
      }
    - {
        id: E,
        text: Two-Phase Commit (2PC).,
        why: 'Los recursos quedan bloqueados hasta que el coordinador decide. Una API de pagos externa no suele participar.',
      }
concepts:
  - saga
  - transaccion-local
  - compensacion
  - two-phase-commit
  - orquestacion
  - coreografia
technologies: [pubsub, cloud-run]
---

## La solución

La opción B: como no hay un rollback que abarque las tres bases de datos, el sistema deshace lo hecho con operaciones nuevas, que liberan el stock y cancelan el pedido. La D es una forma de coordinar esos pasos; la otra es la coreografía.

Este patrón se llama **Saga**. Cada servicio confirma su propia transacción local y, si un paso posterior falla, se ejecutan compensaciones para los anteriores. Compensar no es borrar: el pedido queda cancelado, y se conservan su historial y su auditoría.

Mientras la saga avanza, otros procesos ven estados intermedios, como stock reservado para un pedido que acabará cancelado.

## Un timeout no es un rechazo

Si la llamada de pago agota el tiempo de espera, el cobro puede haberse hecho. Antes de compensar hay que consultar su estado, o reintentar con la misma clave de idempotencia. Solo se compensa cuando consta que no se cobró. Si se cobró y el pedido no puede seguir, se reembolsa.

## Por qué no 2PC

Two-Phase Commit coordina a los participantes en dos pasos: primero todos se preparan y después todos confirman o deshacen. Mientras el coordinador no decide, puede dejar recursos bloqueados. Además, todos los participantes tienen que ser compatibles con el protocolo, y una API de pagos externa no suele serlo.

| Aspecto           | 2PC                      | Saga                  |
| ----------------- | ------------------------ | --------------------- |
| Atomicidad        | Global bajo el protocolo | No global             |
| Recursos          | Puede bloquear           | Transacciones locales |
| Recuperación      | Rollback coordinado      | Compensaciones        |
| Sistemas externos | Limitados                | Más flexible          |
| Complejidad       | Técnica                  | Técnica y de negocio  |

## Orquestación o coreografía

En la orquestación, un coordinador central lleva el estado de la saga y lanza las compensaciones. En la coreografía no hay coordinador: cada servicio reacciona a los eventos que le llegan por el broker. Para una compra, la orquestación facilita seguir en qué paso está cada pedido.

En los dos casos, las compensaciones deben ser idempotentes y poder retomarse tras un fallo. En GCP, los servicios pueden ir en Cloud Run con Cloud SQL, coordinarse con Workflows o comunicarse por Pub/Sub con Outbox, y seguirse con Logging y Trace.
