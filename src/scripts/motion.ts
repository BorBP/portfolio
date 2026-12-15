const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
/** Para lo que ya está en pantalla y se traslada: parte y frena, en vez de aparecer lanzado. */
export const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)'
const OWN = 'demo'
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

export const prefersStill = () => reducedMotion.matches

export function stop(node: Element): void {
  for (const animation of node.getAnimations()) if (animation.id === OWN) animation.cancel()
}

/** WAAPI no pasa por la regla global de movimiento reducido, así que se revisa aquí. */
export function move(
  node: Element,
  keyframes: PropertyIndexedKeyframes,
  duration: number,
  easing = EASE_OUT,
): Animation | null {
  stop(node)
  if (prefersStill()) return null
  return node.animate(keyframes, { id: OWN, duration, easing })
}

/** Cambia el texto y lo anima solo si de verdad cambió. */
export function swap(node: Element, text: string): void {
  if (node.textContent === text) return
  node.textContent = text
  move(node, { opacity: [0.3, 1], translate: ['0 0.3em', '0 0'] }, 180)
}
