---
title: Capacidad y costes
part: arquitectura
order: 11
summary: Pasar de usuarios diarios a peticiones, ancho de banda y concurrencia con unas pocas multiplicaciones.
---

## De usuarios a megabits

| Ejemplo                            | Resultado                    |
| ---------------------------------- | ---------------------------- |
| 100.000 DAU × 50 peticiones/día    | 5 millones de peticiones/día |
| × 30 días                          | 150 millones/mes             |
| 5 millones / 86.400                | 57,9 RPS medios              |
| Pico 10×                           | 579 RPS                      |
| 25 KB por respuesta × 150 millones | 3.750 GB/mes (decimal)       |
| 579 RPS × 25 KB × 8                | 115,8 Mbps pico              |

La estimación no incluye compresión, caché ni transferencias adicionales, y hay que validarla con pruebas.

## Ley de Little

`L = λ × W`. En un sistema en régimen estable, las peticiones que hay dentro a la vez (L) son las que llegan por segundo (λ) multiplicadas por el tiempo medio que pasa cada una (W). Sirve para calcular la concurrencia, el tamaño de los pools de conexiones y la capacidad de procesamiento.

## FinOps

La factura se reparte sobre todo entre cómputo, base de datos gestionada, almacenamiento, transferencia de red, lecturas y escrituras, observabilidad y redundancia.

Para contenerla:

- Autoescalar según la demanda.
- Cachear las operaciones repetidas.
- Evitar las transferencias interregionales innecesarias.
- Configurar la retención de logs, los presupuestos y las alertas.
- Medir el coste por usuario, petición o transacción.
