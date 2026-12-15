import { perimeterNotice, type Notice } from '@/lib/alerts'
import { clampToField, isInside, type Point } from '@/lib/fence'

const WIDTH = 900
const HEIGHT = 600
const MARGIN = 40
const STEP = 24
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

  function toField(event: PointerEvent): Point {
    const matrix = svg!.getScreenCTM()?.inverse()
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix)
    return [point.x, point.y]
  }

  for (const animal of animals) {
    let grab: Point | null = null

    animal.node.addEventListener('pointerdown', (event) => {
      const [x, y] = toField(event)
      grab = [x - animal.at[0], y - animal.at[1]]
      animal.node.setPointerCapture(event.pointerId)
      animal.node.parentNode?.appendChild(animal.node)
    })
    animal.node.addEventListener('pointermove', (event) => {
      if (!grab) return
      const [x, y] = toField(event)
      place(animal, [x - grab[0], y - grab[1]])
    })
    const release = () => {
      if (!grab) return
      grab = null
      settle(animal)
    }
    animal.node.addEventListener('pointerup', release)
    animal.node.addEventListener('pointercancel', release)

    animal.node.addEventListener('keydown', (event) => {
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
    for (const animal of animals) {
      place(animal, animal.start)
      settle(animal)
    }
    reset.hidden = true
  })
}
