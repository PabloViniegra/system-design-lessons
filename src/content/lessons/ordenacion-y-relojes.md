---
title: Ordenación, relojes y causalidad
part: lecciones
order: 19
summary: Un reloj adelantado 200 ms coloca la respuesta de un chat antes que la pregunta.
exercise:
  statement: Dos backends reciben mensajes de un chat grupal. A pregunta “¿Vamos al cine?” a las 12:00:00.100 reales; su reloj está adelantado 200 ms y marca .300. B responde “¡Claro que sí!” a las 12:00:00.200 y su reloj está sincronizado. Ordenar por timestamp coloca la respuesta antes de la pregunta. ¿Cómo garantizas el orden?
  options:
    - { id: A, text: Ordenar solo por timestamp local., why: 'Es lo que ya falla: cada backend marca la hora de su propio reloj.' }
    - { id: B, text: Sincronizar mediante NTP., why: 'Reduce el desfase sin eliminarlo. Dos mensajes muy seguidos pueden salir en orden inverso.' }
    - { id: C, text: Número de secuencia creciente por conversación., verdict: solución }
    - { id: D, text: Kafka particionado por conversation_id., verdict: válida si ya se usa Kafka, why: 'La partición fija el orden de cada conversación. Si se añaden particiones, una conversación puede pasar a otra, y sus mensajes nuevos procesarse antes que los pendientes.' }
    - { id: E, text: Única autoridad de orden por conversación., verdict: solución }
    - { id: F, text: Retraso artificial., why: 'Esperar antes de ordenar no corrige las marcas: la pregunta sigue en .300 y la respuesta en .200. Además, todos los mensajes llegan más tarde.' }
concepts:
  - numero-de-secuencia
  - autoridad-de-orden
  - orden-por-particion
  - ntp
  - lamport-clocks
  - vector-clocks
  - hybrid-logical-clocks
technologies: [postgresql, kafka]
---

## La solución

C y E. Una autoridad coordina la asignación de números dentro de cada conversación. PostgreSQL puede incrementar un contador por conversación de forma atómica, en la misma transacción que guarda el mensaje.

Kafka particionado por `conversation_id` da orden en cada partición. También es una autoridad de orden, válida si ya se usa Kafka; añadir particiones puede cambiar de sitio las conversaciones. Ni Kafka ni la secuencia reconstruyen el instante físico exacto o garantizan por sí solos la causalidad.

## Relojes y secuencias

| Mecanismo | Propósito |
| --- | --- |
| NTP | Sincronización aproximada de relojes físicos. |
| Sequence Numbers | Orden dentro de un flujo. |
| Lamport Clocks | Precedencia lógica; no detectan por sí solos toda la concurrencia. |
| Vector Clocks | Relaciones causales y eventos concurrentes. |
| Hybrid Logical Clocks | Combinan información física y lógica. |

Para un chat convencional, una secuencia por conversación. Los relojes vectoriales, solo si hay una necesidad real.
