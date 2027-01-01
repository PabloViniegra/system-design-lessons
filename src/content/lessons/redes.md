---
title: Redes e infraestructura
part: arquitectura
order: 2
summary: Por dónde pasa una petición antes de llegar al backend y qué hace cada capa.
---

## Proxies

Un **Forward Proxy** está del lado del cliente, que sale a internet a través de él. Es habitual en redes corporativas. Un **Reverse Proxy** está del lado de los servidores: recibe todas las peticiones, las reparte entre ellos y oculta la infraestructura que hay detrás.

## Balanceo en L4 y L7

Un balanceador L4 decide a partir de la IP y el puerto, sin mirar el contenido. Uno L7 entiende HTTP, así que puede enrutar según la URL o las cabeceras, a cambio de procesar más.

| L4                               | L7                    |
| -------------------------------- | --------------------- |
| Transporte TCP/UDP               | Aplicación HTTP/HTTPS |
| IP y puerto                      | URL y cabeceras       |
| Menor procesamiento de protocolo | Más flexibilidad      |

## Cómo se elige el servidor

- **Round Robin** reparte las peticiones por rotación.
- **Weighted Round Robin** también rota, pero da más peso a unos servidores que a otros.
- **Least Connections** elige el que tiene menos conexiones activas.
- **Consistent Hashing** asigna cada clave a un servidor de forma estable.

Nginx, HAProxy, Envoy y los balanceadores cloud cubren estas funciones.
