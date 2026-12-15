// Imprime /cv del sitio ya construido en public/boris-baier-cv.pdf.
// Uso: bun run build && bun run cv
import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'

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
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  }
  await page.pdf({ path: 'public/boris-baier-cv.pdf', format: 'A4', preferCSSPageSize: true, printBackground: false })
  await browser.close()
  console.log('public/boris-baier-cv.pdf')
} finally {
  server.kill()
}
