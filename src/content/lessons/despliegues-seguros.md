---
title: Despliegues seguros y Blast Radius
part: lecciones
order: 14
pages: 17-18
summary: Una versión nueva falla en el 20 % de las solicitudes. El reparto del tráfico decide a cuántos afecta.
exercise:
  statement: Vue 3 y Spring Boot en ocho instancias. Nueva versión falla en el 20 % de solicitudes. Sustituir las ocho simultáneamente expone a todos.
  options:
    - { id: A, text: Rolling Deployment. }
    - { id: B, text: Blue-Green. }
    - { id: C, text: 'Canary: porcentaje inicial pequeño.', verdict: solución, chosen: true }
    - { id: D, text: Feature Flags. }
    - { id: E, text: Desplegar de madrugada. }
    - { id: F, text: Rollback automático por métricas., verdict: solución, chosen: true }
  answer: CyF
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
