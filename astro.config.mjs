import { defineConfig, fontProviders } from 'astro/config'

// SITE_URL y BASE_PATH dependen del hosting: en GitHub Pages el sitio vive bajo /<repo>.
export default defineConfig({
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH ?? '/',
  build: { inlineStylesheets: 'always' },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Manrope',
      cssVariable: '--font-manrope',
      weights: ['300 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      // El CV usa pesos fijos: Chrome incrusta las fuentes variables como dibujos (Type 3)
      // y algunos lectores de currículum no extraen bien ese texto.
      provider: fontProviders.fontsource(),
      name: 'Lato',
      cssVariable: '--font-cv',
      weights: [400, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Arial', 'sans-serif'],
    },
  ],
})
