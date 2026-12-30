---
title: Almacenamiento y archivos
part: arquitectura
order: 7
summary: Cómo subir un archivo sin que todos sus bytes pasen por el backend.
technologies: [cloud-storage, aws, azure]
---

## Qué va en cada sitio

Los archivos van a Object Storage, como Google Cloud Storage, S3, Azure Blob, R2 o MinIO. En la base de datos se quedan sus metadatos, a quién pertenecen y quién puede acceder a ellos.

## Subida directa

El cliente puede subir el archivo directamente al almacenamiento, con una URL firmada y limitada que le da el backend. Así el backend no tiene que recibir y reenviar todos los bytes. Sirve para imágenes, vídeos, adjuntos, snapshots, exportaciones y archivos en general.

Que el archivo no pase por el backend no evita los controles: hay que validar cada subida y respetar los permisos también en la descarga.
