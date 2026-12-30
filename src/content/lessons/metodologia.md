---
title: Metodología y ejemplos
part: referencia
order: 2
summary: Diez pasos para diseñar un sistema y cuatro arquitecturas donde se ven aplicados los patrones.
textFirst: true
technologies: [postgresql, redis, pubsub, cloud-run, cloud-storage, vue, react]
---

## La secuencia de un diseño

1. **Requisitos funcionales**: qué hace el sistema.
2. **Requisitos no funcionales**: latencia, seguridad, disponibilidad, consistencia y coste.
3. **Capacity planning**: usuarios, RPS, volumen de datos y ancho de banda.
4. **Modelo de datos**: entidades, relaciones, invariantes y patrones de acceso.
5. **APIs**: contratos y comunicación.
6. **Arquitectura de alto nivel**: clientes, servicios y datos.
7. **Diseño detallado**: caché, transacciones, concurrencia y eventos.
8. **Fallos**: puntos únicos de fallo, dependencias y recuperación.
9. **Seguridad y observabilidad**: protección, métricas y trazas.
10. **Coste y evolución**: si es viable y cómo podría escalar.

## Edición colaborativa: CRDT y OT

Cuando varias personas editan el mismo documento a la vez, sus cambios tienen que acabar dando el mismo resultado para todas. Los CRDT son estructuras de datos que convergen al combinar operaciones o estados según unas reglas. OT, en cambio, transforma las operaciones concurrentes para que se puedan aplicar unas sobre otras.

Además de la concurrencia, un editor tiene que resolver la recuperación de operaciones, la persistencia y los permisos. Yjs y Automerge son buenos puntos de partida para experimentar.

## Cuatro arquitecturas de ejemplo

Los diagramas siguientes son arquitecturas de referencia. No describen la infraestructura interna de ninguna empresa.
