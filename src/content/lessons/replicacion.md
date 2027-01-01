---
title: Replicación y Read Your Own Writes
part: lecciones
order: 7
summary: El usuario reserva, abre «Mis reservas» y su cita no está porque la réplica va con retraso.
exercise:
  statement: 'Para atender 5.000 RPS se añaden dos réplicas de lectura asíncronas, que van dos segundos por detrás de la primaria. Un usuario reserva, abre «Mis reservas» y su cita no aparece. ¿Qué harías?'
  options:
    - {
        id: A,
        text: Espera fija de dos segundos en frontend.,
        why: 'El retraso varía. Dos segundos pueden quedarse cortos y, cuando sobran, el usuario espera para nada.',
      }
    - {
        id: B,
        text: Leer de la primaria después de escribir.,
        verdict: punto de partida,
        main: true,
        why: 'La primaria ya tiene la cita. Las lecturas que toleran cierto retraso siguen yendo a las réplicas.',
      }
    - {
        id: C,
        text: Eliminar réplicas.,
        why: 'La primaria vuelve a cargar con todas las lecturas, que es lo que se quería evitar.',
      }
    - {
        id: D,
        text: Replicación síncrona con garantías de visibilidad.,
        verdict: también correcta,
        why: 'Cada escritura tarda más, porque espera a las réplicas exigidas. Si solo se exige una de las dos, la cita puede faltar al leer de la otra.',
      }
    - {
        id: E,
        text: Más réplicas.,
        why: 'Hay más capacidad de lectura y las réplicas nuevas van igual de retrasadas.',
      }
concepts:
  - read-your-own-writes
  - replica-de-lectura
  - replicacion-asincrona
  - replicacion-sincrona
  - wal
  - remote-apply
technologies: [postgresql]
---

## La solución

B y D son correctas, y conviene empezar por B: después de reservar, el usuario lee de la primaria, que ya tiene su cita. Las lecturas que toleran cierto retraso, como el catálogo de servicios, siguen yendo a las réplicas.

```python {2}
def get_my_appointments(user_id):
    return primary_db.get_appointments(user_id)

def get_public_services():
    return replica_db.get_services()
```

El ejemplo usa la primaria en los endpoints críticos. También se pueden dirigir a ella todas las lecturas del usuario durante un tiempo después de escribir, aunque un plazo fijo es una heurística y no garantiza que la réplica se haya puesto al día. Para tener esa garantía hay que comprobar que la réplica ha alcanzado la posición del WAL, el registro de cambios de PostgreSQL, en la que está la escritura.

## Asíncrona o síncrona

En la replicación asíncrona, la primaria confirma la escritura sin esperar a las réplicas. Por eso las lecturas pueden ir con retraso y, si la primaria cae, un failover puede perder escrituras confirmadas que todavía no se habían replicado.

En la síncrona, la primaria espera la confirmación de las réplicas requeridas, y cada escritura tarda más. En un ejemplo hipotético, una escritura local de 20 ms que espera 100 ms a la réplica tarda 120 ms, seis veces lo que tardaría sola.

Esa confirmación tampoco asegura que el dato ya se pueda leer, porque la réplica puede haber recibido o persistido el WAL sin haberlo aplicado. En PostgreSQL, `remote_apply` hace que la primaria espere también a que lo apliquen. Solo vale para las réplicas síncronas requeridas: si se lee de otra, la cita puede faltar.

| Aspecto                 | Asíncrona y lectura primaria selectiva | Síncrona                            |
| ----------------------- | -------------------------------------- | ----------------------------------- |
| Latencia de escritura   | Menor                                  | Mayor, depende de la red            |
| Consistencia en lectura | Selectiva                              | Depende de réplicas y configuración |
| Fallo de réplica        | Puede seguir escribiendo               | Puede bloquear escrituras           |
