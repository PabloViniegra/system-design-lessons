---
title: Saga y transacciones distribuidas
part: lecciones
order: 12
pages: 15-16
summary: El pedido existe y el stock está reservado, pero el pago falla y no hay un rollback que lo deshaga todo.
exercise:
  statement: Order Service crea pedido, Inventory Service reserva stock, Payment Service falla. Cada microservicio tiene su propia base de datos. No hay un rollback SQL global.
  options:
    - { id: A, text: Compartir base de datos. }
    - { id: B, text: 'Compensar: liberar stock y cancelar pedido.', verdict: solución, chosen: true }
    - { id: C, text: Reintentar cobro indefinidamente. }
    - { id: D, text: Coordinador de pasos y compensaciones., verdict: solución }
    - { id: E, text: Two-Phase Commit (2PC)., chosen: true }
  answer: iria por la E o la B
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

En este caso, B y D. 2PC coordina prepare y commit o rollback entre participantes compatibles. Puede bloquear recursos hasta que el coordinador decida, y una API de pagos externa no suele participar.

Una **Saga** encadena transacciones locales independientes. Si el pago falla, ejecuta compensaciones. Cancelar un pedido no equivale a eliminarlo: se conservan el historial y la auditoría.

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
