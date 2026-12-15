import { describe, expect, it } from 'vitest'
import { projectFields } from '@/lib/project-schema'

const valid = { title: 'A', order: 1, year: 2026, kind: 'App', lead: 'B', role: 'API', status: 'Listo', stack: ['Django'] }

describe('projectFields', () => {
  it('accepts a minimal project and treats its repo as public', () => {
    expect(projectFields.parse(valid).privateRepo).toBe(false)
  })

  it('rejects an empty stack', () => {
    expect(projectFields.safeParse({ ...valid, stack: [] }).success).toBe(false)
  })

  it('rejects repos outside GitHub', () => {
    expect(projectFields.safeParse({ ...valid, repo: 'https://example.com/a' }).success).toBe(false)
  })

  it('accepts only https demos', () => {
    expect(projectFields.safeParse({ ...valid, demo: 'https://demo.example.com' }).success).toBe(true)
    expect(projectFields.safeParse({ ...valid, demo: 'http://demo.example.com' }).success).toBe(false)
  })
})
