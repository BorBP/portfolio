import { profile } from './profile'

/**
 * Contenido del CV, separado del sitio: aquí cada viñeta dice qué hizo Boris y con qué resultado.
 * Los conteos de pruebas salen de la integración continua de cada repositorio en diciembre de 2026.
 * Antes de cambiar uno, vuelve a comprobarlo.
 */
export const cv = {
  name: 'Boris Baier Pichun',
  headline: 'Desarrollador Full Stack, estudiante de Ingeniería en Informática',
  location: profile.city,
  summary:
    'Estudiante de Ingeniería en Informática en INACAP, con cuatro proyectos full stack entre 2025 y 2026. Trabajo sobre todo en backend: APIs con FastAPI, Fastify y Django, bases de datos PostgreSQL y acceso por rol. Busco práctica profesional o un puesto trainee.',
  education: {
    title: 'Ingeniería en Informática',
    place: 'INACAP Temuco',
    period: '2023 - en curso',
    courses:
      'Especializaciones INACAP (2024): Desarrollador Full Stack, Diseño y Gestión de Base de Datos, Diseño Ágil de Sistemas, Desarrollo de Aplicaciones Básicas y Soporte Computacional.',
  },
  projects: [
    {
      name: 'GeoCattle',
      kind: 'proyecto de título, supervisión de ganado con collares GPS (equipo de 2)',
      period: 'oct. 2026 - dic. 2026',
      link: 'https://github.com/BorBP/GeoCattle',
      bullets: [
        'Desarrollé el modo espejo: el computador del campo publica sus datos en la web y los cambios hechos a distancia esperan en una cola hasta que los aplica.',
        'Agregué el registro de collares por USB y los reportes del predio en Excel y CSV.',
        'Escribí más del 80 % de los commits. El backend corre más de 300 pruebas en integración continua.',
      ],
      stack: 'Python, FastAPI, PostgreSQL, PostGIS, React, TypeScript, Docker',
    },
    {
      name: 'Copiloto Digital',
      kind: 'pedidos y cocina para restaurantes (equipo de 3)',
      period: 'oct. 2026 - dic. 2026',
      link: 'https://github.com/BorBP/copiloto-digital',
      bullets: [
        'Construí la API y la base de datos: sesiones, roles, catálogo, pedidos y estados de cocina.',
        'Evité pedidos duplicados con claves de idempotencia: si se corta la red, el reintento devuelve el mismo pedido.',
        'Corregí cinco hallazgos de seguridad. El proyecto corre más de 300 pruebas en integración continua.',
      ],
      stack: 'TypeScript, Node.js, Fastify, PostgreSQL, Zod, Docker',
    },
    {
      name: 'Vitrina Araucanía',
      kind: 'prototipo de marketplace de artesanía',
      period: 'nov. 2026 - dic. 2026',
      link: 'https://vitrina-araucania.vercel.app',
      bullets: [
        'Reorganicé la API para funcionar igual con Supabase o con datos en memoria, detrás de una sola interfaz.',
        'Reuní las reglas de compra en un solo módulo y comparé el SQL con TypeScript en una suite de 83 pruebas.',
      ],
      stack: 'Next.js, React, TypeScript, Supabase, Tailwind CSS, Vitest',
    },
    {
      name: 'Camport',
      kind: 'monitoreo de ganado en tiempo real',
      period: 'nov. 2025 - dic. 2026',
      link: 'https://github.com/BorBP/Proyecto-Integrado-Camport',
      bullets: [
        'Desarrollé un mapa en vivo que avisa cuando un animal sale del perímetro o tiene signos vitales fuera de rango.',
        'Agregué permisos por rol y autenticación de WebSocket, con 53 pruebas y 92 % de cobertura en el backend.',
      ],
      stack: 'Python, Django, Channels, React, Leaflet, SQLite',
    },
  ],
  skills: [
    { area: 'Lenguajes', items: 'Python, TypeScript, JavaScript, SQL' },
    { area: 'Backend', items: 'FastAPI, Fastify, Django, Node.js, APIs REST, WebSocket' },
    { area: 'Bases de datos', items: 'PostgreSQL, PostGIS, Supabase, SQLite' },
    { area: 'Frontend', items: 'React, Next.js, Tailwind CSS, Leaflet' },
    { area: 'Herramientas', items: 'Git, GitHub Actions, Docker, Vitest' },
    { area: 'Idiomas', items: 'Español, inglés básico' },
  ],
  activities: [
    {
      title: 'Clínica del PC, INACAP',
      period: '2023',
      detail: 'Diagnóstico y reparación de computadores para familias y comunidades.',
    },
    {
      title: 'Innovación y Emprendimiento, INACAP',
      period: '2025',
      detail: 'Producto mínimo viable en equipo interdisciplinario.',
    },
  ],
} as const
