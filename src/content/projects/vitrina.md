---
title: Vitrina Araucanía
order: 1
year: 2026
kind: Prototipo de marketplace de artesanía
lead: Los locales del Mercado Municipal de Temuco en internet. Una compra en dos locales se divide sola en dos pedidos.
role: Arquitectura del catálogo, reglas de compra y rediseño visual
status: Prototipo con locales, pagos y ventas de muestra
stack: [Next.js, Supabase, TypeScript, Tailwind CSS, Vitest]
cover: ../../assets/projects/vitrina.png
coverAlt: Portada de Vitrina Araucanía con una foto de un puesto de cestería del mercado de Temuco
repo: https://github.com/BorBP/vitrina-araucania-digital
demo: https://vitrina-araucania.vercel.app
---

## Qué hace

Cada local tiene su historia, su número y su catálogo. Quien compra usa un solo carro; quien vende recibe solo lo suyo, con su propio despacho.

## Decisiones

### Dos tiendas con la misma puerta

El prototipo funciona con una base de datos real o con datos en memoria para mostrarlo. Antes, la API preguntaba en cada función cuál de las dos usaba. Definí una sola interfaz con dos implementaciones y eliminé cerca de 22 de esas preguntas.

### Las reglas de compra viven en un lugar

El costo de despacho, la comisión y los límites del carro estaban repetidos en varios archivos. Los junté en uno. La base de datos necesita su propia copia, así que una prueba compara ambas y falla si una cambia sin la otra.

### No cobrar dos veces

Si alguien presiona comprar y la página no responde, va a presionar de nuevo. El carro reutiliza el mismo identificador mientras la compra no cambie, y el servidor lo reconoce.

## Cómo sé que funciona

Dejé 83 pruebas unitarias. Algunas ejecutan el código SQL real dentro de la prueba y lo comparan con el de TypeScript.

## Qué falta

Que lo usen artesanos reales. Hoy es una [demo pública](https://vitrina-araucania.vercel.app) y los locales, las ventas y los pagos son de muestra.
