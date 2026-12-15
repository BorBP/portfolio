import { z } from 'astro/zod'

export const projectFields = z.object({
  title: z.string().min(1),
  order: z.number().int().positive(),
  year: z.number().int(),
  kind: z.string().min(1),
  /** Qué resuelve, en una o dos frases. */
  lead: z.string().min(1),
  role: z.string().min(1),
  team: z.string().min(1).optional(),
  status: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1),
  coverAlt: z.string().min(1).optional(),
  // Solo repositorios que un visitante sin sesión puede abrir.
  repo: z.url({ hostname: /^github\.com$/ }).optional(),
  privateRepo: z.boolean().default(false),
  /** Sistema real en línea, no la recreación de la portada. */
  demo: z.url({ protocol: /^https$/ }).optional(),
})
