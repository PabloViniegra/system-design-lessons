---
title: Capacidad y costes
part: arquitectura
order: 11
pages: '29'
summary: Pasar de usuarios diarios a peticiones, ancho de banda y concurrencia con unas pocas multiplicaciones.
---

## De usuarios a megabits

| Ejemplo | Resultado |
| --- | --- |
| 100.000 DAU × 50 peticiones/día | 5 millones de peticiones/día |
| × 30 días | 150 millones/mes |
| 5 millones / 86.400 | 57,9 RPS medios |
| Pico 10× | 579 RPS |
| 25 KB por respuesta × 150 millones | 3.750 GB/mes (decimal) |
| 579 RPS × 25 KB × 8 | 115,8 Mbps pico |

La estimación no incluye compresión, caché ni transferencias adicionales. Hay que validarla con pruebas.

## Ley de Little

`L = λ × W`, en régimen estable. Es útil para calcular concurrencia, pools de conexión y procesamiento.

## FinOps

Los costes principales son cómputo, base de datos gestionada, almacenamiento, transferencia de red, lecturas y escrituras, observabilidad y redundancia.

Para contenerlos:

- Autoescalar según la demanda.
- Cachear operaciones repetidas.
- Evitar transferencias interregionales innecesarias.
- Configurar la retención de logs, presupuestos y alertas.
- Medir el coste por usuario, petición o transacción.
