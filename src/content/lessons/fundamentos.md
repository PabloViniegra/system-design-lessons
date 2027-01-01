---
title: Fundamentos
part: lecciones
order: 0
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

| Métrica        | Qué mide                                                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Latencia       | Tiempo de respuesta. P50 es la mediana; con P95, el 95 % de las solicitudes tarda como máximo ese valor; con P99, el 99 %. |
| Throughput     | Trabajo por unidad de tiempo: RPS, TPS, mensajes/s o MB/s.                                                                 |
| Disponibilidad | Proporción del tiempo en que el sistema está operativo.                                                                    |
| Escalabilidad  | Capacidad para soportar más carga incorporando recursos.                                                                   |

La media puede ocultar las peticiones lentas, y por eso la latencia se mira en percentiles. Un mismo servicio puede tener un P50 de 80 ms, un P95 de 250 ms y un P99 de 1.200 ms: la mitad de las peticiones responde en 80 ms o menos, pero una de cada cien tarda 1.200 ms o más.

## Cuánta caída permite cada nueve

| Disponibilidad | Caída máxima en 30 días |
| -------------- | ----------------------- |
| 99 %           | 7 h 12 min              |
| 99,9 %         | 43 min 12 s             |
| 99,99 %        | 4 min 19 s              |
| 99,999 %       | 26 s                    |

## Escalado vertical y horizontal

Escalar en vertical es dar más CPU o RAM a una máquina, por ejemplo pasar de 2 vCPU y 4 GB a 8 vCPU y 32 GB. Escalar en horizontal es añadir instancias y poner delante un load balancer, que reparte el tráfico entre ellas y deja de enviarlo a las que no están sanas. También puede terminar TLS. Plataformas como App Engine y Cloud Run se encargan de parte de esa infraestructura.

Para que cualquier instancia pueda atender cualquier petición, conviene que el backend sea stateless, es decir, que no dependa de la memoria de una instancia concreta. Las sesiones, por ejemplo, pueden guardarse en Redis o en una base de datos, o viajar en tokens.

## Capacity planning

Con 100.000 usuarios diarios que hacen 50 peticiones cada uno salen 5 millones de peticiones al día. Repartidas entre los 86.400 segundos de un día, son unas 58 RPS de media. Si el pico es diez veces mayor, hay que preparar el sistema para unas 580 RPS y comprobarlo después con pruebas de carga.

Esa estimación llega después de aclarar los requisitos funcionales y no funcionales, y antes de dibujar la arquitectura de alto nivel. A partir de ahí se definen las APIs y los datos, se buscan los puntos de fallo y se valoran los trade-offs. Ninguna arquitectura es la mejor para todos los casos.

## El punto de partida: Nerenails

Nerenails es una aplicación de reservas con un cliente en React o Vue, un backend en FastAPI o Spring Boot y una base de datos PostgreSQL. Según la actividad, puede bastar para miles de usuarios.

Cuando crece, aparecen problemas de latencia y saturación, reservas duplicadas, caídas y operaciones lentas, como enviar correos. Varias de las lecciones siguientes parten de esos problemas.
