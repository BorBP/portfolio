---
title: Copiloto Digital
order: 4
year: 2026
kind: Aplicación de escritorio para restaurantes
lead: Atención, pedidos y cocina de un local en un solo programa. Si la red falla y un pedido se envía dos veces, la cocina recibe uno.
role: API, base de datos, permisos e integración
team: Tres personas
status: Candidato probado. Falta usarlo en un restaurante real
stack: [Fastify, PostgreSQL, Zod, Electron, React, Docker]
cover: ../../assets/projects/copiloto.png
coverAlt: Tablero de cocina de Copiloto Digital con un pedido de prueba en la columna Entregado
repo: https://github.com/BorBP/copiloto-digital
demo: https://copiloto-digital.vercel.app
---

## Qué hace

Una persona toma el pedido, lo revisa y lo confirma. Recién ahí aparece en la pantalla de cocina, que lo avanza hasta entregarlo. Lo hicimos entre tres: yo me encargué del servidor, la base de datos y la integración final, Fabián del escritorio y Sebastián de los canales y el asistente.

## Decisiones

### Un pedido, una clave

Cuando la conexión se corta, el programa no sabe si el pedido alcanzó a llegar y lo envía otra vez. Cada envío lleva una clave única. El servidor guarda la respuesta junto a esa clave: si la vuelve a ver, devuelve lo mismo sin crear nada. Si llega la misma clave con otros datos, la rechaza, porque eso ya no es un reintento.

### La cocina no ve borradores

Podía esconderlos en la pantalla, pero cualquiera con acceso a la API los habría visto igual. El permiso se revisa en el servidor, en cada consulta, según el rol de la persona.

### El precio lo pone el servidor

El escritorio envía qué productos y cuántos, nunca el total. Lo mismo vale para el asistente: puede sugerir un pedido, pero no fijar un precio ni confirmarlo.

### Cuatro ingresos a la vez

Revisar una contraseña es lento a propósito. En un ensayo, el servidor dejó pasar doce intentos simultáneos desde distintas direcciones. Ahora procesa cuatro y al resto le pide esperar.

## Cómo sé que funciona

Cada cambio pasa más de 200 pruebas unitarias y 130 de integración contra PostgreSQL antes de entrar. La última revisión de seguridad sumó 23 recorridos completos en el escritorio. También restauré un respaldo y comparé sus 22 tablas con el original.

## Qué falta

Un servidor propio para un local (la demo pública usa datos ficticios), las cuentas reales de mensajería y reparto, y probarlo con el personal de un local.
