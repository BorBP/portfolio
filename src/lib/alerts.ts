/** Espera de Camport antes de repetir un aviso de perímetro del mismo animal. */
export const PERIMETER_COOLDOWN_MS = 30_000

export type Notice = 'left' | 'left-again' | 'returned'

/** Decide qué avisar cuando un animal cambia de lado del cerco. */
export function perimeterNotice(
  wasInside: boolean,
  isInside: boolean,
  lastAlertAt: number | undefined,
  now: number,
): Notice | null {
  if (wasInside === isInside) return null
  if (isInside) return 'returned'
  return lastAlertAt !== undefined && now - lastAlertAt < PERIMETER_COOLDOWN_MS ? 'left-again' : 'left'
}
