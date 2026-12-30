---
title: Concurrencia y reservas duplicadas
part: lecciones
order: 3
pages: 6-7
summary: Dos clientes ven libre la misma cita y la reservan a la vez desde instancias distintas.
exercise:
  statement: Dos clientes comprueban simultáneamente que una cita a las 17:00 está disponible y ambos intentan reservarla desde instancias diferentes.
  options:
    - { id: A, text: Mutex local. }
    - { id: B, text: Bloqueo distribuido con Redis. }
    - { id: C, text: Restricción UNIQUE en PostgreSQL para el identificador de la cita., verdict: solución }
    - { id: D, text: Transacción con SELECT FOR UPDATE. }
    - { id: E, text: Cola de reservas secuencial., verdict: 'posible, pero menos sencilla y robusta', chosen: true }
  answer: E
keyLesson: 'Una invariante es una condición que debe cumplirse siempre: un asiento no se vende dos veces; una cita no tiene dos reservas activas. Mantenerla lo más cerca posible de los datos.'
concepts:
  - invariante
  - restriccion-unique
  - mutex-local
  - bloqueo-distribuido
  - http-409
technologies: [postgresql, redis]
---

## El código con el fallo

```python
def book_appointment(slot_id, user_id):
    if db.is_available(slot_id):
        db.create_appointment(slot_id, user_id)
        return "Reservation confirmed"
    return "Not available"
```

Entre la comprobación y la inserción cabe otra petición.

## La solución

Una cola FIFO con un consumidor secuencial es posible. A cambio trae infraestructura, reintentos, duplicados, espera y un posible cuello de botella, y otros escritores pueden saltársela.

Para slots predefinidos, C es más sencilla y robusta: la base de datos protege la invariante.

```sql {2}
ALTER TABLE appointments
ADD CONSTRAINT unique_slot UNIQUE (slot_id);

INSERT INTO appointments (slot_id, user_id)
VALUES (42, 18)
ON CONFLICT (slot_id) DO NOTHING
RETURNING id;
```

Una única inserción gana. Si la consulta no devuelve registro, se responde HTTP 409 Conflict. Con duraciones variables, reservas canceladas o solapamientos, el modelo necesita otras restricciones.

## Las alternativas

| Alternativa | Evaluación |
| --- | --- |
| Mutex local | No cubre varias instancias. |
| Redis Lock | Posible, pero excesivo para esta invariante. |
| UNIQUE | Excelente para un slot único. |
| SELECT FOR UPDATE | Útil en operaciones complejas sobre filas que existen. |
| Cola | Posible, más compleja. |
