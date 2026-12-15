export const profile = {
  name: 'Boris Baier',
  role: 'Desarrollador full stack',
  city: 'Temuco, Chile',
  title: 'Boris Baier, desarrollador full stack en Temuco',
  description:
    'Portfolio de Boris Baier, estudiante de Ingeniería en Informática en INACAP Temuco. Proyectos con Fastify, FastAPI, Django, PostgreSQL/PostGIS y React.',
  email: 'boris.baier@inacapmail.cl',
  github: 'https://github.com/BorBP',
  linkedin: 'https://www.linkedin.com/in/boris-baier',
  cv: '/boris-baier-cv.pdf',
} as const

export const navigation = [
  { label: 'Proyectos', hash: '#proyectos' },
  { label: 'Sobre mí', hash: '#sobre-mi' },
  { label: 'Formación', hash: '#formacion' },
] as const

export const about =
  'Me interesa la parte que no se ve: que un pedido no se duplique, que cada persona acceda solo a lo suyo y que el precio lo ponga el servidor. Después me ocupo de que se entienda en la pantalla.'

export const education = [
  {
    period: '2023 a hoy',
    title: 'Ingeniería en Informática',
    detail: 'INACAP Temuco.',
  },
  {
    period: '2025',
    title: 'Innovación y Emprendimiento',
    detail: 'Asignatura práctica en equipo, con encargos del entorno. INACAP.',
  },
  {
    period: '2024',
    title: 'Cinco especializaciones',
    detail:
      'Desarrollo full stack, aplicaciones básicas, diseño ágil de sistemas, bases de datos y soporte computacional. INACAP.',
  },
  {
    period: '2023',
    title: 'Clínica del PC',
    detail: 'Reparación de computadores para familias y comunidades. INACAP.',
  },
] as const

export const credits = [
  {
    subject: 'Foto de portada. Se modificaron el cielo, el color y el encuadre; el resultado se comparte con la misma licencia',
    author: 'Delahimalaya-alosandes',
    source:
      'https://commons.wikimedia.org/wiki/File:Volcano_Llaima_with_Lake_Conguill%C3%ADo,_Conguill%C3%ADo_National_Park.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es',
  },
  {
    subject: 'Manta en Vitrina Araucanía, recortada',
    author: 'Pontificia Universidad Católica de Chile',
    source: 'https://commons.wikimedia.org/wiki/File:Artesania_Chilena_-_Manta_Mapuche.jpg',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/deed.es',
  },
  {
    subject: 'Jarrón en Vitrina Araucanía, recortado',
    author: 'Sfs90',
    source: 'https://commons.wikimedia.org/wiki/File:Cacharro_de_greda_de_Puerto_Ingeniero_Iba%C3%B1ez.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es',
  },
  {
    subject: 'Mercado en la captura de Vitrina Araucanía, recortada',
    author: 'MUJER CHILENA',
    source:
      'https://commons.wikimedia.org/wiki/File:Artesan%C3%ADa_en_el_mercado_de_Temuco_(2150133188).jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/deed.es',
  },
  {
    subject: 'Mapas en las capturas de Camport y GeoCattle',
    author: 'colaboradores de OpenStreetMap',
    source: 'https://www.openstreetmap.org/copyright',
    license: 'ODbL',
    licenseUrl: 'https://opendatacommons.org/licenses/odbl/',
  },
] as const
