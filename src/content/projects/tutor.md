---
title: Tutor Raspberry Pi
order: 5
year: 2026
kind: Asistente con un modelo de lenguaje local
lead: Responde dudas de instalación, SSH y GPIO con un modelo que corre en el mismo computador.
role: Configuración del modelo e interfaz web
team: Proyecto individual
status: Funciona en local con Ollama
stack: [Ollama, Qwen, JavaScript]
repo: https://github.com/BorBP/Proyecto_RaspberryPi
---

## Qué hace

Es un chat para quienes parten con una Raspberry Pi. No necesita cuenta ni clave: una vez descargado el modelo, las preguntas no salen del computador.

## Decisiones

### Darle el material, no entrenarlo

Entrenar un modelo pide datos y equipos que no tenía. Escribí en su configuración un resumen de la documentación oficial, con la instrucción de citar de dónde sale cada respuesta y de decir cuándo no sabe.

### Cambiar una cosa a la vez

Hay cinco variantes del mismo modelo. Cada una mueve un solo parámetro respecto de la base; si moviera dos, no sabría cuál explica la diferencia.

## Qué falta

Publicar los resultados de comparar las variantes con las mismas preguntas.
