# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Desarrolladores** que quieren aprender, repasar o consultar diseño de sistemas. Pueden llegar a cualquier lección desde un enlace, sin haber leído las demás.

## Product Purpose

Sitio estático que explica de forma visual lecciones de diseño de sistemas para desarrolladores. Cada concepto debe entenderse viéndolo (diagramas, flujos, comparativas, simulaciones), no leyendo unos apuntes trasladados a una web.

Funciona si un desarrollador entiende el flujo, el fallo o el trade-off de una lección sin recurrir a otra fuente, y lo recupera rápido al volver. *(Criterio inferido, pendiente de confirmar.)*

## Positioning

Parte de ejercicios prácticos: enunciado, opciones, solución comentada y, en algunos, lección clave. Cada ejercicio explica por qué se elige una opción y qué limita a las demás.

El contenido es impersonal: no menciona al autor ni publica respuestas personales a los ejercicios.

## Operating Context

- Fuente de verdad: `src/content/lessons/`. Los apuntes originales no forman parte del repositorio.
- El contenido se divide en fundamentos, 19 lecciones, arquitectura y referencia (patrones, metodología, equivalencias cloud y principios).
- Los ejemplos se apoyan en un stack concreto: Vue, Python, Java, PostgreSQL, Docker y Google Cloud.
- Orden de estudio orientativo:
  - Muy alta: consistencia y sistemas distribuidos, eventos, bases de datos, observabilidad/resiliencia y DDD.
  - Alta: redes, cloud/IaC, seguridad y Kubernetes.
  - Media: consenso, CRDT y relojes lógicos.

## Capabilities and Constraints

- Estado actual: portada con índice y una ruta por entrada (`/[id]/`): fundamentos, 19 lecciones, arquitectura y referencia. `/tecnologias/` lista en qué lecciones aparece cada tecnología y `/glosario/`, todos los conceptos con su definición y sus lecciones. La portada filtra por palabras y enlaza la última lección visitada; las páginas ya abiertas llevan una marca. Cada ejercicio va precedido de una escena que muestra el problema, siempre visible; al pedir la solución, la escena también muestra qué pasa con una opción equivocada y cómo queda resuelto. Algunos diagramas tienen controles para cambiar el caso o una cantidad, y la metodología sigue una reserva de principio a fin. Cada entrada tiene su propia imagen para compartir. Las soluciones están ocultas hasta que se piden, y se puede elegir verlas siempre. En cada entrada, «explícamelo para dummies» abre una explicación con una escena cotidiana y una pregunta para comprobar si se ha entendido. Una línea en el margen indica por dónde va la lectura y lleva a cada sección.
- Salida estática con Astro, Tailwind CSS y TypeScript, sin framework de UI.
- Interfaz en español. Se mantienen en inglés los términos técnicos habituales en ese idioma (Cache-Aside, Outbox, Singleflight).
- El contenido se puede condensar, pero no se inventan cifras, ejemplos ni conclusiones. Se conservan los matices ("suele", "si procede").

Decisiones abiertas:

- Si hace falta seguimiento del progreso. Hoy solo se guardan, en el navegador, la última lección y las páginas visitadas.

## Brand Commitments

- Nombre: System Design Lessons.
- No hay logotipo. La identidad visual está en `DESIGN.md`. `public/favicon.svg` dibuja el cuello de botella de la portada.

## Evidence on Hand

- Las lecciones contienen enunciados, soluciones, código, tablas y bibliografía.
- Las cifras de rendimiento son escenarios ilustrativos, no mediciones ni benchmarks.
- No hay testimonios, métricas de uso ni casos de clientes. No deben inventarse.

## Product Principles

1. **Ver antes que leer.** Cada visualización explica un flujo, un fallo o un trade-off concreto de la lección.
2. **Rigor antes que simplificación.** Ante la duda entre simplificar y conservar un matiz, se conserva el matiz.
3. **Aprender y repasar.** Cada lección se entiende por sí sola la primera vez y se consulta rápido las siguientes.
4. **Mismo significado en todo el sitio.** Los elementos y estados que se repiten se representan igual en todas las lecciones.
5. **La menor complejidad necesaria.** El sitio sigue el principio con el que cierran las lecciones.

## Accessibility & Inclusion

- La información no depende solo del color. Cada diagrama tiene nombre accesible y una explicación equivalente en texto.
- Los conceptos se entienden sin animación y se respeta `prefers-reduced-motion`.
- Los controles funcionan con teclado y tienen foco visible.
- Los diagramas se leen en móvil sin scroll horizontal de la página.
- No se ha fijado un nivel WCAG.
