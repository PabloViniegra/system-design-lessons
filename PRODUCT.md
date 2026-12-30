# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Principal: Pablo**, desarrollador fullstack y autor de los apuntes. Vuelve a lecciones que ya ha estudiado para repasarlas y consultarlas.
- **Secundario:** cualquier otra persona que lea el sitio. No condiciona las decisiones.

## Product Purpose

Sitio estático que explica de forma visual las lecciones de diseño de sistemas de Pablo. Cada concepto debe entenderse viéndolo (diagramas, flujos, comparativas, simulaciones), no leyendo el texto del PDF trasladado a una web.

Funciona si, al volver a una lección, Pablo recupera el flujo, el fallo o el trade-off sin tener que abrir el PDF. *(Criterio inferido, pendiente de confirmar.)*

## Positioning

Parte de los ejercicios que Pablo resolvió: enunciado, opciones, su respuesta, solución comentada y lección clave. No es un temario genérico: conserva su razonamiento, también cuando la solución lo matiza o lo corrige.

## Operating Context

- Fuente de verdad: `docs/lessons/System_Design_Lecciones.pdf` (33 páginas, en español).
- El PDF se divide en fundamentos, 19 lecciones, arquitectura y referencia (patrones, metodología, equivalencias cloud y principios).
- Los ejemplos se apoyan en el stack habitual de Pablo: Vue, Python, Java, PostgreSQL, Docker y Google Cloud.
- Prioridades de estudio según el PDF (p. 33):
  - Muy alta: consistencia y sistemas distribuidos, eventos, bases de datos, observabilidad/resiliencia y DDD.
  - Alta: redes, cloud/IaC, seguridad y Kubernetes.
  - Media: consenso, CRDT y relojes lógicos.

## Capabilities and Constraints

- Estado actual: portada con índice y una ruta por entrada (`/[id]/`): fundamentos, 19 lecciones, arquitectura y referencia. `/tecnologias/` lista en qué lecciones aparece cada tecnología. La portada filtra por palabras y enlaza la última lección visitada. Las soluciones de los ejercicios se pueden ocultar para repasar.
- Salida estática con Astro, Tailwind CSS y TypeScript, sin framework de UI.
- Interfaz en español. Se mantienen en inglés los términos técnicos que el PDF deja en inglés (Cache-Aside, Outbox, Singleflight).
- El contenido se puede condensar, pero no se inventan cifras, ejemplos ni conclusiones. Se conservan los matices ("suele", "si procede").
- `docs/lessons/` no se modifica.

Decisiones abiertas:

- Si hace falta seguimiento del progreso. Hoy solo se guarda, en el navegador, la última lección visitada.

## Brand Commitments

- Nombre: System Design Lessons.
- No hay logotipo. La identidad visual está en `DESIGN.md`. `public/favicon.svg` dibuja el cuello de botella de la portada.

## Evidence on Hand

- El PDF contiene enunciados, respuestas, soluciones, código, tablas y bibliografía.
- Las cifras de rendimiento son escenarios ilustrativos, no mediciones ni benchmarks.
- No hay testimonios, métricas de uso ni casos de clientes. No deben inventarse.

## Product Principles

1. **Ver antes que leer.** Cada visualización explica un flujo, un fallo o un trade-off concreto de la lección.
2. **Fidelidad al PDF.** Ante la duda entre simplificar y conservar un matiz, se conserva el matiz.
3. **Repasar, no descubrir.** Se da prioridad a encontrar y recuperar un concepto ya estudiado sobre convencer a un visitante nuevo. *(Inferido del usuario principal.)*
4. **Mismo significado en todo el sitio.** Los elementos y estados que se repiten se representan igual en todas las lecciones.
5. **La menor complejidad necesaria.** El sitio sigue el principio con el que cierran los apuntes.

## Accessibility & Inclusion

- La información no depende solo del color. Cada diagrama tiene nombre accesible y una explicación equivalente en texto.
- Los conceptos se entienden sin animación y se respeta `prefers-reduced-motion`.
- Los controles funcionan con teclado y tienen foco visible.
- Los diagramas se leen en móvil sin scroll horizontal de la página.
- No se ha fijado un nivel WCAG.
