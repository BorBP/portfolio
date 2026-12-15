/** Parámetros de cada Modelfile del tutor. Cada variante cambia uno solo respecto de A. */
export const PARAMETERS = [
  { id: 'temperature', label: 'Temperatura', hint: 'Cuánto varía la respuesta', min: 0, max: 1 },
  { id: 'num_ctx', label: 'Contexto', hint: 'Cuánto texto considera', min: 0, max: 8192 },
  { id: 'num_predict', label: 'Largo', hint: 'Cuánto puede escribir', min: 0, max: 1200 },
  { id: 'num_batch', label: 'Lote', hint: 'Cuánto lee de una vez', min: 0, max: 512 },
] as const

type ParameterId = (typeof PARAMETERS)[number]['id']
type Settings = Readonly<Record<ParameterId, number>>

const base: Settings = { temperature: 0.2, num_ctx: 4096, num_predict: 600, num_batch: 80 }

export const VARIANTS = {
  A: { name: 'Base', settings: base },
  B: { name: 'Más creativo', settings: { ...base, temperature: 0.8 } },
  C: { name: 'Menos contexto', settings: { ...base, num_ctx: 2048 } },
  D: { name: 'Más corto', settings: { ...base, num_predict: 150 } },
  E: { name: 'Lote grande', settings: { ...base, num_batch: 256 } },
} as const satisfies Record<string, { name: string; settings: Settings }>

export type VariantId = keyof typeof VARIANTS

const SWEEP = 270

/** Ángulo de la perilla: -135° en el mínimo, 135° en el máximo. */
export function dialAngle(value: number, min: number, max: number): number {
  const ratio = Math.min(1, Math.max(0, (value - min) / (max - min)))
  return ratio * SWEEP - SWEEP / 2
}

export function changedParameter(variant: VariantId): ParameterId | null {
  const { settings } = VARIANTS[variant]
  return PARAMETERS.find(({ id }) => settings[id] !== base[id])?.id ?? null
}
