---
title: Despliegues seguros y Blast Radius
part: lecciones
order: 14
summary: Una versión nueva falla en el 20 % de las solicitudes. El reparto del tráfico decide a cuántos afecta.
exercise:
  statement: Vue 3 y Spring Boot en ocho instancias. Nueva versión falla en el 20 % de solicitudes. Sustituir las ocho simultáneamente expone a todos. ¿Cómo limitas el impacto?
  options:
    - { id: A, text: Rolling Deployment., why: 'Cambia las instancias poco a poco. Si nadie mira las métricas, el fallo llega a todas.' }
    - { id: B, text: Blue-Green., why: 'Volver atrás es rápido. Hasta entonces, el 20 % de fallos afecta a todo el tráfico.' }
    - { id: C, text: 'Canary: porcentaje inicial pequeño.', verdict: solución }
    - { id: D, text: Feature Flags., why: 'Controla quién ve una función nueva. Un fallo fuera del flag llega a todos, así que complementa a C.' }
    - { id: E, text: Desplegar de madrugada., why: 'Hay menos usuarios afectados y también menos gente despierta para darse cuenta.' }
    - { id: F, text: Rollback automático por métricas., verdict: solución }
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

C y F. El **Blast Radius** es el alcance del impacto. Un canary con el 5 % del tráfico y un 20 % de fallos en v2 deja la tasa global en el 1 %, si v1 no falla.

El tráfico sube de 5 a 25, 50 y 100 % mientras las métricas sean aceptables, y vuelve a v1 si se degradan. Se comparan errores, P95, saturación y métricas de negocio por versión, con una muestra representativa.

| Estrategia | Idea |
| --- | --- |
| Recreate | Sustituye todo; puede causar downtime. |
| Rolling | Sustitución progresiva de instancias. |
| Blue-Green | Dos entornos; conmutar tráfico. |
| Canary | Tráfico progresivo a la versión nueva. |

Cloud Run y App Engine tienen mecanismos para distribuir tráfico. Kubernetes permite combinar herramientas de rollout.

## Deploy y release

Deploy es instalar una versión; release, activar una funcionalidad. Los Feature Flags permiten activarla por usuario, organización o región, y desactivarla sin otro despliegue.

```ts {1}
if (featureFlags.newCheckout) {
  return newCheckout();
}
return legacyCheckout();
```
