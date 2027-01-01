---
title: Sharding y Hot Shards
part: lecciones
order: 9
summary: Una sola foto viral satura un shard mientras los otros cinco tienen capacidad de sobra.
exercise:
  statement: 'Una red social de 30 millones de usuarios reparte sus datos en seis shards por user_id, y cada uno soporta 10.000 RPS. Una foto viral produce 16.000 consultas de metadatos por segundo en el shard 4, mientras los demás reciben 3.200, 4.100, 3.800, 3.900 y 2.900 RPS. ¿Qué harías primero?'
  options:
    - {
        id: A,
        text: Más shards.,
        why: 'Todas las lecturas de esa publicación siguen yendo a un solo shard.',
      }
    - {
        id: B,
        text: Redis para publicaciones populares.,
        verdict: primero,
        main: true,
        why: 'El shard 4 recibe una y otra vez las mismas lecturas, y esas lecturas se pueden cachear.',
      }
    - {
        id: C,
        text: Réplicas de lectura en el shard saturado.,
        verdict: complementaria,
        why: 'Reparte las lecturas del shard 4. Suele costar más que cachear una publicación y añade retraso de réplica.',
      }
    - {
        id: D,
        text: Cambiar la clave para repartir publicaciones de un usuario.,
        verdict: puede ayudar,
        why: 'Separa las publicaciones de un mismo usuario. Las lecturas de la foto viral siguen juntas.',
      }
    - {
        id: E,
        text: Imágenes en Object Storage con CDN.,
        verdict: complementaria,
        why: 'La CDN sirve la imagen. Las consultas de metadatos siguen llegando al shard.',
      }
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

Primero la B. El shard 4 se satura porque recibe una y otra vez las mismas lecturas, y esas lecturas se pueden cachear. Con un 90 % de hit ratio, los 16.000 RPS podrían bajar a 1.600. Redis tampoco es inmune: una publicación muy popular puede convertirse allí en una Hot Key.

La D puede ayudar a largo plazo, porque separa las publicaciones de un mismo usuario. No resuelve este caso: aunque la clave pase a ser `post_id`, una única publicación viral sigue estando en un único shard.

## Replicar o particionar

En la replicación, cada nodo guarda los mismos datos, lo que da capacidad de lectura y disponibilidad. En el sharding, cada nodo guarda solo una parte. Con 3 TB y tres nodos, replicarlo todo ocupa 9 TB; un sharding equilibrado y sin réplicas ocupa 3 TB. Se pueden combinar replicando cada shard.

## Cómo se reparten los datos

| Estrategia | Trade-off                                                                     |
| ---------- | ----------------------------------------------------------------------------- |
| Rango      | Consultas por rango sencillas; riesgo de concentrar carga.                    |
| Hash       | Reparte claves; las consultas por rango y el reequilibrado son más difíciles. |
| Geográfica | Menor latencia local; requisitos de residencia y distribución.                |

La forma más directa de repartir por hash es calcular el módulo:

```python {1}
shard_id = stable_hash(user_id) % number_of_shards
```

El hash tiene que ser estable, es decir, dar siempre el mismo resultado para la misma clave. El nativo de Python no sirve, porque para cadenas y bytes cambia entre procesos.

El módulo tiene otro inconveniente: al pasar de 6 a 7 shards, cerca del 86 % de las claves cambia de sitio. Para mover menos datos se usa hashing consistente, o se crean muchas particiones lógicas y se asignan a los shards.

También importa la clave elegida. Con `post_id` las publicaciones quedan más repartidas que con `user_id`, pero reunir todas las de un usuario puede obligar a preguntar a varios shards y juntar las respuestas, lo que se conoce como Scatter-Gather.

## CDN y Object Storage

Los shards guardan en SQL los metadatos de las publicaciones. Las imágenes y los vídeos van a un almacenamiento de objetos y se sirven desde la CDN más cercana al cliente. En total, un dato puede estar cacheado en el navegador, la CDN, la aplicación o Redis, la base de datos y el disco.
