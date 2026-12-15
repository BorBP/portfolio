export type Point = readonly [x: number, y: number]

/** Cerco del dibujo, en unidades del viewBox de 900 x 600. */
export const FENCE: readonly Point[] = [
  [148, 236],
  [236, 128],
  [392, 92],
  [548, 124],
  [690, 108],
  [778, 206],
  [762, 344],
  [664, 446],
  [500, 470],
  [350, 512],
  [204, 454],
  [134, 352],
]

/** Lanza un rayo hacia la derecha: un número impar de cruces significa adentro. */
export function isInside([x, y]: Point, fence: readonly Point[] = FENCE): boolean {
  let inside = false
  for (let i = 0, j = fence.length - 1; i < fence.length; j = i++) {
    const [xi, yi] = fence[i]!
    const [xj, yj] = fence[j]!
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Mantiene al animal dentro del dibujo, con margen para que no se corte en el borde. */
export function clampToField([x, y]: Point, width: number, height: number, margin: number): Point {
  return [
    Math.min(width - margin, Math.max(margin, x)),
    Math.min(height - margin, Math.max(margin, y)),
  ]
}
