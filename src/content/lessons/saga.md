---
title: Saga y transacciones distribuidas
part: lecciones
order: 12
summary: El pedido existe y el stock está reservado, pero el pago falla y no hay un rollback que lo deshaga todo.
exercise:
  statement: Order Service crea pedido, Inventory Service reserva stock, Payment Service rechaza el cobro. Cada microservicio tiene su propia base de datos. No hay un rollback SQL global. ¿Cómo dejas el sistema en un estado coherente?
  options:
    - { id: A, text: Compartir base de datos., why: 'Pedido y stock cabrían en una transacción. El proveedor de pagos quedaría fuera, y los servicios, acoplados.' }
    - { id: B, text: 'Compensar: liberar stock y cancelar pedido.', verdict: solución }
    - { id: C, text: Reintentar cobro indefinidamente., why: 'Un cobro rechazado, por ejemplo por falta de saldo, puede rechazarse una y otra vez. Mientras se insiste, el stock queda retenido.' }
    - { id: D, text: Coordinador de pasos y compensaciones., verdict: 'una forma de coordinar B', main: true }
    - { id: E, text: Two-Phase Commit (2PC)., why: 'Los recursos quedan bloqueados hasta que el coordinador decide. Una API de pagos externa no suele participar.' }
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

B, y D es una forma de coordinarla; la coreografía es otra. 2PC coordina prepare y commit o rollback entre participantes compatibles. Puede bloquear recursos hasta que el coordinador decida, y una API de pagos externa no suele participar.

Una **Saga** encadena transacciones locales independientes. Si el pago se rechaza, ejecuta compensaciones. Cancelar un pedido no equivale a eliminarlo: se conservan el historial y la auditoría.

Un timeout no es un rechazo: el cobro puede haberse hecho. Primero se consulta su estado o se reintenta con la misma clave de idempotencia. Solo se compensa cuando consta que no se cobró; si se cobró y no se puede seguir, se reembolsa.

Mientras la saga avanza, otros procesos ven estados intermedios, como stock reservado de un pedido que acabará cancelado.

| Aspecto | 2PC | Saga |
| --- | --- | --- |
| Atomicidad | Global bajo el protocolo | No global |
| Recursos | Puede bloquear | Transacciones locales |
| Recuperación | Rollback coordinado | Compensaciones |
| Sistemas externos | Limitados | Más flexible |
| Complejidad | Técnica | Técnica y de negocio |

## Orquestación o coreografía

En la orquestación, un coordinador central gestiona estados y compensaciones. En la coreografía, los servicios reaccionan a eventos a través del broker. Para compras, la orquestación facilita la trazabilidad.

En GCP encajan Cloud Run, Cloud SQL, Workflows, Pub/Sub, Outbox y Logging/Trace. Las compensaciones deben ser idempotentes y recuperables.
