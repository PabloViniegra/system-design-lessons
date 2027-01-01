---
title: Consenso y coordinación
part: arquitectura
order: 5
summary: Cómo elige un clúster una sola autoridad de escritura y cuántas caídas soporta.
---

## Leader Election

Para que dos nodos no acepten escrituras contradictorias, el clúster elige un líder, que es la única autoridad de escritura. Los demás nodos, los seguidores, mantienen una copia replicada del estado.

Los nodos se ponen de acuerdo mediante un algoritmo de consenso, como Raft, Paxos o Zab. Tecnologías como etcd, ZooKeeper y Consul usan alguno de ellos, según su implementación.

## Quorum mayoritario

Una decisión solo vale si la respalda la mayoría de los nodos, `floor(N/2) + 1`. Como no puede haber dos mayorías a la vez, tampoco puede haber dos decisiones contradictorias.

| Nodos | Quorum | Caídas toleradas |
| ----- | ------ | ---------------- |
| 3     | 2      | 1                |
| 5     | 3      | 2                |
| 7     | 4      | 3                |

Estas caídas se toleran siempre que los nodos restantes puedan comunicarse entre sí.

## Split Brain

Se produce cuando varias partes del sistema creen ser la autoridad, por ejemplo tras un corte de red. Se evita con consenso, quorums y leases, que dan la autoridad por un tiempo limitado. Cuando corresponde, se añaden fencing tokens para rechazar las escrituras de una autoridad que ya ha sido sustituida.
