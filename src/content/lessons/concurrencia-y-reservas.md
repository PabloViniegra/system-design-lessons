---
title: Concurrencia y reservas duplicadas
part: lecciones
order: 3
summary: Dos clientes ven libre la misma cita y la reservan a la vez desde instancias distintas.
exercise:
  statement: Dos clientes comprueban simultáneamente que una cita a las 17:00 está disponible y ambos intentan reservarla desde instancias diferentes. ¿Cómo evitas la reserva doble?
  options:
    - { id: A, text: Mutex local., why: 'Solo coordina hilos del mismo proceso, y las peticiones llegan a instancias distintas.' }
    - { id: B, text: Bloqueo distribuido con Redis., why: 'Puede funcionar. Hay que gestionar locks que expiran o fallan para algo que la base de datos ya garantiza.' }
    - { id: C, text: Restricción UNIQUE en PostgreSQL para el identificador del hueco (slot_id)., verdict: solución }
    - { id: D, text: Transacción con SELECT FOR UPDATE., why: 'Sirve si cada hueco ya tiene su fila. Si la fila se crea al reservar, no hay nada que bloquear.' }
    - { id: E, text: Cola de reservas secuencial., verdict: 'posible, pero menos sencilla y robusta', why: 'Procesa las reservas en orden, con más espera e infraestructura. Quien escriba sin pasar por la cola se la salta.' }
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

Para slots predefinidos, C es la opción más sencilla y robusta: la base de datos protege la invariante.

```sql {2}
ALTER TABLE appointments
ADD CONSTRAINT unique_slot UNIQUE (slot_id);

INSERT INTO appointments (slot_id, user_id)
VALUES (42, 18)
ON CONFLICT (slot_id) DO NOTHING
RETURNING id;
```

Una única inserción gana. Si la consulta no devuelve registro, se responde HTTP 409 Conflict. Si las reservas canceladas se conservan, hace falta un índice único parcial que solo cuente las activas. Con duraciones variables, una restricción `EXCLUDE USING gist` que combine el profesional y el rango horario impide los solapamientos.

## Las alternativas

Una cola FIFO con un consumidor secuencial es posible. A cambio trae infraestructura, reintentos, duplicados, espera y un posible cuello de botella, y otros escritores pueden saltársela.

| Alternativa | Evaluación |
| --- | --- |
| Mutex local | No cubre varias instancias. |
| Redis Lock | Posible, pero excesivo para esta invariante. |
| UNIQUE | Excelente para un slot único. |
| SELECT FOR UPDATE | Útil en operaciones complejas sobre filas que existen. |
| Cola | Posible, más compleja. |
