import { expect, test } from '@playwright/test'
import { cv } from '../../src/data/cv'

test('the tools section shows the same areas as the CV, without repeating projects', async ({ page }) => {
  await page.goto('/')
  const areas = cv.skills.filter(({ area }) => area !== 'Idiomas')
  const list = page.locator('[data-tools]')
  await expect(list.locator('dt')).toHaveText(areas.map(({ area }) => area))
  await expect(list.locator('dd')).toHaveText(areas.map(({ items }) => items))
})

test('each case link keeps the project in its accessible name', async ({ page }) => {
  await page.goto('/')
  for (const title of ['Vitrina Araucanía', 'GeoCattle', 'Camport', 'Copiloto Digital', 'Tutor Raspberry Pi']) {
    await expect(page.getByRole('link', { name: `Leer el caso de ${title}` })).toHaveCount(1)
  }
})

test('a stall marks free shipping only while its order reaches the threshold', async ({ page }) => {
  await page.goto('/')
  const manta = page.getByRole('region', { name: 'Local Hebra del Bosque' })
  const label = manta.locator('[data-shipping-label]')
  const add = manta.getByRole('button', { name: 'Agregar una Manta Pewén' })
  const remove = manta.getByRole('button', { name: 'Quitar una Manta Pewén' })
  await expect(label).toHaveText('Despacho')
  await add.click()
  await expect(label).toHaveText('Despacho gratis')
  await remove.click()
  await expect(label).toHaveText('Despacho')
  await remove.click()
  // Un local vacío tampoco cobra despacho, pero no ganó nada.
  await expect(manta.locator('[data-shipping]')).toHaveText('$0')
  await expect(label).toHaveText('Despacho')
})

test('a repeated order merges into its ticket and leaves nothing behind', async ({ page }) => {
  await page.goto('/')
  const kitchen = page.locator('[data-kitchen]')
  const copies = kitchen.locator('[data-copy]')
  const send = kitchen.getByRole('button', { name: 'Enviar otra vez' })
  await send.click()
  await expect(copies).toHaveCount(1)
  // Varios clics seguidos no acumulan copias.
  await send.evaluate((button: HTMLButtonElement) => {
    for (let i = 0; i < 5; i++) button.click()
  })
  expect(await copies.count()).toBeLessThanOrEqual(1)
  await expect(copies).toHaveCount(0)
  await expect(kitchen.locator('[data-ticket]:visible')).toHaveCount(1)
})

test('a new order is brought into view', async ({ page }) => {
  await page.goto('/')
  const kitchen = page.locator('[data-kitchen]')
  for (let i = 0; i < 3; i++) await kitchen.getByRole('button', { name: 'Nuevo pedido' }).click()
  // Solo el eje horizontal: en pantallas bajas la comanda puede quedar cortada por arriba.
  await expect
    .poll(() =>
      kitchen
        .locator('[data-ticket]')
        .nth(3)
        .evaluate((ticket) => {
          const { left, right } = ticket.getBoundingClientRect()
          return left >= 0 && right <= document.documentElement.clientWidth
        }),
    )
    .toBe(true)
})

test('the demos stay still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => {
    const original = Element.prototype.animate
    Object.assign(window, { moves: 0 })
    Element.prototype.animate = function (...args) {
      Object.assign(window, { moves: (window as unknown as { moves: number }).moves + 1 })
      return original.apply(this, args)
    }
  })
  await page.getByRole('button', { name: 'Agregar una Manta Pewén' }).click()
  await page.getByRole('button', { name: 'Enviar otra vez' }).click()
  await page.getByRole('button', { name: 'Nuevo pedido' }).click()
  await page.getByRole('button', { name: 'Asignar a VAL-09-02 sin cerrar' }).click()
  await page.getByRole('button', { name: 'Cerrar a las 12:00 y reasignar' }).click()
  await page.locator('[data-dials]').getByText('Más corto').click()
  expect(await page.evaluate(() => (window as unknown as { moves: number }).moves)).toBe(0)
  await expect(page.locator('[data-copy]')).toHaveCount(0)
})

test('only the new collar span enters; the closed one keeps its row', async ({ page }) => {
  await page.goto('/')
  const demo = page.locator('[data-geocattle]')
  const first = demo.locator('[data-spans] li').first()
  await first.evaluate((row) => row.setAttribute('data-same', ''))
  await demo.getByRole('button', { name: 'Cerrar a las 12:00 y reasignar' }).click()
  await expect(demo.locator('[data-spans] li')).toHaveCount(2)
  await expect(first).toHaveAttribute('data-same', '')
  await expect(first).toContainText('Cerrada')
})

test('an alert keeps its warning mark, and the herd returns to the fence', async ({ page }) => {
  await page.goto('/')
  const herd = page.locator('[data-herd]')
  const horse = herd.getByRole('button', { name: /EQUINO-001/ })
  const start = await horse.getAttribute('transform')
  await horse.focus()
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowUp')
  // Las filas se crean desde el script: los estilos con alcance de Astro no las alcanzaban.
  await expect(herd.locator('[data-alert]')).toHaveCSS('border-left-width', '3px')
  await herd.getByRole('button', { name: 'Volver todos al cerco' }).click()
  await expect(horse).toHaveAttribute('transform', start!)
  await expect(horse).toHaveAccessibleName('EQUINO-001, dentro del cerco')
})

test('a tap or Enter moves an animal out and back, without dragging', async ({ page }) => {
  await page.goto('/')
  const horse = page.locator('[data-herd]').getByRole('button', { name: /EQUINO-001/ })
  const start = await horse.getAttribute('transform')
  await horse.click()
  await expect(horse).toHaveAccessibleName('EQUINO-001, fuera del cerco')
  await horse.focus()
  await page.keyboard.press('Enter')
  await expect(horse).toHaveAccessibleName('EQUINO-001, dentro del cerco')
  await expect(horse).toHaveAttribute('transform', start!)
})

test('a link focused while tabbing backwards is never hidden under the header', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.locator('footer a').first().focus()
  const hidden: string[] = []
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Shift+Tab')
    const covered = await page.evaluate(() => {
      const node = document.activeElement!
      if (node.closest('header')) return ''
      const bar = document.querySelector('header nav')!.getBoundingClientRect()
      const { top, bottom } = node.getBoundingClientRect()
      return top < bar.bottom && bottom > bar.top ? `${node.textContent?.trim()} ${Math.round(top)}` : ''
    })
    if (covered) hidden.push(covered)
  }
  expect(hidden).toEqual([])
})

test('a disabled demo button looks disabled', async ({ page }) => {
  await page.goto('/')
  const next = page.getByRole('button', { name: 'Nuevo pedido' })
  for (let i = 0; i < 3; i++) await next.click()
  await expect(next).toBeDisabled()
  await expect(next).toHaveCSS('opacity', '0.4')
})

test('an animal animates for the pointer, never for the keyboard or a right click', async ({ page }) => {
  await page.goto('/')
  const horse = page.locator('[data-animal="EQUINO-001"]')
  const running = () => horse.evaluate((node) => node.getAnimations().length)
  await horse.click({ button: 'right' })
  await expect(horse).toHaveAccessibleName('EQUINO-001, dentro del cerco')
  await horse.focus()
  await page.keyboard.press('Enter')
  expect(await running()).toBe(0)
  await expect(horse).toHaveAccessibleName('EQUINO-001, fuera del cerco')
  await horse.click()
  expect(await running()).toBe(1)
})

test('a second finger does not steal an animal that is being dragged', async ({ page }) => {
  await page.goto('/')
  const horse = page.locator('[data-animal="EQUINO-001"]')
  const positions = await horse.evaluate((node) => {
    const { x, y } = node.getBoundingClientRect()
    node.setPointerCapture = () => {}
    const send = (type: string, pointerId: number, dx: number) =>
      node.dispatchEvent(
        new PointerEvent(type, { pointerId, clientX: x + 20 + dx, clientY: y + 20, button: 0, bubbles: true }),
      )
    send('pointerdown', 1, 0)
    send('pointermove', 1, 10)
    const first = node.getAttribute('transform')
    send('pointerdown', 2, 80)
    send('pointermove', 2, 120)
    send('pointerup', 2, 120)
    return [first, node.getAttribute('transform')]
  })
  expect(positions[1]).toBe(positions[0])
})
