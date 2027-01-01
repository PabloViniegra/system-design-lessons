---
title: Alta disponibilidad y Disaster Recovery
part: arquitectura
order: 8
summary: Cuántos datos se pueden perder, cuánto se puede tardar en volver y por qué una réplica no es un backup.
---

## Dos objetivos

- **RPO**: cuántos datos se acepta perder como máximo, expresado en tiempo.
- **RTO**: en cuánto tiempo debe estar restaurado el servicio.

Una arquitectura multizona protege de determinados fallos locales, y una multirregión puede proteger frente a la pérdida de una región completa. Ninguna de las dos sustituye a un plan de recuperación.

## Active-Active o Active-Passive

En Active-Active, los dos entornos atienden tráfico. En Active-Passive, uno espera a que el otro falle.

| Active-Active                | Active-Passive                   |
| ---------------------------- | -------------------------------- |
| Ambos reciben tráfico        | Uno atiende el tráfico principal |
| Mejor utilización conjunta   | Secundario en espera             |
| Mayor coordinación           | Recuperación más sencilla        |
| Menor interrupción potencial | Necesita failover                |

## Replicación y backup

Una réplica no es un backup. Si alguien borra una tabla por accidente, el borrado puede propagarse también a las réplicas, y para recuperar los datos hace falta una copia anterior. Tanto las restauraciones como el failover se prueban periódicamente, para no descubrir que fallan el día del incidente.
