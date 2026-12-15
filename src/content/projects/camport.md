---
title: Camport
order: 3
year: 2025
kind: Monitoreo de ganado en tiempo real
lead: Un mapa que muestra dónde está cada animal, su temperatura y su pulso, y avisa cuando uno sale del cerco.
role: Servidor, mapa, permisos y simulador
team: La primera versión fue en equipo. Los cambios de esta son míos
status: Funciona con collares simulados
stack: [Django, Channels, React, Vite, Leaflet, SQLite]
cover: ../../assets/projects/camport.png
coverAlt: Mapa de Camport con cinco animales dentro de un perímetro y sus signos vitales en una lista
repo: https://github.com/BorBP/Proyecto-Integrado-Camport
demo: https://camport-demo.vercel.app
---

## Qué hace

Cada collar envía su posición, temperatura y pulso. El servidor guarda la lectura, la compara con el perímetro y los valores normales, y la reparte a los mapas abiertos sin recargar la página.

## Decisiones

### Avisar una vez, no cien

Un animal fuera del cerco sigue fuera en la lectura siguiente. Sin límite, el mismo problema generaría un aviso cada pocos segundos. Después de avisar, el sistema espera antes de repetir: 30 segundos para el perímetro y 40 para los signos vitales.

### La credencial no va en la dirección

El navegador no deja agregar una cabecera de autorización a un WebSocket. La salida fácil es poner la credencial en la URL, pero las URL quedan escritas en los registros del servidor. La envío en el subprotocolo de la conexión y se valida antes de aceptarla.

### El simulador no es administrador

Necesita una sola cosa: agregar lecturas. Tiene una cuenta con ese único permiso, así que si su clave se filtra no sirve para ver usuarios ni borrar datos.

## Qué cambié después

La primera versión aceptaba conexiones sin identificar a nadie y tenía la clave secreta escrita en el código. En diciembre de 2026 actualicé el servidor a Django 5.2, migré la interfaz a Vite, moví la configuración fuera del código, cerré los permisos por rol y agregué 53 pruebas de backend con 92% de cobertura bajo integración continua.

## Qué falta

Collares reales. El simulador permite probar las reglas, no la señal ni la batería en un predio.
