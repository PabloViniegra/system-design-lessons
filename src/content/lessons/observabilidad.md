---
title: Observabilidad y SRE
part: lecciones
order: 13
summary: El P95 pasa de 200 a 2.500 ms con la CPU y la memoria normales. Hay que encontrar dónde se espera.
exercise:
  statement: 'Un sistema tiene ocho microservicios, Redis, PostgreSQL y dos proveedores externos. El P95 pasa de 200 a 2.500 ms, pero la CPU y la memoria están normales. ¿Cómo localizas la causa?'
  options:
    - {
        id: A,
        text: Aumentar recursos.,
        why: 'CPU y memoria están normales, así que ampliarlas no ataca la causa. El tiempo puede irse en conexiones agotadas, bloqueos o llamadas externas.',
      }
    - {
        id: B,
        text: Logs individuales.,
        why: 'Cada servicio cuenta su parte. Sin un identificador común cuesta seguir una petición de uno a otro.',
      }
    - {
        id: C,
        text: Distributed Tracing.,
        verdict: solución,
        why: 'La traza muestra en qué operación se va el tiempo.',
      }
    - {
        id: D,
        text: Reiniciar servicios.,
        why: 'Puede aliviar el síntoma un rato y borra pistas sobre la causa.',
      }
    - {
        id: E,
        text: 'Métricas de dependencias, conexiones, bloqueos y tiempos de espera.',
        verdict: solución,
        why: 'Ayudan a explicar por qué se espera ahí, aunque la CPU esté normal.',
      }
    - {
        id: F,
        text: Más instancias.,
        why: 'Si el tiempo se va en una dependencia, más instancias le mandan más carga.',
      }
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

C y E. La traza muestra en qué operación se va el tiempo, y las métricas de dependencias, conexiones, bloqueos y esperas ayudan a explicar por qué. La CPU no da pistas porque puede estar normal mientras el servicio espera a la red, a un bloqueo o a una conexión libre.

Cada señal responde a una pregunta. Los logs dicen qué ocurrió, las métricas cuánto, y las trazas por dónde pasó una petición y cuánto duró cada operación.

## Cómo se construye una traza

Todas las operaciones de una petición comparten un Trace ID. Cada operación es un span con su propio Span ID, y apunta a la que la llamó, su Parent Span. Con eso se reconstruye la jerarquía completa.

Para que el identificador pase de un servicio a otro, W3C Trace Context lo propaga por HTTP en la cabecera `traceparent`. OpenTelemetry instrumenta las aplicaciones, y su Collector exporta los datos a Grafana/Tempo, Google Cloud Observability, Jaeger u otros.

## Qué vigilar

Hay tres listas habituales para decidir qué medir:

- **Four Golden Signals**: latencia, tráfico, errores y saturación.
- **RED**: Rate, Errors, Duration (peticiones, errores y duración). Se usa sobre todo en servicios.
- **USE**: Utilization, Saturation, Errors (utilización, saturación y errores). Se usa sobre todo en recursos.

Además hay que monitorizar los pools, las colas, la red y las dependencias. En un caso como el del ejercicio, la CPU y la memoria no avisan de nada.

## SLI, SLO y SLA

| Concepto | Ejemplo                        |
| -------- | ------------------------------ |
| SLI      | Disponibilidad medida: 99,95 % |
| SLO      | Objetivo interno: 99,9 %       |
| SLA      | Compromiso contractual: 99,5 % |

El SLO deja un margen de fallo, el **Error Budget**. Con un objetivo del 99,9 % del tiempo, son 43,2 minutos cada 30 días; si ya se han consumido 20, quedan 23,2. Ese margen ayuda a decidir cuándo publicar funcionalidades nuevas y cuándo dedicar el esfuerzo a la fiabilidad.
