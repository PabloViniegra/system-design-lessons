---
title: Diseño de APIs
part: arquitectura
order: 3
summary: Cuándo usar REST, GraphQL o gRPC, y cómo paginar sin recorrer cien mil filas.
technologies: [vue, fastapi, spring-boot, graphql, grpc]
---

## REST, GraphQL y gRPC

| REST                | GraphQL              | gRPC                     |
| ------------------- | -------------------- | ------------------------ |
| Recursos            | Consultas            | Operaciones RPC          |
| APIs públicas       | Interfaces complejas | Comunicación interna     |
| JSON habitual       | JSON habitual        | Protobuf habitual        |
| Caché HTTP sencilla | Estrategias a medida | No se usa igual que REST |
| OpenAPI             | Schema               | .proto                   |

Para una aplicación en Vue con FastAPI o Spring Boot, REST suele ser un buen punto de partida. gRPC encaja cuando los servicios internos se comunican de forma intensiva. GraphQL compensa cuando la interfaz necesita componer datos y elegir campos lo bastante como para justificar su uso.

## Paginación

Con offset, la petición indica cuántas filas saltar: `GET /products?limit=20&offset=100000`. Es sencillo, pero los desplazamientos grandes pueden resultar costosos.

Con cursor, indica a partir de qué clave seguir: `GET /products?limit=20&cursor=...`. La base de datos busca directamente después de ella.

```sql {2}
SELECT * FROM products
WHERE id > 42
ORDER BY id LIMIT 20;
```

Si se ordena por fecha, varias filas pueden compartir el mismo valor. Ordenar por `(created_at, id)` deshace el empate y hace que el orden sea determinista. También hay que tener en cuenta las filas que entran o salen mientras se pagina.

## El resto del contrato

| Concepto           | Uso                                           |
| ------------------ | --------------------------------------------- |
| Versioning         | Evolucionar contratos sin romper consumidores |
| Idempotency Keys   | Evitar duplicados al reintentar               |
| API Gateway        | Políticas y enrutamiento                      |
| BFF                | Adaptar la respuesta a la interfaz            |
| Request Validation | Rechazar datos incorrectos                    |
| Correlation ID     | Correlación de operaciones                    |
| OpenAPI            | Contratos y documentación                     |
| Rate Limiting      | Control de capacidad                          |
