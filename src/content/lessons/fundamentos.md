---
title: Fundamentos
part: lecciones
order: 0
pages: 3-4
summary: Las cuatro métricas de partida, qué significa escalar y cómo estimar la carga antes de dibujar nada.
concepts:
  - latencia
  - percentiles
  - throughput
  - disponibilidad
  - escalabilidad
  - escalado-vertical
  - escalado-horizontal
  - load-balancer
  - stateless
technologies: [postgresql, redis, cloud-run, vue, react, fastapi, spring-boot]
---

## Cuatro métricas

| Métrica | Qué mide |
| --- | --- |
| Latencia | Tiempo de respuesta. P50 es la mediana; con P95, el 95 % de las solicitudes tarda como máximo ese valor; con P99, el 99 %. |
| Throughput | Trabajo por unidad de tiempo: RPS, TPS, mensajes/s o MB/s. |
| Disponibilidad | Proporción del tiempo en que el sistema está operativo. |
| Escalabilidad | Capacidad para soportar más carga incorporando recursos. |

La media puede ocultar peticiones lentas. Un mismo servicio puede tener un P50 de 80 ms, un P95 de 250 ms y un P99 de 1.200 ms.

## Cuánta caída permite cada nueve

| Disponibilidad | Caída máxima en 30 días |
| --- | --- |
| 99 % | 7 h 12 min |
| 99,9 % | 43 min 12 s |
| 99,99 % | 4 min 19 s |
| 99,999 % | 26 s |

## Escalado vertical y horizontal

El escalado vertical da más CPU o RAM a una máquina, por ejemplo de 2 vCPU y 4 GB a 8 vCPU y 32 GB. El horizontal añade instancias. Un load balancer reparte el tráfico entre ellas, evita las que no están sanas y puede terminar TLS. App Engine y Cloud Run abstraen parte de esa infraestructura.

Para escalar en horizontal conviene que el backend sea stateless: que no dependa de la memoria de una instancia concreta. Las sesiones pueden ir a Redis, a una base de datos o a tokens.

## Capacity planning

100.000 usuarios diarios × 50 peticiones / 86.400 segundos ≈ 58 RPS de media. Con un pico de 10 veces, 580 RPS. La estimación se valida después con pruebas de carga.

Un diseño empieza por los requisitos funcionales y no funcionales. Después vienen la estimación, la arquitectura de alto nivel, las APIs y los datos, los puntos de fallo y los trade-offs. Ninguna arquitectura es la mejor para todos los casos.

## El punto de partida: Nerenails

Cliente en React o Vue, backend en FastAPI o Spring Boot y PostgreSQL. Puede bastar para miles de usuarios, según la actividad. Al crecer aparecen la latencia, la saturación, las reservas duplicadas, las caídas y las operaciones lentas, como enviar correos. De esos problemas tratan varias de las lecciones siguientes.
