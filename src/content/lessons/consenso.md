---
title: Consenso y coordinación
part: arquitectura
order: 5
summary: Cómo elige un clúster una sola autoridad de escritura y cuántas caídas soporta.
---

## Leader Election

El clúster elige una autoridad de escritura y los seguidores mantienen el estado replicado. Raft, Paxos y Zab son protocolos o algoritmos de consenso; aparecen en tecnologías como etcd, ZooKeeper y Consul, según su implementación.

## Quorum mayoritario

`floor(N/2) + 1`

| Nodos | Quorum | Caídas toleradas |
| --- | --- | --- |
| 3 | 2 | 1 |
| 5 | 3 | 2 |
| 7 | 4 | 3 |

Se toleran esas caídas siempre que los nodos restantes puedan comunicarse entre sí.

## Split Brain

Ocurre cuando varias partes del sistema creen ser la autoridad. Se evita con consenso, quorums, leases y, cuando corresponde, fencing tokens que limitan las escrituras de una autoridad obsoleta.
