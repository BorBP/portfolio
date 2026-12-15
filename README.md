# Portfolio de Boris Baier

Sitio personal hecho con [Astro](https://astro.build). Sale como HTML estático. El JavaScript se limita a las cinco demos de los proyectos y al pasto del pie de página, que se corta con el cursor.

## Desarrollo

Requiere Node.js 22.23 o superior y [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

| Comando | Qué hace |
| --- | --- |
| `bun run build` | Revisa tipos y genera `dist/` |
| `bun run preview` | Sirve `dist/` |
| `bun run test` | Pruebas unitarias con Vitest |
| `bun run test:e2e` | Pruebas en Chrome con Playwright y axe, en cuatro anchos. Necesita un `build` previo |
| `bun run cv` | Imprime `/cv` en `public/boris-baier-cv.pdf`. Necesita un `build` previo |

## Cambiar el contenido

- Datos personales, formación y créditos: `src/data/profile.ts`.
- Proyectos: un Markdown por proyecto en `src/content/projects/`. El cuerpo es el caso de estudio que se publica en `/proyectos/<id>/`. El esquema está en `src/lib/project-schema.ts` y el build falla si falta un campo.
- Un proyecto con `privateRepo: true` no puede llevar enlace a su código.
- La lista de herramientas de "Sobre mí" sale del campo `stack` de cada proyecto.
- CV: `src/data/cv.ts`. Cada viñeta dice qué hizo Boris y con qué resultado; los conteos de pruebas se comprueban en la integración continua de cada repositorio antes de cambiarlos.
- Después de cambiar datos que aparecen en el CV, vuelve a correr `bun run build && bun run cv`.

## Demos

Cada demo recrea una regla real del proyecto y la regla vive en `src/lib`, con pruebas en `tests/unit`:

| Proyecto | Regla | Archivo |
| --- | --- | --- |
| Copiloto Digital | Un reintento con la misma clave no crea otro pedido | `src/lib/kitchen.ts` |
| GeoCattle | Exclusión temporal `btree_gist` en collares y cerco de escritura del modo espejo | `src/lib/geocattle.ts` |
| Camport | Aviso al salir del cerco, sin repetirlo antes de 30 segundos | `src/lib/fence.ts`, `src/lib/alerts.ts` |
| Vitrina Araucanía | Un pedido por local; despacho gratis desde $45.000 | `src/lib/market.ts` |
| Tutor Raspberry Pi | Cada variante cambia un solo parámetro | `src/lib/dials.ts` |

## Publicar

El sitio está en Vercel, en el proyecto `boris-baier`, conectado a este repositorio:

- Cada push a `main` publica en https://boris-baier.vercel.app.
- Cada pull request recibe una vista previa con su propia URL.
- La configuración del build y las cabeceras de caché están en `vercel.json`.

| Variable | Uso |
| --- | --- |
| `SITE_URL` | Dirección final. Activa la URL canónica y la imagen para compartir. En Vercel vale `https://boris-baier.vercel.app` |
| `BASE_PATH` | Subcarpeta, solo si el sitio se sirve bajo una ruta como `/portfolio` |

El PDF del CV se genera en local y se versiona. Si cambian los datos del CV:

```bash
SITE_URL=https://boris-baier.vercel.app bun run build && bun run cv
```

La versión pública no lleva teléfono. Para postular, imprime otra con teléfono fuera del repositorio:

```bash
CV_PHONE="+56 9 ..." CV_OUT=../CV-Boris-Baier.pdf bun run cv
```

## Créditos

El detalle está en `/creditos/` y en `src/data/profile.ts`.

- La foto de portada parte de [Volcano Llaima with Lake Conguillío](https://commons.wikimedia.org/wiki/File:Volcano_Llaima_with_Lake_Conguill%C3%ADo,_Conguill%C3%ADo_National_Park.jpg), de Delahimalaya-alosandes, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Se separó en dos capas y se cambiaron el cielo, el color y el encuadre. Esas imágenes (`src/assets/hero/`, `src/assets/share.jpg`) se comparten con la misma licencia CC BY-SA 4.0.
- Las piezas y la captura de Vitrina Araucanía usan fotos de Wikimedia Commons con licencias CC BY y CC BY-SA, listadas en `/creditos/`.
- Mapa en la captura de Camport y GeoCattle: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright).
- Tipografía: [Manrope](https://github.com/googlefonts/manrope), licencia OFL.
