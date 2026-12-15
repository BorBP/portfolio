import { describe, expect, it } from 'vitest'
import { createRandom, cutBlades, growField, regrow } from '@/lib/grass'

describe('createRandom', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = createRandom(3)
    const b = createRandom(3)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })
})

describe('growField', () => {
  it('returns no blades when the canvas has no size', () => {
    expect(growField(0, 300, 1)).toEqual([])
    expect(growField(300, 0, 1)).toEqual([])
  })

  it('keeps every blade inside the field', () => {
    const blades = growField(500, 200, 1)
    expect(blades).toHaveLength(500)
    expect(blades.every(({ x, height }) => x >= 0 && x <= 500 && height >= 12 && height <= 200)).toBe(true)
  })

  it('grows taller at the edges than at the center', () => {
    const blades = growField(1000, 300, 0.5)
    const tallest = (from: number, to: number) =>
      Math.max(...blades.filter(({ x }) => x >= from && x < to).map(({ height }) => height))
    expect(tallest(0, 50)).toBeGreaterThan(tallest(475, 525) * 1.5)
  })
})

describe('cutBlades', () => {
  it('cuts only the blades within reach', () => {
    const blades = growField(1000, 300, 1)
    const before = blades.map(({ height }) => height)
    const cut = cutBlades(blades, { x: 100, height: 40, radius: 30 })
    expect(cut.length).toBeGreaterThan(0)
    blades.forEach((blade, i) => {
      const inReach = Math.abs(blade.x - 100) <= 30
      expect(blade.height).toBe(inReach ? Math.min(before[i]!, 40) : before[i])
    })
  })

  it('leaves stubble when cutting at ground level', () => {
    const blades = growField(100, 300, 1)
    cutBlades(blades, { x: 50, height: -10, radius: 100 })
    expect(blades.every(({ height }) => height === 12)).toBe(true)
  })

  it('does not report blades that were already shorter', () => {
    const blades = growField(100, 300, 1)
    const cut = { x: 50, height: 20, radius: 100 }
    cutBlades(blades, cut)
    expect(cutBlades(blades, cut)).toEqual([])
  })
})

describe('regrow', () => {
  it('waits before growing and stops at full height', () => {
    const blades = growField(100, 300, 1)
    cutBlades(blades, { x: 50, height: 20, radius: 100 })
    regrow(blades, 1)
    expect(blades.every(({ height }) => height === 20)).toBe(true)
    for (let i = 0; i < 20; i++) regrow(blades, 1)
    expect(blades.every(({ height, full }) => height === full)).toBe(true)
  })
})
