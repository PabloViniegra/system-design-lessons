---
title: Despliegues seguros y Blast Radius
part: lecciones
order: 14
summary: Una versión nueva falla en el 20 % de las solicitudes. El reparto del tráfico decide a cuántos afecta.
exercise:
  statement: 'Una aplicación con Vue 3 y Spring Boot se ejecuta en ocho instancias. La versión nueva falla en el 20 % de las solicitudes y, si se sustituyen las ocho a la vez, todos los usuarios quedan expuestos. ¿Cómo limitas el impacto?'
  options:
    - {
        id: A,
        text: Rolling Deployment.,
        why: 'Cambia las instancias poco a poco. Si nadie mira las métricas, el fallo llega a todas.',
      }
    - {
        id: B,
        text: Blue-Green.,
        why: 'Volver atrás es rápido. Hasta entonces, el 20 % de fallos afecta a todo el tráfico.',
      }
    - {
        id: C,
        text: 'Canary: porcentaje inicial pequeño.',
        verdict: solución,
        why: 'Solo una parte pequeña del tráfico llega a la versión nueva, así que el fallo afecta a pocas solicitudes.',
      }
    - {
        id: D,
        text: Feature Flags.,
        why: 'Controla quién ve una función nueva. Un fallo fuera del flag llega a todos, así que complementa a C.',
      }
    - {
        id: E,
        text: Desplegar de madrugada.,
        why: 'Hay menos usuarios afectados y también menos gente despierta para darse cuenta.',
      }
    - {
        id: F,
        text: Rollback automático por métricas.,
        verdict: solución,
        why: 'Si las métricas se degradan, el tráfico vuelve a la versión anterior.',
      }
concepts:
  - blast-radius
  - canary
  - rolling
  - blue-green
  - rollback
  - deploy
  - release
  - feature-flag
technologies: [kubernetes, cloud-run, vue, spring-boot]
---

## La solución

C y F. Un canary envía a la versión nueva solo una parte pequeña del tráfico. Si v2 recibe el 5 % y falla en el 20 % de sus peticiones, falla el 1 % del total, siempre que v1 no falle. Ese alcance del impacto se llama **Blast Radius**.

Mientras las métricas sean aceptables, el tráfico sube del 5 al 25, al 50 y al 100 %. Si se degradan, el rollback automático lo devuelve a v1. Para decidirlo se comparan los errores, el P95, la saturación y las métricas de negocio de cada versión, con una muestra representativa.

## Estrategias de despliegue

| Estrategia | Idea                                   |
| ---------- | -------------------------------------- |
| Recreate   | Sustituye todo; puede causar downtime. |
| Rolling    | Sustitución progresiva de instancias.  |
| Blue-Green | Dos entornos; conmutar tráfico.        |
| Canary     | Tráfico progresivo a la versión nueva. |

Cloud Run y App Engine incluyen mecanismos para distribuir el tráfico entre versiones. En Kubernetes se pueden combinar herramientas de rollout.

## Deploy y release

Hacer deploy es instalar una versión; hacer release es activar una funcionalidad. Los Feature Flags permiten separar los dos momentos: el código se instala apagado y se activa después por usuario, organización o región. Si algo va mal, se desactiva sin otro despliegue.

```ts {1}
if (featureFlags.newCheckout) {
  return newCheckout();
}
return legacyCheckout();
```
