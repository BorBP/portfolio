import { perimeterNotice, type Notice } from '@/lib/alerts'
import { clampToField, exitPoint, isInside, type Point } from '@/lib/fence'
import { EASE_IN_OUT, move, stop } from '@/scripts/motion'

const WIDTH = 900
const HEIGHT = 600
const MARGIN = 40
const STEP = 24
// Menos que esto entre apretar y soltar es un toque, no un arrastre.
const TAP = 6
const LOG_SIZE = 3

const messages: Record<Notice, (id: string) => string> = {
  left: (id) => `${id} salió del cerco. Se envió un aviso.`,
  'left-again': (id) => `${id} salió otra vez. El aviso no se repite hasta pasar 30 segundos.`,
  returned: (id) => `${id} volvió al cerco.`,
}

interface Animal {
  node: SVGGElement
  id: string
  start: Point
  at: Point
  inside: boolean
  lastAlertAt?: number
}

export function mountHerd(root: HTMLElement): void {
  const svg = root.querySelector('svg')
  const log = root.querySelector<HTMLElement>('[data-log]')
  const reset = root.querySelector<HTMLButtonElement>('[data-reset]')
  if (!svg || !log || !reset) return

  const animals: Animal[] = [...svg.querySelectorAll<SVGGElement>('[data-animal]')].map((node) => {
    const start: Point = [Number(node.dataset.x), Number(node.dataset.y)]
    return { node, id: node.dataset.animal ?? '', start, at: start, inside: true }
  })

  function note(text: string, alert: boolean) {
    const item = document.createElement('li')
    item.textContent = text
    if (alert) item.dataset.alert = ''
    log!.prepend(item)
    move(item, { opacity: [0, 1], translate: ['0 -0.4rem', '0 0'] }, 200)
    while (log!.children.length > LOG_SIZE) log!.lastElementChild?.remove()
  }

  function place(animal: Animal, point: Point) {
    animal.at = clampToField(point, WIDTH, HEIGHT, MARGIN)
    animal.node.setAttribute('transform', `translate(${animal.at[0]} ${animal.at[1]})`)
  }

  // Igual que en Camport, se evalúa cuando llega una posición nueva, no en cada píxel.
  function settle(animal: Animal) {
    const inside = isInside(animal.at)
    const notice = perimeterNotice(animal.inside, inside, animal.lastAlertAt, Date.now())
    animal.inside = inside
    animal.node.toggleAttribute('data-outside', !inside)
    animal.node.setAttribute('aria-label', `${animal.id}, ${inside ? 'dentro' : 'fuera'} del cerco`)
    if (notice === 'left') animal.lastAlertAt = Date.now()
    if (notice) note(messages[notice](animal.id), notice !== 'returned')
    reset!.hidden = animals.every((each) => each.inside)
  }

  /** Lo lleva a otro punto mostrando el recorrido, en unidades del dibujo. */
  function walk(animal: Animal, to: Point) {
    const [x, y] = animal.at
    place(animal, to)
    settle(animal)
    const [dx, dy] = [x - animal.at[0], y - animal.at[1]]
    if (dx || dy) move(animal.node, { translate: [`${dx}px ${dy}px`, '0px 0px'] }, 420, EASE_IN_OUT)
  }

  // Alternativa a arrastrar: WCAG 2.5.7 pide llegar a lo mismo con un solo toque.
  const otherSide = (animal: Animal) => (animal.inside ? exitPoint(animal.at) : animal.start)

  function toField(event: PointerEvent): Point {
    const matrix = svg!.getScreenCTM()?.inverse()
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix)
    return [point.x, point.y]
  }

  for (const animal of animals) {
    let grab: Point | null = null
    let finger = -1
    let pressed: Point = animal.at

    animal.node.addEventListener('pointerdown', (event) => {
      if (grab || event.button !== 0) return
      finger = event.pointerId
      stop(animal.node)
      const [x, y] = toField(event)
      grab = [x - animal.at[0], y - animal.at[1]]
      pressed = animal.at
      animal.node.setPointerCapture(event.pointerId)
      animal.node.parentNode?.appendChild(animal.node)
    })
    animal.node.addEventListener('pointermove', (event) => {
      if (!grab || event.pointerId !== finger) return
      const [x, y] = toField(event)
      place(animal, [x - grab[0], y - grab[1]])
    })
    const release = (event: PointerEvent) => {
      if (!grab || event.pointerId !== finger) return
      grab = null
      const moved = Math.hypot(animal.at[0] - pressed[0], animal.at[1] - pressed[1])
      if (event.type === 'pointerup' && moved < TAP) walk(animal, otherSide(animal))
      else settle(animal)
    }
    animal.node.addEventListener('pointerup', release)
    animal.node.addEventListener('pointercancel', release)

    animal.node.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        if (event.repeat) return
        // Con teclado la respuesta es inmediata, sin recorrido.
        stop(animal.node)
        place(animal, otherSide(animal))
        settle(animal)
        return
      }
      const moves: Record<string, Point> = {
        ArrowLeft: [-STEP, 0],
        ArrowRight: [STEP, 0],
        ArrowUp: [0, -STEP],
        ArrowDown: [0, STEP],
      }
      const move = moves[event.key]
      if (!move) return
      event.preventDefault()
      place(animal, [animal.at[0] + move[0], animal.at[1] + move[1]])
      settle(animal)
    })
  }

  reset.addEventListener('click', () => {
    for (const animal of animals) walk(animal, animal.start)
    reset.hidden = true
  })
}
