import { describe, expect, it } from 'vitest'
import { PERIMETER_COOLDOWN_MS, perimeterNotice } from '@/lib/alerts'
import { changedParameter, dialAngle, VARIANTS } from '@/lib/dials'
import { clampToField, exitPoint, FENCE, isInside } from '@/lib/fence'
import { openKitchen } from '@/lib/kitchen'
import { FREE_SHIPPING_FROM, formatPesos, SHIPPING_FEE, shipsFree, stallOrder } from '@/lib/market'

describe('openKitchen', () => {
  it('creates an order the first time a key arrives', () => {
    const kitchen = openKitchen()
    expect(kitchen.receive('a')).toEqual({ status: 201, order: 1, attempts: 1 })
    expect(kitchen.orders).toBe(1)
  })

  it('answers a repeated key with the same order and counts the attempt', () => {
    const kitchen = openKitchen()
    kitchen.receive('a')
    kitchen.receive('a')
    expect(kitchen.receive('a')).toEqual({ status: 200, order: 1, attempts: 3 })
    expect(kitchen.orders).toBe(1)
    expect(kitchen.requests).toBe(3)
  })

  it('numbers new keys as new orders', () => {
    const kitchen = openKitchen()
    kitchen.receive('a')
    expect(kitchen.receive('b')).toMatchObject({ status: 201, order: 2 })
  })
})

describe('isInside', () => {
  const square = [
    [0, 0],
    [10, 0],
    [10, 10],
    [0, 10],
  ] as const

  it('tells inside from outside', () => {
    expect(isInside([5, 5], square)).toBe(true)
    expect(isInside([15, 5], square)).toBe(false)
    expect(isInside([-1, -1], square)).toBe(false)
  })

  it('places every animal of the drawing inside the fence', () => {
    for (const point of [
      [330, 300],
      [418, 236],
      [560, 300],
      [430, 392],
      [620, 200],
    ] as const)
      expect(isInside(point, FENCE)).toBe(true)
  })

  it('keeps the drawing corners outside the fence', () => {
    expect(isInside([40, 40])).toBe(false)
    expect(isInside([860, 560])).toBe(false)
  })
})

describe('exitPoint', () => {
  it('leaves the fence from every animal of the drawing and stays on the field', () => {
    for (const point of [
      [330, 300],
      [418, 236],
      [560, 300],
      [430, 392],
      [620, 200],
    ] as const)
      expect(isInside(clampToField(exitPoint(point), 900, 600, 40)), String(point)).toBe(false)
  })

  it('still finds a way out from the exact center', () => {
    expect(isInside(exitPoint([450, 300]))).toBe(false)
  })
})

describe('clampToField', () => {
  it('pulls a point back inside the margins', () => {
    expect(clampToField([-50, 700], 900, 600, 40)).toEqual([40, 560])
    expect(clampToField([300, 300], 900, 600, 40)).toEqual([300, 300])
  })
})

describe('perimeterNotice', () => {
  it('stays quiet while nothing changes', () => {
    expect(perimeterNotice(true, true, undefined, 0)).toBeNull()
    expect(perimeterNotice(false, false, 0, 1)).toBeNull()
  })

  it('alerts on leaving and reports the return', () => {
    expect(perimeterNotice(true, false, undefined, 0)).toBe('left')
    expect(perimeterNotice(false, true, 0, 1)).toBe('returned')
  })

  it('does not repeat the alert inside the cooldown, and does at its edge', () => {
    expect(perimeterNotice(true, false, 1000, 1000 + PERIMETER_COOLDOWN_MS - 1)).toBe('left-again')
    expect(perimeterNotice(true, false, 1000, 1000 + PERIMETER_COOLDOWN_MS)).toBe('left')
  })
})

describe('stallOrder', () => {
  it('charges shipping under the threshold', () => {
    expect(stallOrder(32_900, 1)).toEqual({ subtotal: 32_900, shipping: SHIPPING_FEE, total: 36_890 })
  })

  it('ships free from the threshold on', () => {
    expect(stallOrder(FREE_SHIPPING_FROM, 1).shipping).toBe(0)
    expect(stallOrder(32_900, 2)).toEqual({ subtotal: 65_800, shipping: 0, total: 65_800 })
  })

  it('charges nothing for an empty stall', () => {
    expect(stallOrder(26_900, 0)).toEqual({ subtotal: 0, shipping: 0, total: 0 })
  })
})

describe('shipsFree', () => {
  it('starts exactly at the threshold', () => {
    expect(shipsFree(FREE_SHIPPING_FROM - 1)).toBe(false)
    expect(shipsFree(FREE_SHIPPING_FROM)).toBe(true)
    expect(shipsFree(0)).toBe(false)
  })
})

describe('formatPesos', () => {
  it('writes Chilean pesos with a thousands separator', () => {
    expect(formatPesos(3990)).toBe('$3.990')
    expect(formatPesos(65_800)).toBe('$65.800')
  })
})

describe('dials', () => {
  it('maps the range onto a 270 degree sweep and clamps outside values', () => {
    expect(dialAngle(0, 0, 1)).toBe(-135)
    expect(dialAngle(1, 0, 1)).toBe(135)
    expect(dialAngle(0.5, 0, 1)).toBe(0)
    expect(dialAngle(9, 0, 1)).toBe(135)
  })

  it('changes exactly one parameter per variant, and none in the base', () => {
    expect(changedParameter('A')).toBeNull()
    expect(changedParameter('B')).toBe('temperature')
    expect(changedParameter('C')).toBe('num_ctx')
    expect(changedParameter('D')).toBe('num_predict')
    expect(changedParameter('E')).toBe('num_batch')
  })

  it('keeps the Modelfile values of the base', () => {
    expect(VARIANTS.A.settings).toEqual({ temperature: 0.2, num_ctx: 4096, num_predict: 600, num_batch: 80 })
  })
})
