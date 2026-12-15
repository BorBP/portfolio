export interface Blade {
  x: number
  /** Altura a la que vuelve a crecer. */
  full: number
  /** Altura actual. */
  height: number
  width: number
  lean: number
  phase: number
  shade: number
  /** Segundos que faltan para empezar a crecer de nuevo. */
  rest: number
}

interface Cut {
  x: number
  /** Distancia desde el suelo, en píxeles. */
  height: number
  radius: number
}

export const SHADES = 6
const STUBBLE = 12
const REST_SECONDS = 7
const GROWTH_PER_SECOND = 0.22

/** Generador con semilla: el pasto sale igual en cada visita y en cada test. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), state | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Más alto en los bordes, para que el nombre se lea al centro antes de cortar. */
function edgeProfile(ratio: number): number {
  const fromCenter = Math.abs(ratio - 0.5) * 2
  return 0.4 + 0.6 * fromCenter ** 2.2
}

export function growField(width: number, maxHeight: number, spacing: number, seed = 7): Blade[] {
  if (width <= 0 || maxHeight <= 0) return []
  const random = createRandom(seed)
  return Array.from({ length: Math.ceil(width / spacing) }, () => {
    const x = random() * width
    const full = Math.max(STUBBLE, maxHeight * edgeProfile(x / width) * (0.55 + random() * 0.45))
    return {
      x,
      full,
      height: full,
      width: 1.8 + random() * 2.6,
      lean: (random() - 0.5) * 0.5,
      phase: random() * Math.PI * 2,
      shade: Math.floor(random() * SHADES),
      rest: 0,
    }
  })
}

/** Corta las hojas que el cursor alcanza y devuelve solo las que cambiaron. */
export function cutBlades(blades: Blade[], { x, height, radius }: Cut): Blade[] {
  const target = Math.max(STUBBLE, height)
  return blades.filter((blade) => {
    if (Math.abs(blade.x - x) > radius || blade.height <= target) return false
    blade.height = target
    blade.rest = REST_SECONDS
    return true
  })
}

export function regrow(blades: Blade[], seconds: number): void {
  for (const blade of blades) {
    if (blade.rest > 0) {
      blade.rest -= seconds
    } else if (blade.height < blade.full) {
      blade.height = Math.min(blade.full, blade.height + blade.full * GROWTH_PER_SECOND * seconds)
    }
  }
}
