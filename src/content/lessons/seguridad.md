---
title: Seguridad y control de tráfico
part: arquitectura
order: 6
summary: Qué se protege en cada capa y cómo admite ráfagas un limitador sin dejar pasar todo.
---

## Una protección por capa

La seguridad se diseña desde el inicio y se reparte entre todas las capas, de modo que el fallo de una no deje expuesto el resto.

| Capa               | Medidas                                                 |
| ------------------ | ------------------------------------------------------- |
| Perímetro          | CDN, WAF, control de tráfico                            |
| Identidad          | Autenticación y autorización, OAuth 2.0 y OIDC          |
| Aplicación         | Validación y permisos por recurso                       |
| Servicios internos | Identidades, mínimo privilegio y comunicación protegida |
| Datos              | Cifrado, auditoría y secretos                           |

OAuth 2.0 y OIDC suelen aparecer juntos, pero resuelven cosas distintas. OAuth 2.0 delega autorización: permite a una aplicación acceder a un recurso en nombre de alguien. OIDC añade la autenticación, es decir, saber quién es ese usuario.

En un entorno corporativo se suman otros conceptos: IAM y Least Privilege para dar a cada identidad solo los permisos que necesita, Secret Manager y KMS para guardar secretos y claves, y mTLS para que dos servicios se autentiquen entre sí. Zero Trust significa no confiar automáticamente en algo por estar en una red interna.

## Rate Limiting

Limita cuántas peticiones se admiten. Los algoritmos se diferencian sobre todo en cómo tratan las ráfagas:

| Algoritmo      | Conducta                                    |
| -------------- | ------------------------------------------- |
| Fixed Window   | Contador en ventanas fijas.                 |
| Sliding Window | Ventanas móviles.                           |
| Token Bucket   | Tokens que se reponen; ráfagas controladas. |
| Leaky Bucket   | Regulariza el ritmo de salida.              |

El límite puede aplicarse por identidad, organización, IP o servicio, según lo que se quiera proteger. No sustituye a la autorización ni a las restricciones de negocio.
