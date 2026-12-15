import { openKitchen, type Receipt } from '@/lib/kitchen'

const keyFor = (order: number) => `pedido-${order}`

function describe({ status, order, attempts }: Receipt): string {
  return status === 201
    ? `El pedido ${order} llegó a cocina.`
    : `Envío ${attempts} del pedido ${order}: el servidor reconoció la clave y devolvió la misma respuesta.`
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

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const kitchen = openKitchen()
  let current = 1
  kitchen.receive(keyFor(current))

  function render(receipt: Receipt) {
    requests!.textContent = String(kitchen.requests)
    orders!.textContent = String(kitchen.orders)
    status!.textContent = describe(receipt)
    next!.disabled = current >= tickets.length
    const ticket = tickets[receipt.order - 1]
    if (!ticket || reducedMotion.matches) return
    // La comanda nueva cae desde la barra; una repetida solo se sacude.
    ticket.animate(
      receipt.status === 201
        ? { translate: ['0 -40%', '0 0'], opacity: [0, 1] }
        : { translate: ['0 0', '0 -0.5rem', '0 0'] },
      { duration: receipt.status === 201 ? 420 : 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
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
