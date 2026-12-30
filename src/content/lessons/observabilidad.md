---
title: Observabilidad y SRE
part: lecciones
order: 13
pages: 16-17
summary: El P95 pasa de 200 a 2.500 ms con la CPU y la memoria normales. Hay que encontrar dónde se espera.
exercise:
  statement: Ocho microservicios, Redis, PostgreSQL y dos proveedores externos. P95 pasa de 200 a 2.500 ms mientras CPU y memoria normales.
  options:
    - { id: A, text: Aumentar recursos. }
    - { id: B, text: Logs individuales. }
    - { id: C, text: Distributed Tracing., verdict: solución, chosen: true }
    - { id: D, text: Reiniciar servicios. }
    - { id: E, text: 'Métricas de dependencias, conexiones, bloqueos y tiempos de espera.', verdict: solución }
    - { id: F, text: Más instancias. }
  answer: C
concepts:
  - logs
  - metricas
  - traza
  - span
  - golden-signals
  - sli
  - slo
  - sla
  - error-budget
technologies: [postgresql, redis, opentelemetry, grafana]
---

## La solución

C y E. Los logs dicen qué ocurrió; las métricas, cuánto; las trazas, por dónde pasó una petición y cuánto duró cada operación.

La CPU es normal porque el servicio está esperando a la red.

Una traza tiene un Trace ID común, un Span ID por operación y un Parent Span que marca la jerarquía. W3C Trace Context propaga `traceparent` por HTTP. OpenTelemetry instrumenta las aplicaciones y su Collector exporta a Grafana/Tempo, Cloud Operations, Jaeger u otros.

## Señales de SRE

- **Four Golden Signals**: Latency, Traffic, Errors, Saturation.
- **RED**: Rate, Errors, Duration.
- **USE**: Utilization, Saturation, Errors.

| Concepto | Ejemplo |
| --- | --- |
| SLI | Disponibilidad medida: 99,95 % |
| SLO | Objetivo interno: 99,9 % |
| SLA | Compromiso contractual: 99,5 % |

## Error Budget

Con un objetivo temporal del 99,9 %, el presupuesto es de 43,2 minutos cada 30 días. Si se consumen 20, quedan 23,2. Sirve para equilibrar funcionalidades nuevas y fiabilidad. Además hay que monitorizar pools, colas, red y dependencias.
