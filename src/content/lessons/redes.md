---
title: Redes e infraestructura
part: arquitectura
order: 2
pages: 24-25
summary: Por dónde pasa una petición antes de llegar al backend y qué hace cada capa.
---

## Proxies

Un **Forward Proxy** está del lado del cliente: cliente → proxy → internet. Es habitual en redes corporativas. Un **Reverse Proxy** está delante de varios servidores: centraliza la entrada y oculta la infraestructura.

## Balanceo en L4 y L7

| L4 | L7 |
| --- | --- |
| Transporte TCP/UDP | Aplicación HTTP/HTTPS |
| IP y puerto | URL y cabeceras |
| Menor procesamiento de protocolo | Más flexibilidad |

## Cómo se elige el servidor

- **Round Robin**: por rotación.
- **Weighted Round Robin**: con pesos.
- **Least Connections**: según las conexiones activas.
- **Consistent Hashing**: asignación estable por clave.

Herramientas: Nginx, HAProxy, Envoy y los balanceadores cloud.
