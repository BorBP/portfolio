// Imprime /cv del sitio ya construido en un PDF de una página.
//
//   bun run cv                                  versión pública, sin teléfono, en public/
//   CV_PHONE="+56 9 ..." CV_OUT=../CV.pdf bun run cv   versión para postular, fuera del repositorio
//
// Necesita un build previo con SITE_URL para que el PDF incluya la dirección del portfolio.
import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'

const PUBLIC_PDF = 'public/boris-baier-cv.pdf'
const phone = process.env.CV_PHONE
const out = process.env.CV_OUT ?? PUBLIC_PDF

if (phone && resolve(out).startsWith(`${process.cwd()}/`)) {
  console.error('La versión con teléfono no se guarda dentro del repositorio, que es público. Usa CV_OUT con otra carpeta.')
  process.exit(1)
}

// Astro admite un solo preview por proyecto: mismo puerto que las pruebas.
const port = 4329
const server = spawn('bun', ['run', 'preview', '--port', String(port)], { stdio: 'ignore' })

try {
  const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' })
  const page = await browser.newPage()
  for (let attempt = 0; ; attempt++) {
    try {
      await page.goto(`http://localhost:${port}/cv/`, { waitUntil: 'networkidle' })
      break
    } catch (error) {
      if (attempt > 20) throw error
      await new Promise((done) => setTimeout(done, 500))
    }
  }
  if (phone) {
    await page.locator('[data-phone]').evaluate((node, value) => {
      node.textContent = value
      node.hidden = false
    }, phone)
  }
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: false, tagged: true })
  await browser.close()
  console.log(out)
} finally {
  server.kill()
}
