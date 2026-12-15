import { describe, expect, it } from 'vitest'
import { cv } from '@/data/cv'

const PHONE = /\+?56\s?9[\s\d]{8,}/

describe('cv', () => {
  it('never carries a phone number, because the repository and the site are public', () => {
    expect(JSON.stringify(cv)).not.toMatch(PHONE)
  })

  it('gives every project two or three bullets that open with what Boris did', () => {
    for (const { name, bullets } of cv.projects) {
      expect(bullets.length, name).toBeGreaterThanOrEqual(2)
      expect(bullets.length, name).toBeLessThanOrEqual(3)
      for (const bullet of bullets) expect(bullet, name).toMatch(/^[A-ZÁÉÍÓÚ][a-záéíóú]+[éí] .*\.$/)
    }
  })

  it('backs every listed skill except languages and tooling with a project', () => {
    const used = cv.projects.map(({ stack }) => stack).join(', ')
    const groups = cv.skills.filter(({ area }) => ['Bases de datos', 'Frontend'].includes(area))
    for (const { items } of groups) for (const item of items.split(', ')) expect(used).toContain(item)
  })
})
