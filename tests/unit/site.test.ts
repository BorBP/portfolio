import { describe, expect, it } from 'vitest'
import { joinBase } from '@/lib/paths'
import { toolIndex } from '@/lib/tools'

describe('joinBase', () => {
  it('works at the site root and under a subfolder', () => {
    expect(joinBase('/', '/cv/')).toBe('/cv/')
    expect(joinBase('/portfolio/', '/#proyectos')).toBe('/portfolio/#proyectos')
    expect(joinBase('/portfolio', 'creditos/')).toBe('/portfolio/creditos/')
  })
})

describe('toolIndex', () => {
  it('lists each tool once with the projects that use it, most used first', () => {
    const index = toolIndex([
      { title: 'A', stack: ['React', 'Django'] },
      { title: 'B', stack: ['React'] },
    ])
    expect(index).toEqual([
      { tool: 'React', projects: ['A', 'B'] },
      { tool: 'Django', projects: ['A'] },
    ])
  })

  it('returns nothing for no projects', () => {
    expect(toolIndex([])).toEqual([])
  })
})
