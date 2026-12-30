---
title: Alta disponibilidad y Disaster Recovery
part: arquitectura
order: 8
pages: '28'
summary: Cuántos datos se pueden perder, cuánto se puede tardar en volver y por qué una réplica no es un backup.
---

## Dos objetivos

- **RPO**: máxima pérdida de datos aceptada, expresada en tiempo.
- **RTO**: tiempo objetivo para restaurar el servicio.

Una arquitectura multizona protege de determinados fallos locales. Multirregión puede proteger frente a la pérdida de una región completa. La disponibilidad no sustituye a la recuperación.

## Active-Active o Active-Passive

| Active-Active | Active-Passive |
| --- | --- |
| Ambos reciben tráfico | Uno atiende el tráfico principal |
| Mejor utilización conjunta | Secundario en espera |
| Mayor coordinación | Recuperación más sencilla |
| Menor interrupción potencial | Necesita failover |

## Replicación y backup

Una eliminación accidental puede propagarse a las réplicas; por eso hace falta también un backup. Las restauraciones y el failover se prueban periódicamente.
