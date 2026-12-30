---
title: Seguridad y control de tráfico
part: arquitectura
order: 6
summary: Qué se protege en cada capa y cómo admite ráfagas un limitador sin dejar pasar todo.
---

## Una protección por capa

La seguridad se diseña desde el inicio.

| Capa | Medidas |
| --- | --- |
| Perímetro | CDN, WAF, control de tráfico |
| Identidad | Autenticación y autorización, OAuth 2.0 y OIDC |
| Aplicación | Validación y permisos por recurso |
| Servicios internos | Identidades, mínimo privilegio y comunicación protegida |
| Datos | Cifrado, auditoría y secretos |

OAuth 2.0 delega autorización: permite a una aplicación acceder a un recurso en nombre de alguien. OIDC añade encima la autenticación, es decir, quién es ese usuario.

Para el stack corporativo son relevantes IAM, Least Privilege, Zero Trust, Secret Manager, KMS y mTLS. Zero Trust significa no confiar automáticamente en algo por estar en una red interna.

## Rate Limiting

| Algoritmo | Conducta |
| --- | --- |
| Fixed Window | Contador en ventanas fijas. |
| Sliding Window | Ventanas móviles. |
| Token Bucket | Tokens que se reponen; ráfagas controladas. |
| Leaky Bucket | Regulariza el ritmo de salida. |

El límite se aplica por identidad, organización, IP o servicio, según el modelo de protección. No sustituye a la autorización ni a las restricciones de negocio.
