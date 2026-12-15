---
title: GeoCattle
order: 2
year: 2026
kind: Proyecto de título, supervisión de ganado con collares GPS
lead: Muestra dónde está el ganado y sigue funcionando en el campo aunque se corte internet. La web consulta y propone cambios sin exponer la base del predio.
role: Modo espejo, API, reportes y registro de collares por USB
team: Dos personas (más del 80% de los commits son míos)
status: Prototipo funcional con ensayo físico LoRa P2P y suite QA en PostGIS
stack: [FastAPI, PostgreSQL, PostGIS, React, TypeScript, Leaflet, Docker]
cover: ../../assets/projects/geocattle.png
coverAlt: Panel de dueño de GeoCattle con resumen de animales, mapa del predio en OpenStreetMap y menú de sectores, collares y alertas
repo: https://github.com/BorBP/GeoCattle
demo: https://geocattle.vercel.app
---

## Qué hace

Administra varios predios con roles por membresía, fichas sanitarias, reportes del rebaño y telemetría de collares GPS y sensores. Funciona tanto en un computador local conectado por USB a placas LoRa en el campo como desde una réplica web accesible por internet.

Es mi proyecto de título y lo hicimos entre dos. Fabián partió el proyecto y diseñó el modelo de datos, de donde vienen las tres primeras decisiones de abajo. Yo hice el modo espejo, los reportes en Excel y CSV, el registro de collares por USB y buena parte de la API y la interfaz.

## Decisiones

### Un collar no puede estar en dos animales a la vez

La historia de collares y potreros guarda intervalos de vigencia semiabiertos `[valid_from, valid_to)`. En lugar de confiar en validaciones de aplicación bajo concurrencia, la tabla usa índices `EXCLUDE USING gist` con la extensión `btree_gist` sobre el rango temporal de cada collar, cada animal y cada asignación de pastoreo. Si se intenta abrir una asignación nueva sin cerrar la anterior, PostgreSQL la rechaza en la transacción.

### Aislamiento entre predios dentro de las llaves foráneas

Todas las relaciones críticas arrastran `farm_id` en llaves foráneas compuestas, por ejemplo `(animal_id, farm_id)` y `(device_id, farm_id)`. Así, aunque un identificador llegue manipulado en una solicitud, la base de datos impide cruzar un bovino de un predio con un collar o una geocerca de otro.

### El usuario de la aplicación no puede borrar la historia

La API y el worker se conectan con el rol restringido `geocattle_app`, sin privilegios de superusuario ni creación de bases. Sobre tablas históricas como telemetría, auditoría, eventos sanitarios y decisiones de cambio, el migrador revoca `UPDATE` y `DELETE` y deja triggers de inmutabilidad en la base.

### Modo espejo: el PC del campo manda

En terreno la conexión puede fallar, así que la instalación principal vive en el PC del predio y publica sus tablas por replicación lógica hacia una réplica web. En la réplica, `geocattle_app` conserva solo `SELECT` sobre las tablas replicadas: cualquier escritura estructural responde que el cambio se registra en el campo, mientras que las propuestas remotas declaradas con `@mirror_write` se encolan en `mirror_outbox` con clave de idempotencia hasta que el PC del predio las aplica y devuelve el resultado.

### Captura LoRa tolerante a cortes

Los adaptadores leen tramas CSV V4 y JSON V5 desde placas LilyGO T3 por USB o desde MQTT/ChirpStack, deduplican por dispositivo, sesión y secuencia, y guardan los paquetes en una cola local SQLite para reintentar ante cortes de red o reinicios de la API.

## Cómo sé que funciona

La suite del backend valida reglas de dominio, permisos por predio, aislamiento en modo espejo e idempotencia contra PostgreSQL 16 con PostGIS 3.6, y los contratos de adaptadores cubren colas USB, LoRa y recuperación ante cortes. El 10 de noviembre se verificó la recepción física por repetidores y la persistencia de lotes en el prototipo local.

## Qué falta

Validación extendida en terreno con múltiples collares, calibración final de autonomía y reglas preventivas de temperatura y actividad, y completar la validación física del perfil LoRaWAN.
