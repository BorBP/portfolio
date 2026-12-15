import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const PAGES = ['/', '/proyectos/vitrina/', '/proyectos/geocattle/', '/proyectos/camport/', '/proyectos/copiloto/', '/proyectos/tutor/', '/cv/', '/creditos/']

const luminance = (r: number, g: number, b: number) => {
  const channel = (value: number) => {
    const c = value / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

async function decode(page: Page, png: Buffer): Promise<number[]> {
  return page.evaluate(async (data) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
    const canvas = new OffscreenCanvas(image.width, image.height)
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    return [...context.getImageData(0, 0, image.width, image.height).data]
  }, png.toString('base64'))
}

/**
 * Contraste del peor 2% del fondo justo debajo de las letras. Se pinta el texto de magenta
 * para saber qué píxeles ocupa y se compara con el mismo recorte con el texto oculto.
 */
async function backdropContrast(page: Page, selector: string, hide: string[] = []): Promise<number> {
  const box = await page.locator(selector).evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    const rect = range.getBoundingClientRect()
    return { x: rect.x, y: Math.max(0, rect.y), width: rect.width, height: rect.height }
  })
  const hidden = hide.map((s) => `${s}{visibility:hidden!important}`).join(' ')
  const shoot = async (color: string) => {
    const style = await page.addStyleTag({ content: `${selector}{color:${color}!important} ${hidden}` })
    const png = await page.screenshot({ clip: box })
    await style.evaluate((node) => (node as Element).remove())
    return decode(page, png)
  }
  const glyphs = await shoot('#ff00ff')
  const backdrop = await shoot('transparent')
  const text = luminance(0xf3, 0xf5, 0xee)
  const ratios: number[] = []
  for (let i = 0; i < backdrop.length; i += 4) {
    const isGlyph = glyphs[i] === 255 && glyphs[i + 1] === 0 && glyphs[i + 2] === 255
    if (isGlyph) ratios.push((text + 0.05) / (luminance(backdrop[i]!, backdrop[i + 1]!, backdrop[i + 2]!) + 0.05))
  }
  ratios.sort((a, b) => a - b)
  return ratios[Math.floor(ratios.length * 0.02)]!
}

test('loads without console errors or horizontal overflow', async ({ page }) => {
  for (const path of PAGES) {
    const errors: string[] = []
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(path, { waitUntil: 'networkidle' })
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }))
    expect(scroll, path).toBeLessThanOrEqual(client)
    expect(errors, path).toEqual([])
    page.removeAllListeners('console')
    page.removeAllListeners('pageerror')
  }
})

test('has no accessibility violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const path of PAGES) {
    await page.goto(path)
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations, path).toEqual([])
  }
})

test('the hero text stays readable over the photo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'networkidle' })
  const ratios = {
    role: await backdropContrast(page, '#inicio .role'),
    intro: await backdropContrast(page, '#inicio .intro p'),
    // El nombre es texto grande; se mide contra el cielo, sin los árboles que lo tapan a propósito.
    name: await backdropContrast(page, '#inicio .name', ['#inicio .trees']),
  }
  console.log(JSON.stringify(ratios))
  expect(ratios.role).toBeGreaterThanOrEqual(4.5)
  expect(ratios.intro).toBeGreaterThanOrEqual(4.5)
  expect(ratios.name).toBeGreaterThanOrEqual(3)
  expect(await backdropContrast(page, '#inicio .intro ul')).toBeGreaterThanOrEqual(4.5)
  expect(await backdropContrast(page, '#inicio .quiet')).toBeGreaterThanOrEqual(4.5)
})

test('every internal link and anchor leads somewhere', async ({ page, request }) => {
  await page.goto('/')
  const hrefs = await page.locator('a[href]').evaluateAll((links) => links.map((link) => link.getAttribute('href')!))
  const internal = [...new Set(hrefs.filter((href) => href.startsWith('/') || href.startsWith('#')))]
  expect(internal.length).toBeGreaterThan(5)
  for (const href of internal) {
    const [path, hash] = href.split('#')
    if (path) expect((await request.get(path)).status(), href).toBe(200)
    if (hash) await expect(page.locator(`#${hash}`), href).toHaveCount(1)
  }
})

test('private projects never link to their repository', async ({ page }) => {
  await page.goto('/')
  const privateProjects = page.locator('article', { hasText: 'Repositorio privado' })
  await expect(privateProjects).toHaveCount(0)
  await expect(privateProjects.locator('a[href*="github.com"]')).toHaveCount(0)
})

test('projects with a live demo link to it from the list and from the case', async ({ page }) => {
  const demos = {
    vitrina: 'https://vitrina-araucania.vercel.app',
    geocattle: 'https://geocattle.vercel.app',
    camport: 'https://camport-demo.vercel.app',
    copiloto: 'https://copiloto-digital.vercel.app',
  }
  await page.goto('/')
  await expect(page.getByRole('link', { name: /^Probar la demo/ })).toHaveCount(Object.keys(demos).length)
  for (const [id, url] of Object.entries(demos)) {
    await page.goto('/')
    await expect(page.locator(`article a[href="${url}"]`)).toHaveCount(1)
    await page.goto(`/proyectos/${id}/`)
    await expect(page.locator('dl').getByRole('link', { name: 'Probar la demo' })).toHaveAttribute('href', url)
  }
})

test('the skip link is the first stop and moves focus to the content', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#contenido')).toBeFocused()
})

test('the kitchen keeps one order no matter how many times it is sent', async ({ page }) => {
  await page.goto('/')
  const kitchen = page.locator('[data-kitchen]')
  const send = kitchen.getByRole('button', { name: 'Enviar otra vez' })
  await send.click()
  await send.click()
  await expect(kitchen.locator('[data-requests]')).toHaveText('3')
  await expect(kitchen.locator('[data-orders]')).toHaveText('1')
  await expect(kitchen.getByRole('status')).toContainText('Envío 3 del pedido 1')
  await kitchen.getByRole('button', { name: 'Nuevo pedido' }).click()
  await expect(kitchen.locator('[data-orders]')).toHaveText('2')
  await expect(kitchen.locator('[data-ticket]:visible')).toHaveCount(2)
})

test('an animal moved out of the fence raises one alert', async ({ page }) => {
  await page.goto('/')
  const herd = page.locator('[data-herd]')
  const horse = herd.getByRole('button', { name: /EQUINO-001/ })
  await horse.focus()
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowUp')
  await expect(horse).toHaveAccessibleName('EQUINO-001, fuera del cerco')
  await expect(herd.locator('[data-log] li').first()).toHaveText('EQUINO-001 salió del cerco. Se envió un aviso.')
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowDown')
  await expect(herd.locator('[data-log] li').first()).toHaveText('EQUINO-001 volvió al cerco.')
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowUp')
  await expect(herd.locator('[data-log] li').first()).toContainText('no se repite hasta pasar 30 segundos')
})

test('a cart with pieces from two stalls makes two orders with their own shipping', async ({ page }) => {
  await page.goto('/')
  const stalls = page.locator('[data-stalls]')
  const manta = stalls.getByRole('region', { name: 'Local Hebra del Bosque' })
  await expect(manta.locator('[data-shipping]')).toHaveText('$3.990')
  await manta.getByRole('button', { name: 'Agregar una Manta Pewén' }).click()
  await expect(manta.locator('[data-total]')).toHaveText('$65.800')
  await expect(manta.locator('[data-shipping]')).toHaveText('$0')
  await stalls.getByRole('button', { name: 'Quitar una Jarrón Volcán' }).click()
  await expect(stalls.locator('[data-summary]')).toContainText('Un carro, un pedido')
})

test('the geocattle demo enforces btree_gist intervals and the mirror write fence', async ({ page }) => {
  await page.goto('/')
  const demo = page.locator('[data-geocattle]')
  await demo.getByRole('button', { name: 'Asignar a VAL-09-02 sin cerrar' }).click()
  await expect(demo.getByRole('status')).toContainText('409')
  await expect(demo.locator('[data-conflict="true"]')).toHaveCount(1)

  await demo.getByRole('button', { name: 'Cerrar a las 12:00 y reasignar' }).click()
  await expect(demo.getByRole('status')).toContainText('201')
  await expect(demo.locator('[data-spans] li')).toHaveCount(2)

  await demo.getByText('Réplica web').click()
  await demo.getByRole('button', { name: 'Reiniciar' }).click()
  await demo.getByRole('button', { name: 'Cerrar a las 12:00 y reasignar' }).click()
  await expect(demo.getByRole('status')).toContainText('403')

  await demo.getByRole('button', { name: 'Enviar propuesta sanitaria' }).click()
  await expect(demo.getByRole('status')).toContainText('202')
  await expect(demo.locator('[data-outbox]')).toHaveText('1')
})

test('each variant of the tutor turns exactly one dial', async ({ page }) => {
  await page.goto('/')
  const dials = page.locator('[data-dials]')
  await expect(dials.locator('[data-changed]')).toHaveCount(0)
  await dials.getByText('Más corto').click()
  await expect(dials.locator('[data-changed]')).toHaveCount(1)
  await expect(dials.locator('[data-param="num_predict"] [data-value]')).toHaveText('150')
})

test('the pointer mows the grass over the closing word', async ({ page }) => {
  await page.goto('/')
  const canvas = page.locator('[data-meadow]')
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))

  // Cuenta píxeles pintados en una franja del borde izquierdo, donde el pasto es más alto.
  const painted = () =>
    canvas.evaluate((element: HTMLCanvasElement) => {
      const { width, height } = element
      const { data } = element.getContext('2d')!.getImageData(0, 0, width * 0.15, height * 0.75)
      return data.filter((value, index) => index % 4 === 3 && value > 0).length
    })

  const before = await painted()
  const box = (await canvas.boundingBox())!
  await page.mouse.move(box.x + 2, box.y + box.height * 0.9)
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.9, { steps: 12 })
  await expect.poll(painted).toBeLessThan(before * 0.5)
})

test('the CV downloads as a one-page PDF', async ({ request }) => {
  const response = await request.get('/boris-baier-cv.pdf')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('pdf')
  const body = (await response.body()).toString('latin1')
  expect(body.match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1)
})

test('the public CV keeps its section order and hides the phone', async ({ page }) => {
  await page.goto('/cv/')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Perfil',
    'Formación',
    'Proyectos',
    'Habilidades',
    'Otras actividades',
  ])
  await expect(page.locator('[data-phone]')).toBeHidden()
  expect(await page.content()).not.toMatch(/\+?56\s?9[\s\d]{8,}/)
})

test('the fixed navigation fits in the viewport', async ({ page, viewport }) => {
  await page.goto('/')
  const nav = (await page.getByRole('navigation', { name: 'Principal' }).boundingBox())!
  const contact = (await page.getByRole('navigation').getByRole('link', { name: 'Contacto' }).boundingBox())!
  expect(contact.x + contact.width).toBeLessThanOrEqual(nav.x + nav.width)
  expect(nav.x + nav.width).toBeLessThanOrEqual(viewport!.width)
})

test('the 404 page leads back home', async ({ page }) => {
  await page.goto('/404')
  await page.getByRole('link', { name: 'Volver al portfolio' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Boris Baier')
})

/** Cuenta dentro del navegador los píxeles magenta de un recorte, sin traer la imagen completa a Node. */
async function countMagenta(page: Page, clip: { x: number; y: number; width: number; height: number }): Promise<number> {
  const png = await page.screenshot({ clip })
  return page.evaluate(async (data) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
    const canvas = new OffscreenCanvas(image.width, image.height)
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    const pixels = context.getImageData(0, 0, image.width, image.height).data
    let count = 0
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] === 255 && pixels[i + 1] === 0 && pixels[i + 2] === 255) count++
    }
    return count
  }, png.toString('base64'))
}

// Que las ramas tapen parte del nombre es a propósito; la prueba evita que una palabra desaparezca.
for (const [width, height] of [
  [1920, 1080],
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [820, 1180],
  [390, 844],
  [320, 640],
] as const) {
  test(`the branches never swallow a word of the name at ${width}px`, async ({ page }) => {
    test.skip(test.info().project.name !== 'desktop', 'fija su propio ancho')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    await page.goto('/', { waitUntil: 'networkidle' })
    const words = page.locator('#inicio .word')
    for (let i = 0; i < (await words.count()); i++) {
      const word = words.nth(i)
      const text = await word.textContent()
      await word.evaluate((node: HTMLElement) => (node.style.color = '#ff00ff'))
      const box = (await word.boundingBox())!
      const clip = { x: box.x, y: Math.max(0, box.y), width: box.width, height: box.height }
      const visible = await countMagenta(page, clip)
      const style = await page.addStyleTag({ content: '#inicio .trees{visibility:hidden!important}' })
      const total = await countMagenta(page, clip)
      await style.evaluate((node) => (node as Element).remove())
      await word.evaluate((node: HTMLElement) => (node.style.color = ''))
      expect(total, `${text} se dibuja`).toBeGreaterThan(0)
      expect(1 - visible / total, `${text} tapado`).toBeLessThanOrEqual(0.65)
    }
  })
}

test('the tickets strip stays accessible after adding orders', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const next = page.locator('[data-kitchen]').getByRole('button', { name: 'Nuevo pedido' })
  for (let i = 0; i < 3; i++) await next.click()
  await expect(next).toBeDisabled()
  const { violations } = await new AxeBuilder({ page }).include('[data-kitchen]').analyze()
  expect(violations).toEqual([])
})

/** Desliza el dedo 300 px hacia arriba desde un punto del elemento y devuelve cuánto bajó la página. */
async function swipeUp(page: Page, selector: string, fx: number, fy: number): Promise<number> {
  const target = page.locator(selector)
  await target.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const box = (await target.boundingBox())!
  const before = await page.evaluate(() => scrollY)
  const session = await page.context().newCDPSession(page)
  const x = box.x + box.width * fx
  let y = box.y + box.height * fy
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (let step = 0; step < 15; step++) {
    y -= 20
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
    await page.waitForTimeout(16)
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(500)
  return (await page.evaluate(() => scrollY)) - before
}

test('a swipe over the pasture scrolls the page on touch screens', async ({ page }) => {
  test.skip(!test.info().project.use.hasTouch, 'solo pantallas táctiles')
  await page.goto('/', { waitUntil: 'networkidle' })
  // Control: si esto falla, el navegador de la prueba no desplaza con toques y el potrero no tiene culpa.
  expect(await swipeUp(page, '#proyectos > .head', 0.5, 0.5), 'control: texto sin demo').toBeGreaterThan(100)
  // En una esquina del potrero, lejos de los animales, que sí capturan el dedo.
  expect(await swipeUp(page, '[data-herd] svg', 0.06, 0.9), 'potrero').toBeGreaterThan(100)
})

test('every hero link responds over its whole area', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'networkidle' })
  const blocked = await page.locator('#inicio .intro a').evaluateAll((links) =>
    links.flatMap((link) => {
      link.scrollIntoView({ block: 'center', behavior: 'instant' })
      const { x, y, width, height } = link.getBoundingClientRect()
      const steps = [0.1, 0.3, 0.5, 0.7, 0.9]
      const covered = steps.some((fy) =>
        steps.some((fx) => !link.contains(document.elementFromPoint(x + width * fx, y + height * fy))),
      )
      return covered ? [link.textContent?.trim()] : []
    }),
  )
  expect(blocked).toEqual([])
})
