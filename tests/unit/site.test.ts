import { describe, expect, it } from 'vitest'
import { joinBase } from '@/lib/paths'

describe('joinBase', () => {
  it('works at the site root and under a subfolder', () => {
    expect(joinBase('/', '/cv/')).toBe('/cv/')
    expect(joinBase('/portfolio/', '/#proyectos')).toBe('/portfolio/#proyectos')
    expect(joinBase('/portfolio', 'creditos/')).toBe('/portfolio/creditos/')
  })
})
