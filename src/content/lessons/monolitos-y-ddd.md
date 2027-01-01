---
title: Monolitos, modularidad y DDD
part: arquitectura
order: 1
summary: Qué se gana y qué se paga al separar módulos, despliegues y datos.
---

## Tres formas de organizar el sistema

| Característica       | Monolito | Monolito modular     | Microservicios |
| -------------------- | -------- | -------------------- | -------------- |
| Despliegue           | Único    | Único                | Independiente  |
| Desarrollo inicial   | Sencillo | Sencillo-medio       | Complejo       |
| Escalado por dominio | Limitado | Limitado             | Sí             |
| Depuración           | Sencilla | Sencilla             | Distribuida    |
| Transacciones        | Locales  | Generalmente locales | Distribuidas   |
| Coste operativo      | Bajo     | Bajo                 | Mayor          |

Para la mayoría de proyectos personales conviene empezar por un monolito modular. Mantiene un solo despliegue y, como los módulos ya tienen límites, se pueden extraer servicios más adelante, cuando haya necesidades reales de escala o de autonomía de equipos.

## Domain-Driven Design

DDD organiza el código alrededor de las reglas de negocio y de contextos delimitados. En una aplicación de reservas, las carpetas hablarían de clientes, citas o facturación:

```text
src/
  customers/
  appointments/
  services/
  billing/
  notifications/
  shared/
```

Estos son sus términos básicos:

- **Bounded Context**: el límite dentro del cual un modelo conserva su significado.
- **Entity**: un objeto con identidad propia.
- **Value Object**: un objeto definido solo por sus valores, como un importe.
- **Aggregate**: un conjunto de objetos que protege unas invariantes.
- **Domain Event**: un suceso relevante para el negocio, por ejemplo `AppointmentConfirmed`.

Los microservicios pueden surgir de estos límites, sin que haga falta separarlos desde el principio.
