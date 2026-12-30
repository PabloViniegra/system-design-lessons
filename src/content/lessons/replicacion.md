---
title: Replicación y Read Your Own Writes
part: lecciones
order: 7
pages: 10-11
summary: El usuario reserva, abre «Mis reservas» y su cita no está porque la réplica va con retraso.
exercise:
  statement: Con 5.000 RPS se añaden dos réplicas de lectura asíncronas. Tienen un retraso de dos segundos. El usuario reserva y en Mis reservas no aparece su cita.
  options:
    - { id: A, text: Espera fija de dos segundos en frontend. }
    - { id: B, text: Leer de la primaria después de escribir., verdict: punto de partida, chosen: true, main: true }
    - { id: C, text: Eliminar réplicas. }
    - { id: D, text: Replicación síncrona con garantías de visibilidad., verdict: también correcta, chosen: true }
    - { id: E, text: Más réplicas. }
  answer: Mi opcion seria B o D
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

Las dos son correctas, y B es el punto de partida. Hay varias formas de aplicarla: dirigir temporalmente las lecturas del usuario a la primaria, usar la primaria en los endpoints críticos o comprobar que la réplica alcanzó la posición WAL requerida. Un plazo fijo es una heurística, no una garantía.

```python {2}
def get_my_appointments(user_id):
    return primary_db.get_appointments(user_id)

def get_public_services():
    return replica_db.get_services()
```

## Asíncrona o síncrona

En la replicación asíncrona, la primaria confirma sin esperar a la réplica. En la síncrona espera la confirmación de las réplicas requeridas, aunque recibir o persistir el WAL no implica que el dato ya sea visible. PostgreSQL tiene `remote_apply` para esperar a que esas réplicas lo apliquen.

| Aspecto | Asíncrona y lectura primaria selectiva | Síncrona |
| --- | --- | --- |
| Latencia de escritura | Menor | Mayor, depende de la red |
| Consistencia en lectura | Selectiva | Depende de réplicas y configuración |
| Fallo de réplica | Puede seguir escribiendo | Puede bloquear escrituras |

En un ejemplo hipotético, una escritura local de 20 ms más 100 ms de espera de la réplica suma 120 ms: seis veces más.
