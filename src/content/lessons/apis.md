---
title: Diseño de APIs
part: arquitectura
order: 3
pages: '25'
summary: Cuándo usar REST, GraphQL o gRPC, y cómo paginar sin recorrer cien mil filas.
technologies: [vue, fastapi, spring-boot, graphql, grpc]
---

## REST, GraphQL y gRPC

| REST | GraphQL | gRPC |
| --- | --- | --- |
| Recursos | Consultas | Operaciones RPC |
| APIs públicas | Interfaces complejas | Comunicación interna |
| JSON habitual | JSON habitual | Protobuf habitual |
| Caché HTTP sencilla | Estrategias a medida | No se usa igual que REST |
| OpenAPI | Schema | .proto |

Para Vue con FastAPI o Spring Boot, REST suele ser un buen punto de partida. gRPC encaja en comunicación interna intensiva, y GraphQL cuando componer y seleccionar campos justifica su uso.

## Paginación

Con offset, `GET /products?limit=20&offset=100000` es sencillo, pero los desplazamientos grandes pueden resultar costosos. Con cursor, `GET /products?limit=20&cursor=...` busca después de una clave conocida.

```sql {2}
SELECT * FROM products
WHERE id > 42
ORDER BY id LIMIT 20;
```

Si se ordena por fecha, usar `(created_at, id)` hace el orden determinista. También hay que tener en cuenta las filas que entran o salen mientras se pagina.

## El resto del contrato

| Concepto | Uso |
| --- | --- |
| Versioning | Evolucionar contratos sin romper consumidores |
| Idempotency Keys | Evitar duplicados al reintentar |
| API Gateway | Políticas y enrutamiento |
| BFF | Adaptar la respuesta a la interfaz |
| Request Validation | Rechazar datos incorrectos |
| Correlation ID | Correlación de operaciones |
| OpenAPI | Contratos y documentación |
| Rate Limiting | Control de capacidad |
