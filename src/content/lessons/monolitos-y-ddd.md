---
title: Monolitos, modularidad y DDD
part: arquitectura
order: 1
pages: '24'
summary: Qué se gana y qué se paga al separar módulos, despliegues y datos.
---

## Tres formas de organizar el sistema

| Característica | Monolito | Monolito modular | Microservicios |
| --- | --- | --- | --- |
| Despliegue | Único | Único | Independiente |
| Desarrollo inicial | Sencillo | Sencillo-medio | Complejo |
| Escalado por dominio | Limitado | Limitado | Sí |
| Depuración | Sencilla | Sencilla | Distribuida |
| Transacciones | Locales | Generalmente locales | Distribuidas |
| Coste operativo | Bajo | Bajo | Mayor |

Para la mayoría de proyectos personales, conviene empezar por un monolito modular y extraer servicios cuando haya necesidades reales de escala o de autonomía de equipos.

## Domain-Driven Design

DDD diseña alrededor de las reglas de negocio y de contextos delimitados.

```text
src/
  customers/
  appointments/
  services/
  billing/
  notifications/
  shared/
```

- **Bounded Context**: límite de significado de un modelo.
- **Entity**: tiene identidad propia.
- **Value Object**: queda definido por sus valores, como un importe.
- **Aggregate**: conjunto que protege invariantes.
- **Domain Event**: suceso relevante, por ejemplo `AppointmentConfirmed`.

Los microservicios pueden surgir de estos límites sin que haya que separarlos desde el principio.
