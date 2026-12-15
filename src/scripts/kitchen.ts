import { openKitchen, type Receipt } from '@/lib/kitchen'
import { move, prefersStill, stop, swap } from '@/scripts/motion'

const keyFor = (order: number) => `pedido-${order}`

function describe({ status, order, attempts }: Receipt): string {
  return status === 201
    ? `El pedido ${order} llegó a cocina.`
    : `Envío ${attempts} del pedido ${order}: el servidor reconoció la clave y devolvió la misma respuesta.`
}

/** Una copia del pedido llega desde el lado y se funde con la comanda que ya estaba. */
function mergeCopy(ticket: HTMLElement): void {
  const strip = ticket.parentElement!
  const previous = strip.querySelector('[data-copy]')
  if (previous) {
    stop(previous)
    previous.remove()
  }
  if (prefersStill()) return
  const copy = ticket.cloneNode(true) as HTMLElement
  copy.removeAttribute('data-ticket')
  copy.dataset.copy = ''
  copy.setAttribute('aria-hidden', 'true')
  copy.style.left = `${ticket.offsetLeft}px`
  copy.style.top = `${ticket.offsetTop}px`
  strip.append(copy)
  const arrival = move(copy, { translate: ['55% 0', '0 0', '0 0'], opacity: [1, 1, 0] }, 480)
  arrival?.addEventListener('finish', () => {
    copy.remove()
    move(ticket, { translate: ['0 0', '0 -0.5rem', '0 0'] }, 280)
  })
}

export function mountKitchen(root: HTMLElement): void {
  const tickets = [...root.querySelectorAll<HTMLElement>('[data-ticket]')]
  const send = root.querySelector<HTMLButtonElement>('[data-send]')
  const next = root.querySelector<HTMLButtonElement>('[data-next]')
  const controls = root.querySelector<HTMLElement>('[data-controls]')
  const status = root.querySelector<HTMLElement>('[data-status]')
  const requests = root.querySelector<HTMLElement>('[data-requests]')
  const orders = root.querySelector<HTMLElement>('[data-orders]')
  if (!send || !next || !controls || !status || !requests || !orders) return

  const kitchen = openKitchen()
  let current = 1
  kitchen.receive(keyFor(current))

  function render(receipt: Receipt) {
    swap(requests!, String(kitchen.requests))
    swap(orders!, String(kitchen.orders))
    status!.textContent = describe(receipt)
    next!.disabled = current >= tickets.length
    const ticket = tickets[receipt.order - 1]
    if (!ticket) return
    const strip = ticket.parentElement!
    strip.scrollTo({
      left: ticket.offsetLeft - (strip.clientWidth - ticket.offsetWidth) / 2,
      behavior: prefersStill() ? 'instant' : 'smooth',
    })
    if (receipt.status === 201) {
      move(ticket, { translate: ['0 -40%', '0 0'], opacity: [0, 1] }, 420)
      return
    }
    mergeCopy(ticket)
  }

  send.addEventListener('click', () => render(kitchen.receive(keyFor(current))))
  next.addEventListener('click', () => {
    if (current >= tickets.length) return
    current += 1
    tickets[current - 1]!.hidden = false
    render(kitchen.receive(keyFor(current)))
  })
  controls.hidden = false
}
