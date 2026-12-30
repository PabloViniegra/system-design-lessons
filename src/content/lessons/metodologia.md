---
title: Metodología y ejemplos
part: referencia
order: 2
pages: 30-31
summary: Diez pasos para diseñar un sistema y cuatro arquitecturas donde se ven aplicados los patrones.
textFirst: true
technologies: [postgresql, redis, pubsub, cloud-run, cloud-storage, vue, react]
---

## La secuencia de un diseño

1. **Requisitos funcionales**: qué hace.
2. **No funcionales**: latencia, seguridad, disponibilidad, consistencia y coste.
3. **Capacity Planning**: usuarios, RPS, volumen y ancho de banda.
4. **Modelo de datos**: entidades, relaciones, invariantes y acceso.
5. **APIs**: contratos y comunicación.
6. **Arquitectura de alto nivel**: clientes, servicios y datos.
7. **Diseño detallado**: caché, transacciones, concurrencia y eventos.
8. **Fallos**: puntos únicos de fallo, dependencias y recuperación.
9. **Seguridad y observabilidad**: protección, métricas y trazas.
10. **Coste y evolución**: validar viabilidad y escala.

## Edición colaborativa: CRDT y OT

Los CRDT son estructuras que convergen al combinar operaciones o estados según unas reglas. OT transforma las operaciones concurrentes. Además del control de concurrencia, hay que resolver la recuperación de operaciones, la persistencia y los permisos. Yjs y Automerge sirven para experimentar.

Los cuatro ejemplos son arquitecturas de referencia, no la infraestructura interna de ninguna empresa.
