---
title: Concurrencia y reservas duplicadas
part: lecciones
order: 3
summary: Dos clientes ven libre la misma cita y la reservan a la vez desde instancias distintas.
exercise:
  statement: Dos clientes comprueban simultáneamente que una cita a las 17:00 está disponible y ambos intentan reservarla desde instancias diferentes. ¿Cómo evitas la reserva doble?
  options:
    - {
        id: A,
        text: Mutex local.,
        why: 'Solo coordina hilos del mismo proceso, y las peticiones llegan a instancias distintas.',
      }
    - {
        id: B,
        text: Bloqueo distribuido con Redis.,
        why: 'Puede funcionar. Hay que gestionar locks que expiran o fallan para algo que la base de datos ya garantiza.',
      }
    - {
        id: C,
        text: Restricción UNIQUE en PostgreSQL para el identificador del hueco (slot_id).,
        verdict: solución,
        why: 'La propia base de datos impide repetir el hueco, da igual desde qué instancia llegue cada petición.',
      }
    - {
        id: D,
        text: Transacción con SELECT FOR UPDATE.,
        why: 'Sirve si cada hueco ya tiene su fila. Si la fila se crea al reservar, no hay nada que bloquear.',
      }
    - {
        id: E,
        text: Cola de reservas secuencial.,
        verdict: 'posible, pero menos sencilla y robusta',
        why: 'Procesa las reservas en orden, con más espera e infraestructura. Quien escriba sin pasar por la cola se la salta.',
      }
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

Entre la comprobación y la inserción puede colarse otra petición. Si las dos comprueban antes de que ninguna inserte, ambas ven la cita libre y ambas la reservan.

## La solución

La opción C. Cuando los huecos están definidos de antemano, lo más sencillo y robusto es que la propia base de datos impida repetir un `slot_id`. Así da igual desde qué instancia llegue cada petición.

```sql {2}
ALTER TABLE appointments
ADD CONSTRAINT unique_slot UNIQUE (slot_id);

INSERT INTO appointments (slot_id, user_id)
VALUES (42, 18)
ON CONFLICT (slot_id) DO NOTHING
RETURNING id;
```

Aunque lleguen dos inserciones a la vez, solo una gana. La otra no devuelve ningún registro, y el backend responde con un HTTP 409 Conflict.

Esta restricción supone que hay una sola fila por hueco. Si las reservas canceladas se conservan en la tabla, hace falta un índice único parcial que cuente solo las activas. Si las citas tienen duraciones variables, dos pueden solaparse sin compartir `slot_id`; en ese caso se usa una restricción `EXCLUDE USING gist` que combine el profesional y el rango horario.

## Las alternativas

La cola también podría evitar la reserva doble, con un consumidor que procese las peticiones de una en una. A cambio, hay que mantener más infraestructura, gestionar reintentos y duplicados, y aceptar más espera y un posible cuello de botella. Además, solo protege las reservas que pasan por ella: cualquier otro proceso que escriba en la tabla se la salta.

| Alternativa       | Evaluación                                             |
| ----------------- | ------------------------------------------------------ |
| Mutex local       | No cubre varias instancias.                            |
| Redis Lock        | Posible, pero excesivo para esta invariante.           |
| UNIQUE            | Excelente para un slot único.                          |
| SELECT FOR UPDATE | Útil en operaciones complejas sobre filas que existen. |
| Cola              | Posible, más compleja.                                 |
