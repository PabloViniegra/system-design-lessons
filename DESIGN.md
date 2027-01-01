---
version: alpha
name: System Design Lessons
description: Lecciones de diseño de sistemas dibujadas con píxeles y polvo de puntos sobre negro.
omitted:
  - section: rounded
    reason: El sistema no usa esquinas redondeadas.
colors:
  signal: "#ffab1a"
  void: "#000000"
  ivory: "#e9e1cf"
  bone: "#b9b2a4"
  ash: "#8a857c"
  dust-mid: "#7d7871"
  dust-far: "#3d3b38"
typography:
  pixel:
    fontFamily: Jersey 10
  sans:
    fontFamily: Schibsted Grotesk
  mono:
    fontFamily: Spline Sans Mono
  display:
    lineHeight: 0.82
    letterSpacing: -0.01em
  label:
    fontSize: 2.125rem
    lineHeight: 2rem
  label-lg:
    fontSize: clamp(2.875rem, 2rem + 2vw, 3.5rem)
    lineHeight: 3rem
  lead:
    fontSize: clamp(1.3125rem, 1.125rem + 0.75vw, 1.5rem)
    lineHeight: 2rem
  key:
    fontSize: clamp(1.875rem, 1rem + 3vw, 3.5rem)
    lineHeight: 1.25
  body:
    fontSize: 1.1875rem
    lineHeight: 2rem
  code:
    fontSize: 1rem
    lineHeight: 1.5rem
  code-block:
    fontSize: clamp(1rem, 0.5rem + 0.625vw, 1.125rem)
    lineHeight: 1.5rem
spacing:
  cell: 0.5rem
motion:
  drift-far:
    duration: 24000ms
    timingFunction: ease-in-out
  drift-mid:
    duration: 48000ms
    timingFunction: ease-in-out
  stream:
    duration: 5000ms
    timingFunction: linear
  page-transition:
    duration: 320ms
    timingFunction: cubic-bezier(0.77, 0, 0.175, 1)
  playback-travel:
    duration: 360ms
    timingFunction: cubic-bezier(0.77, 0, 0.175, 1)
  playback-resolve:
    duration: 160ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  playback-column:
    duration: 60ms
    timingFunction: steps
components:
  dot-far:
    backgroundColor: "{colors.dust-far}"
    size: 1.6px
  dot-mid:
    backgroundColor: "{colors.dust-mid}"
    size: 2px
  dot-front:
    backgroundColor: "{colors.ivory}"
    size: 2.6px
  reading-dot:
    backgroundColor: "{colors.signal}"
    size: 12px
  lesson-icon:
    size: 40px
  tech-icon:
    size: 36px
  tech-icon-catalog:
    size: 48px
  state-cell:
    backgroundColor: "{colors.ivory}"
    size: "{spacing.cell}"
  state-failure:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.void}"
---

## Overview

Sitio que explica de forma visual lecciones de diseño de sistemas. La dirección es una demoscene nocturna: una línea de texto marfil quieta sobre negro, campos de puntos grises que derivan detrás y un cursor ámbar que marca dónde mirar.

El polvo de puntos es el material de las explicaciones, no un fondo. Cada nube dibuja algo del sistema: el tráfico que llega, el tramo que se estrecha, la cola que crece, el nodo que deja de responder. Si se quita la nube y la explicación no pierde nada, la nube sobra.

El mundo visual ocupa el marco: títulos, navegación, fondo y diagramas. La lectura corrida se mantiene tranquila, en una tipografía de lectura y sin puntos detrás.

Una petición recorre la página con quien lee: entra en la escena del problema, provoca el fallo y cruza de una sección a otra al ritmo de la lectura.

Todas las lecciones con ejercicio tienen escena grande (`Stage`) y cruce. Las páginas sin ejercicio conservan el punto que baja por la línea de lectura.

## Colors

Neutros cálidos sobre negro y una única señal. La paleta por defecto de Tailwind está desactivada en `@src/styles/global.css`.

- **Ámbar de señal (`signal`):** la petición en curso, el punto de lectura, el elemento examinado o el tráfico acumulado en un diagrama y el cursor, que incluye el foco del teclado y la selección de texto. Si en una vista señala dos cosas sin relación, una de las dos sobra.
- **Ámbar como superficie:** llena una zona entera solo cuando algo se ha saturado (el tráfico acumulado en la portada, el fallo en la escena de una lección) o en la banda de la lección clave. Encima, todo va en `on-signal`. No hay dos superficies ámbar a la vez en pantalla con significados distintos.
- **Selección:** texto `void` sobre `signal`, como lo que marca el cursor. Fija (`selected`), señala lo que hay que recordar: la lección clave, la opción solución (o la principal, si no hay una sola) y la línea clave de un bloque de código. Al pasar el puntero, señala los enlaces y botones subrayados y los títulos enlazados; los controles en `ash` solo se aclaran a `ivory`.
- **Vacío (`void`):** fondo de toda la página.
- **Marfil (`ivory`):** títulos, texto de lectura y puntos del plano frontal.
- **Hueso apagado (`bone`):** texto de apoyo, rótulos secundarios, y palabras clave, operadores y comentarios de código.
- **Ceniza media (`ash`):** navegación inactiva y etiquetas secundarias sin acción, que van en `body`. Los controles secundarios (tecla de búsqueda, movimiento, reproducir, modo de las soluciones) van en `bone` con subrayado sutil en `dust-mid` y se aclaran a `ivory` al pasar el puntero. Es el gris más oscuro admitido para texto.
- **Polvo medio (`dust-mid`) y polvo lejano (`dust-far`):** puntos, contorno de una celda o casilla vacía, línea del buscador y pista de los controles; nunca texto.

## Typography

La fuente de píxeles da la voz y la grotesca, la lectura.

- **Display:** `pixel` en minúsculas, solo para el título de la página. En la portada llena el ancho de su contenedor: en dos líneas con `--text-display` y, desde `xl`, en una con `--text-display-line`. Las lecciones y la 404 usan `--text-title`, con un tope para que el ejercicio o el primer diagrama asome sin desplazarse. Todos son fluidos, para que las palabras largas quepan en móvil, y están en `@src/styles/global.css`; su interlineado evita que las tildes choquen con la línea anterior.
- **Label:** `pixel` para navegación, acciones principales, rótulos de diagramas y cifras. No se usa por debajo de un tamaño en el que sus píxeles se distingan.
- **Figure:** `pixel` con `--text-figure` para la cifra que protagoniza una escena grande; `--text-figure-narrow` si comparte el ancho con el dibujo.
- **Lead:** `sans` para el resumen de cada página, que se lee antes que el resto.
- **Key:** `sans` para la lección clave, la única frase a ese tamaño.
- **Body:** `sans` para todo el texto corrido, limitado con `max-w-reading`. El énfasis usa `font-medium`, el único peso adicional cargado.
- **Code:** `mono`, solo para código y sin colores de sintaxis: los nombres y valores van en `ivory` y la gramática, en `bone`. Las líneas largas se desplazan dentro del bloque, nunca con la página.

## Layout

- Cada página alterna tres intensidades. **Fuerte:** la escena del problema y los diagramas, a todo el ancho y con el tráfico en marcha. **Golpe:** la lección clave, una banda ámbar que llega al borde derecho. Solo existe si la lección la tiene. **Calma:** texto, código y tablas, sin nada que se mueva.
- La línea de lectura (`ReadingLine`) va fija en el margen izquierdo de todas las páginas de contenido, con una parada por título visible y otra para la página siguiente. Las alcanzadas se rellenan y pulsarlas lleva a su sección. Con las soluciones ocultas se corta tras el ejercicio con un aspa, y el punto no pasa de ahí; al ver la solución se une y aparecen las demás paradas. En las lecciones con escena grande no lleva punto y la parada actual se marca en ámbar (`still`), para que solo haya una petición en pantalla. Nunca bloquea el desplazamiento.
- La unidad vertical es la línea de `body`. Los espacios verticales usan los pasos `2`, `4`, `8`, `16` y `24` de Tailwind.
- El título abre arriba a la izquierda; el diagrama ocupa el espacio libre y puede salirse por los bordes. El texto de lectura tiene su propia zona sin puntos.
- La navegación entre lecciones es una línea de base fija en la parte inferior: índice, buscar, anterior, posición («lección 12 de 19») y siguiente. La posición abre la lista completa de la parte, que ocupa la pantalla y se cierra con Escape. Por debajo de `xl` la posición se abrevia («12/19»), e índice y buscar pasan a la lista. Desde `xl`, anterior y siguiente llevan el título de la página, recortado si no cabe. Fundamentos no cuenta como lección: muestra su título.
- Los márgenes laterales son `px-6` en móvil y `md:px-16` desde `md`.
- Solo hay dos breakpoints, `md` y `xl`. Por debajo de `md`, el diagrama va en vertical con los planos frontal y medio y menos puntos, sin perder contraste. Desde `md` se añade el plano lejano y el diagrama puede ir en horizontal; la escena grande decide cuándo pasa a horizontal según su dibujo. Desde `xl`, el texto de la escena va a la izquierda y el diagrama a la derecha (un tercio y dos tercios), salvo los flujos y comparativas (`data-wide`), que ocupan todo el ancho. El texto de las lecciones usa el mismo eje: títulos a la izquierda y contenido a la derecha, con las tablas a todo el ancho de su columna. En el ejercicio, el enunciado va a la izquierda y las opciones a la derecha, a partes iguales.
- La portada ocupa la pantalla: el título y, debajo, el embudo (`Flood`) a todo el ancho. La búsqueda y el índice van después. Cada parte del índice abre con sus iconos en grande (`Mural`).
- En la presentación de la portada, un enlace lleva al primer ejercicio o, si ya se ha visitado alguna página, a la última. Cada parte lleva su título fijo a la izquierda y las entradas en dos columnas que se leen de arriba abajo. Por debajo de `md`, el índice no muestra los resúmenes, y el deslizador del embudo va antes que la presentación. La línea recorre las entradas: las páginas ya abiertas tienen la parada rellena y la última lleva el punto ámbar. En la lista de la navegación, la marca es una `state-cell` tras el título. Cada parte dice cuántas se han abierto.
- Cada lección con ejercicio tiene su propio dibujo en la escena grande (`@src/components/stages/`), sacado de lo que falla en ella: una torre que se desmonta, una columna que se desborda, un sobre repetido. No hay plantilla común ni se reutiliza la composición de otra lección. Lo que sí es igual en todas: los iconos de los actores (`Actor`), los estados (`State`), las superficies `plate` y `plate-signal`, el campo de puntos (`dots`) y la carcasa (`Stage`) con texto, título y controles. Si un tamaño representa una cifra, va a escala.
- Un flujo va en fila solo si su contenedor tiene sitio para todos los pasos (`flow-row` en `@src/styles/global.css`); si no, va en vertical. Nunca se parte en dos filas. Si hay pasos en paralelo, los iconos de los pasos sueltos y las flechas se alinean con el centro de los iconos del grupo.
- Por debajo de `md`, las tablas de tres o más columnas se apilan: cada fila es un grupo y cada valor lleva al lado el rótulo de su columna, en `bone`. Las de dos columnas siguen siendo tablas.
- La página nunca tiene scroll horizontal.

## Elevation & Depth

La jerarquía sale de la profundidad, sin sombras, brillos ni desenfoques. Tres planos de puntos (`dot-far`, `dot-mid` y `dot-front`) cambian en tamaño, brillo y velocidad: lo importante está delante, más grande y más brillante. Al seleccionar algo, pasa al plano frontal.

## Shapes

- El punto redondo representa volumen o tráfico; la celda cuadrada, un elemento concreto, una selección o un estado.
- No hay esquinas redondeadas, bordes ni contenedores. La excepción es el indicador de foco, un contorno `signal` que siempre debe verse.

## Motion

- Solo derivan los planos traseros, en un vaivén lento. Ambos recorren la misma distancia, y el medio va a la mitad de velocidad que el lejano.
- El plano frontal solo se mueve si representa tráfico (`Stream`, `Flood`) y se detiene con el mismo botón. En `Stream` avanza en un sentido, a velocidad constante. Los textos permanecen quietos.
- En el embudo de la portada los puntos caen, chocan con cada tramo y se amontonan: marfil en movimiento, ámbar en espera. En calma se dibuja un fotograma ya asentado, que cambia con el deslizador.
- En la escena grande, el movimiento es el del fallo: en el problema se produce, con una opción equivocada sigue o cambia de sitio, y en la solución se corrige. Es una reproducción en CSS (`--animate-scene-*`, variante `playing:`) que empieza al llegar a ella y termina en el dibujo completo; solo lo que no cesa, como los reintentos o un barrido, sigue en bucle (`drifting:`).
- Entre secciones, un motivo propio de la lección (`trail` en `incidents.yaml`), con su icono en cabeza, cruza la página ligado al desplazamiento (`Crossing`). Sin `animation-timeline`, o en calma, se ve quieta.
- El punto de lectura sigue el desplazamiento. Con movimiento reducido no hay punto: la parada actual se marca en ámbar.
- Entre la portada y una lección, el título y el icono viajan de una página a la otra (View Transitions, sin JavaScript de navegación). El punto sale por abajo y entra por arriba en la siguiente. Con el movimiento parado no hay transición.
- Un diagrama se reproduce una vez al llegar a él y, después, con su botón «reproducir». Lo pendiente se ve tenue, nunca oculto, y todo acaba en la composición estática. Los rótulos y las notas no se atenúan; los estados, sí.
- En un flujo, un punto ámbar cruza cada flecha y, al llegar, se resuelven el icono y el estado del paso. En un tramo cortado se detiene antes del aspa. Las variantes de una comparativa van una detrás de otra.
- Si el eje horizontal es tiempo (`timed` en `Scene`), todas las medidas avanzan a la vez, columna a columna. Las que muestran volumen no se reproducen.
- Las reproducciones de los diagramas usan GSAP, solo con `transform` y `opacity`, en `@src/lib/playback.ts`. Lo que resuelve una transición CSS se queda en CSS.
- Los iconos de las lecciones alternan dos fotogramas al señalarlos o enfocarlos. En el mural lo hacen solos, por turnos, y se detienen con el botón de movimiento.
- No se animan los títulos dentro de la página, la entrada de contenido al desplazarse, la navegación, la búsqueda ni la respuesta de los controles deslizantes.
- Al ver una solución, la selección ámbar recorre la opción correcta una vez, por pasos. No se repite al cargar la página.
- Al copiar un bloque de código, la selección ámbar recorre sus líneas de arriba abajo y se retira a los dos segundos.
- El foco del teclado detiene con `paused` el plano en el que está.
- Todo diagrama con deriva o reproducción lleva junto a su título o su leyenda un botón visible para detenerlas. Actúa sobre toda la página.
- Con `prefers-reduced-motion`, todo queda quieto en una composición que ya explica el concepto. La deriva se acompaña siempre de `motion-reduce:animate-none`.

## Components

Los estados se distinguen por la forma y un rótulo siempre visible, no solo por el tono.

- **Éxito:** tres `state-cell` unidas en una barra continua, seguidas del rótulo.
- **Espera:** tres `state-cell` separadas por el hueco de una celda, seguidas del rótulo.
- **Fallo:** el rótulo entero dentro de una celda invertida, `state-failure`.

En un flujo, las flechas son puntos de 4 px que pasan de `dust-mid` a `ivory` hacia la punta. Un tramo cortado termina en un aspa de celdas en lugar de la punta.

El Circuit Breaker se dibuja como un interruptor entre dos contactos: unido (`closed`), levantado (`open`) o a medias (`half-open`).

En los ejercicios, la barra de éxito marca solo la solución; el resto de veredictos lleva un rótulo neutro. Si no hay una solución única, las opciones principales (`main`) llevan la selección ámbar, sin la barra. Todas las opciones explican su porqué.

Antes de ver la solución se pueden marcar una o varias opciones, con casillas cuadradas. Al verla, las marcadas llevan el rótulo «tu elección». No se puntúa ni se guarda.

El glosario cierra cada lección con las definiciones a la vista, sin tooltips ni desplegables: el término en `label` y la definición en `body`. Un enlace en la cabecera lleva hasta él. `/glosario/` reúne todos los conceptos por orden alfabético y enlaza las lecciones de cada uno; como `/tecnologias/`, es un índice de consulta y se ve aunque las soluciones estén ocultas.

Las soluciones están ocultas por defecto en todas las lecciones, junto con la lección clave, el diagrama, el glosario y las tecnologías, hasta que se pide ver una; el mismo botón vuelve a ocultarla. Otro, bajo el enunciado, las muestra siempre. Sin JavaScript se ve todo. Un enlace a una parte oculta, como `#glosario`, muestra la solución.

Entre la cabecera y el ejercicio va siempre la escena del problema (`Stage`): el fallo en marcha, sin adelantar la respuesta. Al ver la solución, la misma escena cambia, y se puede alternar entre el problema, una opción que no lo resuelve y la solución. Esa opción también se abre desde su explicación en el ejercicio, y la escena solo dibuja lo que dice su `why`. Sus textos están en `@src/content/incidents.yaml` y el dibujo de cada lección, en `@src/lib/stages.ts`. La lección clave y el diagrama van después del ejercicio.

Bajo el resumen de cada página, «explícamelo para dummies» (`Everyday`) abre en el sitio, con `<details>`, la idea contada con una escena cotidiana. Lleva la escena, una tabla que empareja cada parte con la del sistema, cómo se arregla (en las páginas sin ejercicio, «En la práctica»), dónde falla la comparación y una pregunta que explica cada respuesta al marcarla. No se puntúa ni se guarda. Con las soluciones ocultas, en los ejercicios solo se ven la escena y la tabla. Los textos están en `@src/content/everyday.yaml` y los iconos, de 10 × 10 y sin ámbar, en `@src/lib/everyday-icons.ts`: representan objetos de la escena, nunca un papel del sistema.

Un recorrido (`Track`) une paradas con tráfico: más puntos son más volumen, el tráfico detenido se acumula en ámbar ante la parada y un tramo cortado acaba en un aspa.

Los diagramas con variantes usan `Choice` y `View`: las vistas ocupan la misma celda para que la página no se mueva al cambiar. Solo ofrecen casos que respalda la lección. Cuando lo que cambia es una cantidad, el control es un deslizador (`Range`) y el dibujo se entiende sin moverlo.

El catálogo de patrones (`PatternCatalog`) muestra cada patrón con el icono de su lección y enlaza a ella. Los que no tienen lección llevan uno propio, en `@src/lib/pattern-icons.ts`. Los textos están en `@src/content/patterns.yaml`.

Cada página tiene un icono de 8 × 8 con dos fotogramas (`@src/lib/lesson-icons.ts`): en reposo y con el fallo o la idea en ámbar. Acompaña siempre al título o al número.

La búsqueda de la portada se abre con `/` desde cualquier página; un botón junto al campo desactiva esa tecla en todo el sitio. Busca por principio de palabra en textos, glosario y títulos de diagramas, admite plurales y palabras de la misma familia («idempotente», «idempotencia»), pone primero las coincidencias en el título y, si no hay resultados, dice qué palabra falta y sugiere la más parecida. Si ninguna página reúne todas las palabras, muestra las que más tienen.

Los botones y enlaces de texto amplían su zona de pulsación con `tap-area`, sin cambiar su aspecto.

Los iconos de tecnología (`TechIcon`) son versiones en píxeles de cada producto, en `@src/lib/technologies.ts`: rejilla de 12 × 12, solo marfil, celda de 3 px junto a un rótulo y de 4 px en `/tecnologias/`. Van siempre con su nombre. Las tecnologías de una lección se listan al final de la página. En un flujo acompañan al rótulo y no sustituyen al icono del papel (cliente, servicio, caché, base de datos, cola). Solo hay icono para lo que nombran las lecciones. `/tecnologias/` es un índice de consulta: enlaza las lecciones aunque las soluciones estén ocultas.

Los bloques de código llevan encima el nombre del lenguaje y el botón de copiar, en `label`; un árbol de carpetas no lleva ninguno de los dos. La línea clave se indica en el Markdown (```` ```python {2} ````) y es la que explica la solución; el código que ilustra un fallo no se marca. En móvil, el código llega hasta los bordes de la pantalla.

Los diagramas son SVG inline hechos con código.

En alto contraste (`forced-colors`), los tokens de color pasan a ser los del sistema: `ivory` es el texto, `signal`, el resaltado y los planos traseros, el gris. El texto sobre `signal` usa `on-signal`, con `forced-color-adjust: none` si no es un enlace; el de una celda invertida, `canvas`.

Al compartir una lección se ve su imagen de `public/og/`, a 1200 × 630: el título con la escena del problema o, sin ejercicio, con el resumen y el icono. Nunca muestra la solución. La plantilla es `@src/pages/og/[id].astro`, que solo existe en desarrollo; si cambian el título, el resumen o la escena, `bun run og <id>` la repite con el servidor de desarrollo en marcha. El resto de páginas usa `public/og.png`, una captura de la portada sin buscador ni índice, que se repite a mano.

## Do's and Don'ts

- **Do** explicar también en texto lo que representa cada nube de puntos.
- **Do** dibujar cliente, servicio, caché, base de datos y cola siempre igual en todas las lecciones.
- **Do** indicar qué representa cada punto cuando el diagrama muestre cantidades, y que son escenarios ilustrativos.
- **Don't** usar tarjetas, paneles, columnas dibujadas, divisores ni diagramas de cajas y flechas.
- **Don't** añadir un segundo color de acento, degradados ni efectos de neón.
- **Don't** imitar un terminal: nada de comandos falsos, barras de ventana ni líneas de escaneo.
- **Don't** usar fotografías ni ilustraciones de archivo.
- **Don't** usar la fuente de píxeles en párrafos.
