import { describe, expect, it } from 'vitest'
import { assignCollar, createGeoCattleDemo, queueHealthProposal, rangesOverlap, setMirrorMode, spanLabel } from '@/lib/geocattle'

describe('rangesOverlap', () => {
  it('treats half-open boundaries [a, b) and [b, c) as non-overlapping', () => {
    expect(rangesOverlap(8, 12, 12, null)).toBe(false)
    expect(rangesOverlap(12, null, 8, 12)).toBe(false)
  })

  it('detects overlapping open and bounded intervals', () => {
    expect(rangesOverlap(8, null, 12, null)).toBe(true)
    expect(rangesOverlap(8, 14, 12, 16)).toBe(true)
    expect(rangesOverlap(8, 12, 10, null)).toBe(true)
  })
})

describe('spanLabel', () => {
  it('says open and closed spans in plain words', () => {
    expect(spanLabel(8, null)).toBe('desde las 08:00')
    expect(spanLabel(8, 12)).toBe('de 08:00 a 12:00')
  })
})

describe('assignCollar', () => {
  it('rejects a new collar assignment when the active [valid_from, valid_to) span is still open', () => {
    const initial = createGeoCattleDemo()
    const { state, result } = assignCollar(initial, {
      collar: 'COL-T3-01',
      animal: 'VAL-09-02',
      fromHour: 12,
      closeActiveFirst: false,
    })

    expect(result.ok).toBe(false)
    expect(result.status).toBe(409)
    expect(result.conflictWith?.animal).toBe('VAL-09-01')
    expect(result.message).toContain('Primero hay que cerrar esa asignación')
    expect(state.assignments).toHaveLength(1)
  })

  it('closes the previous span at the boundary and opens the next assignment cleanly', () => {
    const initial = createGeoCattleDemo()
    const { state, result } = assignCollar(initial, {
      collar: 'COL-T3-01',
      animal: 'VAL-09-02',
      fromHour: 12,
      closeActiveFirst: true,
    })

    expect(result.ok).toBe(true)
    expect(result.status).toBe(201)
    expect(state.assignments).toEqual([
      { id: 1, collar: 'COL-T3-01', animal: 'VAL-09-01', fromHour: 8, toHour: 12 },
      { id: 2, collar: 'COL-T3-01', animal: 'VAL-09-02', fromHour: 12, toHour: null },
    ])
  })

  it('blocks direct territory/collar writes when running on the read-only mirror replica', () => {
    const replica = setMirrorMode(createGeoCattleDemo(), 'replica')
    const { state, result } = assignCollar(replica, {
      collar: 'COL-T3-01',
      animal: 'VAL-09-02',
      fromHour: 12,
      closeActiveFirst: true,
    })

    expect(result.ok).toBe(false)
    expect(result.status).toBe(403)
    expect(result.message).toContain('PC del campo')
    expect(state.assignments).toHaveLength(1)
  })
})

describe('queueHealthProposal', () => {
  it('queues declared remote proposals into mirror_outbox when running in replica mode', () => {
    const replica = setMirrorMode(createGeoCattleDemo(), 'replica')
    const first = queueHealthProposal(replica)
    const second = queueHealthProposal(first.state)

    expect(first.result.ok).toBe(true)
    expect(first.result.status).toBe(202)
    expect(second.state.outboxCount).toBe(2)
  })

  it('applies directly without outbox queueing when running on the field PC', () => {
    const field = createGeoCattleDemo()
    const { state, result } = queueHealthProposal(field)

    expect(result.ok).toBe(true)
    expect(result.status).toBe(201)
    expect(state.outboxCount).toBe(0)
  })
})
