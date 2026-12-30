---
title: Replicación y Read Your Own Writes
part: lecciones
order: 7
summary: El usuario reserva, abre «Mis reservas» y su cita no está porque la réplica va con retraso.
exercise:
  statement: Con 5.000 RPS se añaden dos réplicas de lectura asíncronas. Tienen un retraso de dos segundos. El usuario reserva y en Mis reservas no aparece su cita. ¿Qué harías?
  options:
    - { id: A, text: Espera fija de dos segundos en frontend., why: 'El retraso varía. Dos segundos pueden quedarse cortos y, cuando sobran, el usuario espera para nada.' }
    - { id: B, text: Leer de la primaria después de escribir., verdict: punto de partida, main: true }
    - { id: C, text: Eliminar réplicas., why: 'La primaria vuelve a cargar con todas las lecturas, que es lo que se quería evitar.' }
    - { id: D, text: Replicación síncrona con garantías de visibilidad., verdict: también correcta, why: 'Cada escritura tarda más, porque espera a las réplicas exigidas. Si solo se exige una de las dos, la cita puede faltar al leer de la otra.' }
    - { id: E, text: Más réplicas., why: 'Hay más capacidad de lectura y las réplicas nuevas van igual de retrasadas.' }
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

B y D son correctas, y B es el punto de partida. Hay varias formas de aplicarla: dirigir temporalmente las lecturas del usuario a la primaria, usar la primaria en los endpoints críticos o comprobar que la réplica alcanzó la posición WAL requerida. Un plazo fijo es una heurística, no una garantía.

```python {2}
def get_my_appointments(user_id):
    return primary_db.get_appointments(user_id)

def get_public_services():
    return replica_db.get_services()
```

## Asíncrona o síncrona

En la replicación asíncrona, la primaria confirma sin esperar a la réplica. En la síncrona espera la confirmación de las réplicas requeridas, aunque recibir o persistir el WAL no implica que el dato ya sea visible. PostgreSQL tiene `remote_apply` para esperar a que esas réplicas lo apliquen. Solo cubre las síncronas requeridas: si se lee de otra, el dato puede faltar.

Con réplicas asíncronas, además, un failover puede perder escrituras ya confirmadas que no se habían replicado.

| Aspecto | Asíncrona y lectura primaria selectiva | Síncrona |
| --- | --- | --- |
| Latencia de escritura | Menor | Mayor, depende de la red |
| Consistencia en lectura | Selectiva | Depende de réplicas y configuración |
| Fallo de réplica | Puede seguir escribiendo | Puede bloquear escrituras |

En un ejemplo hipotético, una escritura local de 20 ms más 100 ms de espera de la réplica suma 120 ms: seis veces más.
