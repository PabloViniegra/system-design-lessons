---
title: Sharding y Hot Shards
part: lecciones
order: 9
summary: Una sola foto viral satura un shard mientras los otros cinco tienen capacidad de sobra.
exercise:
  statement: Red social de 30 millones de usuarios, seis shards por user_id, cada uno soporta 10.000 RPS. Una foto viral produce 16.000 consultas de metadatos por segundo en el shard 4. Los restantes reciben 3.200, 4.100, 3.800, 3.900 y 2.900 RPS. ¿Qué harías primero?
  options:
    - { id: A, text: Más shards., why: 'Todas las lecturas de esa publicación siguen yendo a un solo shard.' }
    - { id: B, text: Redis para publicaciones populares., verdict: primero, main: true }
    - { id: C, text: Réplicas de lectura en shard saturado., verdict: complementaria, why: 'Reparte las lecturas del shard 4. Suele costar más que cachear una publicación y añade retraso de réplica.' }
    - { id: D, text: Cambiar clave para repartir publicaciones de un usuario., verdict: puede ayudar, why: 'Separa las publicaciones de un mismo usuario. Las lecturas de la foto viral siguen juntas.' }
    - { id: E, text: Imágenes en Object Storage con CDN., verdict: complementaria, why: 'La CDN sirve la imagen. Las consultas de metadatos siguen llegando al shard.' }
concepts:
  - sharding
  - replicacion
  - hot-shard
  - hot-key
  - hit-ratio
  - hash-estable
  - scatter-gather
  - object-storage
  - cdn
technologies: [redis]
---

## La solución

Primero B. Con un 90 % de hit ratio, los 16.000 RPS podrían bajar a 1.600, siempre que sean cacheables. D puede ayudar en la estructura, pero una única publicación viral sigue concentrada aunque la clave pase a ser `post_id`. Redis también puede sufrir una Hot Key.

## Replicar o particionar

En la replicación, cada nodo guarda los mismos datos; sirve para lecturas y disponibilidad. En el sharding, cada nodo guarda un subconjunto. Con 3 TB y tres nodos, la replicación completa ocupa 9 TB y un sharding equilibrado sin réplicas, 3 TB. Se pueden combinar.

| Estrategia | Trade-off |
| --- | --- |
| Rango | Consultas por rango sencillas; riesgo de concentrar carga. |
| Hash | Reparte claves; las consultas por rango y el reequilibrado son más difíciles. |
| Geográfica | Menor latencia local; requisitos de residencia y distribución. |

```python {1}
shard_id = stable_hash(user_id) % number_of_shards
```

El hash tiene que ser estable, y el nativo de Python cambia entre procesos para cadenas y bytes. Con el módulo, además, pasar de 6 a 7 shards mueve cerca del 86 % de las claves; por eso se usan hashing consistente o muchas particiones lógicas asignadas a shards. Pasar de `user_id` a `post_id` distribuye las publicaciones, pero consultar todas las de un usuario puede requerir Scatter-Gather.

## CDN y Object Storage

Los metadatos de las publicaciones van en SQL; las imágenes y los vídeos, en almacenamiento de objetos, servidos desde la CDN cercana al cliente. Las capas de caché son navegador, CDN, aplicación o Redis, base de datos y disco.
