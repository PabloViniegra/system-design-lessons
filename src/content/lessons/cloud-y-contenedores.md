---
title: Cloud, contenedores e IaC
part: arquitectura
order: 9
summary: De la máquina virtual a la función, qué queda en tus manos en cada nivel.
technologies: [kubernetes, terraform, cloud-run, aws]
---

## Cuatro niveles

| Nivel | Ejemplo | Responsabilidad |
| --- | --- | --- |
| VM | Compute Engine / EC2 | Gestionar OS, runtime y apps. |
| Kubernetes | GKE / EKS / AKS | Orquestar contenedores y recursos. |
| Contenedores gestionados | Cloud Run / Container Apps | Desplegar contenedores, abstraer servidores. |
| FaaS | Cloud Run functions / Lambda | Ejecutar funciones ante eventos. |

Para proyectos personales, Cloud Run o App Engine suelen reducir la complejidad operativa. Kubernetes tiene sentido cuando la necesidad justifica su control y su operación.

## Vocabulario de Kubernetes

| Pieza | Qué es |
| --- | --- |
| Cluster | Recursos del sistema |
| Node | Máquina de workloads |
| Pod | Unidad básica |
| Deployment | Réplicas y rollout declarativo |
| Service | Acceso estable |
| Ingress / Gateway | Tráfico entrante. La API Ingress está congelada; Kubernetes recomienda Gateway |
| HPA | Escalado horizontal |
| ConfigMap | Configuración no sensible |
| Secret | Distribución de configuración sensible; requiere protección adecuada |
| StatefulSet | Identidad estable |

## Infrastructure as Code

Terraform, OpenTofu, Pulumi y AWS CDK permiten versionar la infraestructura, revisar los cambios en una PR y reproducir entornos.
