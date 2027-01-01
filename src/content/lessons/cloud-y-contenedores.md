---
title: Cloud, contenedores e IaC
part: arquitectura
order: 9
summary: De la máquina virtual a la función, qué queda en tus manos en cada nivel.
technologies: [kubernetes, terraform, cloud-run, aws]
---

## Cuatro niveles

De arriba abajo, la plataforma se encarga de más cosas y queda menos por gestionar.

| Nivel                    | Ejemplo                      | Responsabilidad                              |
| ------------------------ | ---------------------------- | -------------------------------------------- |
| VM                       | Compute Engine / EC2         | Gestionar OS, runtime y apps.                |
| Kubernetes               | GKE / EKS / AKS              | Orquestar contenedores y recursos.           |
| Contenedores gestionados | Cloud Run / Container Apps   | Desplegar contenedores, abstraer servidores. |
| FaaS                     | Cloud Run functions / Lambda | Ejecutar funciones ante eventos.             |

Para proyectos personales, Cloud Run o App Engine suelen reducir la complejidad operativa. Kubernetes tiene sentido cuando hace falta el control que ofrece y se puede asumir el trabajo de operarlo.

## Vocabulario de Kubernetes

| Pieza             | Qué es                                                                         |
| ----------------- | ------------------------------------------------------------------------------ |
| Cluster           | Recursos del sistema                                                           |
| Node              | Máquina de workloads                                                           |
| Pod               | Unidad básica                                                                  |
| Deployment        | Réplicas y rollout declarativo                                                 |
| Service           | Acceso estable                                                                 |
| Ingress / Gateway | Tráfico entrante. La API Ingress está congelada; Kubernetes recomienda Gateway |
| HPA               | Escalado horizontal                                                            |
| ConfigMap         | Configuración no sensible                                                      |
| Secret            | Distribución de configuración sensible; requiere protección adecuada           |
| StatefulSet       | Identidad estable                                                              |

## Infrastructure as Code

Con herramientas como Terraform, OpenTofu, Pulumi o AWS CDK, la infraestructura se describe en archivos. Eso permite versionarla, revisar los cambios en una PR y reproducir entornos.
