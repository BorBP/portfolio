import { formatPesos, shipsFree, stallOrder } from '@/lib/market'
import { swap } from '@/scripts/motion'

const MAX_UNITS = 3

export function mountStalls(root: HTMLElement): void {
  const summary = root.querySelector<HTMLElement>('[data-summary]')
  const stalls = [...root.querySelectorAll<HTMLElement>('[data-stall]')]
  if (!summary) return

  const quantities = new Map<HTMLElement, number>()

  function render() {
    for (const stall of stalls) {
      const quantity = quantities.get(stall) ?? 0
      const order = stallOrder(Number(stall.dataset.price), quantity)
      const write = (selector: string, text: string) => {
        const node = stall.querySelector(selector)
        if (node) swap(node, text)
      }
      // La cantidad responde al clic sin animación; se anima lo que cambia como consecuencia.
      stall.querySelector('[data-quantity]')!.textContent = String(quantity)
      write('[data-subtotal]', formatPesos(order.subtotal))
      write('[data-shipping]', formatPesos(order.shipping))
      const free = shipsFree(order.subtotal)
      write('[data-shipping-label]', free ? 'Despacho gratis' : 'Despacho')
      stall.toggleAttribute('data-free', free)
      write('[data-total]', formatPesos(order.total))
      stall.querySelector<HTMLButtonElement>('[data-step="-1"]')!.disabled = quantity === 0
      stall.querySelector<HTMLButtonElement>('[data-step="1"]')!.disabled = quantity === MAX_UNITS
    }
    const open = stalls.filter((stall) => (quantities.get(stall) ?? 0) > 0).length
    summary!.textContent = [
      'El carro está vacío.',
      'Un carro, un pedido: solo un local tiene piezas.',
      'Un carro, dos pedidos: cada local despacha lo suyo.',
    ][open]!
  }

  for (const stall of stalls) {
    quantities.set(stall, Number(stall.querySelector('[data-quantity]')?.textContent ?? 0))
    for (const button of stall.querySelectorAll<HTMLButtonElement>('[data-step]')) {
      button.hidden = false
      button.addEventListener('click', () => {
        const next = (quantities.get(stall) ?? 0) + Number(button.dataset.step)
        quantities.set(stall, Math.min(MAX_UNITS, Math.max(0, next)))
        render()
      })
    }
  }
  render()
}
