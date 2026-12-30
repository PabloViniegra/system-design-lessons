---
title: Almacenamiento y archivos
part: arquitectura
order: 7
pages: '27'
summary: Cómo subir un archivo sin que todos sus bytes pasen por el backend.
technologies: [cloud-storage, aws, azure]
---

## Qué va en cada sitio

Los archivos van a Object Storage: Google Cloud Storage, S3, Azure Blob, R2 o MinIO. Los metadatos, la propiedad y los permisos se quedan en la base de datos.

Con la subida directa, el backend no tiene que recibir y reenviar todos los bytes. Sirve para imágenes, vídeos, archivos, adjuntos, snapshots y exportaciones.

Las subidas se validan y los controles de acceso se respetan también en la descarga.
