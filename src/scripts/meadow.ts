import { cutBlades, growField, regrow, SHADES, type Blade } from '@/lib/grass'

const SOIL = '#12200b'
const COLORS = ['#1f3d14', '#2c5619', '#3a6e1e', '#4f8a26', '#6fa832', '#a3d345']
const MAX_CLIPPINGS = 260
const CUT_RADIUS = 34

interface Clipping {
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  spin: number
  life: number
  color: string
}

function traceBlade(context: CanvasRenderingContext2D, blade: Blade, ground: number, time: number): void {
  const sway = Math.sin(time * 1.1 + blade.phase + blade.x * 0.008) * 0.07
  const tipX = blade.x + (blade.lean + sway) * blade.height * 0.6
  const tipY = ground - blade.height
  const bendY = ground - blade.height * 0.5
  const half = blade.width / 2
  // Una hoja cortada termina plana, no en punta.
  const tip = blade.height < blade.full * 0.98 ? blade.width * 0.3 : 0.2
  context.moveTo(blade.x - half, ground)
  context.quadraticCurveTo(blade.x - half, bendY, tipX - tip, tipY)
  context.lineTo(tipX + tip, tipY)
  context.quadraticCurveTo(blade.x + half, bendY, blade.x + half, ground)
}

function drawClipping(context: CanvasRenderingContext2D, piece: Clipping): void {
  context.save()
  context.globalAlpha = Math.min(1, piece.life * 2)
  context.translate(piece.x, piece.y)
  context.rotate(piece.angle)
  context.fillStyle = piece.color
  context.beginPath()
  context.ellipse(0, 0, 5, 1.6, 0, 0, Math.PI * 2)
  context.fill()
  context.restore()
}

function createClipping(x: number, y: number): Clipping {
  return {
    x,
    y,
    vx: (Math.random() - 0.5) * 180,
    vy: -60 - Math.random() * 160,
    angle: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 12,
    life: 0.9 + Math.random() * 0.6,
    color: COLORS[3 + Math.floor(Math.random() * 3)]!,
  }
}

function moveClipping(piece: Clipping, seconds: number): void {
  piece.vy += 420 * seconds
  piece.x += piece.vx * seconds
  piece.y += piece.vy * seconds
  piece.angle += piece.spin * seconds
  piece.life -= seconds
}

export function mountMeadow(canvas: HTMLCanvasElement): void {
  const maybeContext = canvas.getContext('2d')
  if (!maybeContext) return
  const context = maybeContext

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let blades: Blade[] = []
  let clippings: Clipping[] = []
  let fills: CanvasGradient[] = []
  let width = 0
  let height = 0
  let frame = 0
  let last = 0
  let visible = false
  let previousX: number | null = null

  function draw(time: number) {
    context.clearRect(0, 0, width, height)
    // Un path por tono: más de mil hojas en seis llamadas a fill().
    for (let shade = 0; shade < SHADES; shade++) {
      context.beginPath()
      for (const blade of blades) {
        if (blade.shade === shade) traceBlade(context, blade, height, time)
      }
      context.fillStyle = fills[shade]!
      context.fill()
    }
    for (const piece of clippings) drawClipping(context, piece)
  }

  function resize() {
    const box = canvas.getBoundingClientRect()
    if (box.width === width && box.height === height) return
    width = box.width
    height = box.height
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    blades = growField(width, height * 0.92, 0.75)
    fills = COLORS.map((color) => {
      const gradient = context.createLinearGradient(0, height, 0, height * 0.45)
      gradient.addColorStop(0, SOIL)
      gradient.addColorStop(1, color)
      return gradient
    })
    draw(0)
  }

  function tick(now: number) {
    const seconds = Math.min(0.05, (now - last) / 1000)
    last = now
    regrow(blades, seconds)
    for (const piece of clippings) moveClipping(piece, seconds)
    clippings = clippings.filter((piece) => piece.life > 0 && piece.y < height)
    draw(now / 1000)
    frame = requestAnimationFrame(tick)
  }

  function updateLoop() {
    cancelAnimationFrame(frame)
    if (!visible || reducedMotion.matches) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function mow(event: PointerEvent) {
    if (reducedMotion.matches) return
    const box = canvas.getBoundingClientRect()
    const x = event.clientX - box.left
    const y = event.clientY - box.top
    // Un movimiento rápido salta píxeles: se corta todo el tramo recorrido.
    const from = previousX ?? x
    previousX = x
    const cut = cutBlades(blades, {
      x: (from + x) / 2,
      height: height - y,
      radius: CUT_RADIUS + Math.abs(x - from) / 2,
    })
    const flying = cut.filter(() => Math.random() < 0.5).slice(0, MAX_CLIPPINGS - clippings.length)
    clippings.push(...flying.map((blade) => createClipping(blade.x, y)))
  }

  canvas.addEventListener('pointermove', mow)
  canvas.addEventListener('pointerleave', () => {
    previousX = null
  })
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    updateLoop()
  }).observe(canvas)
  reducedMotion.addEventListener('change', updateLoop)
  resize()
}
