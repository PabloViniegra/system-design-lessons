---
title: Equivalencias cloud y bibliografía
part: referencia
order: 3
summary: El mismo servicio en Google Cloud, AWS y Azure, y qué leer después.
technologies:
  [
    redis,
    dynamodb,
    bigquery,
    kafka,
    pubsub,
    kubernetes,
    google-cloud,
    cloud-run,
    cloud-storage,
    aws,
    azure,
  ]
---

## Google Cloud, AWS y Azure

| Necesidad               | Google Cloud               | AWS                              | Azure                                                               |
| ----------------------- | -------------------------- | -------------------------------- | ------------------------------------------------------------------- |
| VM                      | Compute Engine             | EC2                              | Azure VM                                                            |
| Contenedores            | Cloud Run                  | ECS/Fargate                      | Container Apps                                                      |
| Kubernetes              | GKE                        | EKS                              | AKS                                                                 |
| SQL gestionado          | Cloud SQL                  | RDS                              | Azure SQL (motor SQL Server), Azure Database for PostgreSQL / MySQL |
| NoSQL documental        | Firestore                  | DynamoDB                         | Cosmos DB                                                           |
| Caché                   | Memorystore                | ElastiCache                      | Azure Managed Redis                                                 |
| Object Storage          | Cloud Storage              | S3                               | Blob Storage                                                        |
| Mensajería              | Pub/Sub                    | SNS/SQS                          | Service Bus                                                         |
| Streaming               | Managed Kafka              | MSK/Kinesis                      | Event Hubs                                                          |
| Data Warehouse          | BigQuery                   | Redshift                         | Synapse Analytics                                                   |
| Procesamiento de flujos | Dataflow                   | Managed Service for Apache Flink | Stream Analytics                                                    |
| Integración de datos    | Cloud Data Fusion          | Glue                             | Data Factory                                                        |
| Secretos                | Secret Manager             | Secrets Manager                  | Key Vault                                                           |
| Claves                  | Cloud KMS                  | AWS KMS                          | Key Vault                                                           |
| Observabilidad          | Google Cloud Observability | CloudWatch                       | Azure Monitor                                                       |
| CDN                     | Cloud CDN                  | CloudFront                       | Azure Front Door                                                    |

Son equivalencias funcionales orientativas, no idénticas. Los servicios pueden tener garantías y evolución distintas.

## Libros

- _Designing Data-Intensive Applications_, Martin Kleppmann: almacenamiento, replicación y datos distribuidos.
- _System Design Interview – An Insider’s Guide_, Alex Xu (volúmenes 1 y 2): casos de diseño prácticos.
- _Fundamentals of Software Architecture_, Mark Richards y Neal Ford: criterios arquitectónicos y trade-offs.
- _Building Microservices_, Sam Newman: límites, comunicación, datos y despliegues.

## Recursos gratuitos

- [System Design Primer](https://github.com/donnemartin/system-design-primer)
- [Google Cloud Architecture Center](https://cloud.google.com/architecture)
- [Libros de SRE de Google](https://sre.google/books/)
- [Amazon Builders’ Library](https://aws.amazon.com/builders-library/)
- [Azure Architecture Center](https://learn.microsoft.com/azure/architecture/)
- [Patrones de microservices.io](https://microservices.io/patterns/index.html)
- [Arquitectura en martinfowler.com](https://martinfowler.com/architecture/)

## Qué estudiar primero

| Prioridad orientativa | Temas                                                                                           |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| Muy alta              | Consistencia y sistemas distribuidos, eventos, bases de datos, observabilidad/resiliencia y DDD |
| Alta                  | Redes, cloud/IaC, seguridad y Kubernetes                                                        |
| Media                 | Consenso, CRDT y relojes lógicos                                                                |
