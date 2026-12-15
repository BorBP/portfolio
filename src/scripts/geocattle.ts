import {
  assignCollar,
  createGeoCattleDemo,
  formatSpanHour,
  queueHealthProposal,
  setMirrorMode,
  type CollarActionResult,
  type GeoCattleState,
  type MirrorMode,
} from '@/lib/geocattle'
import { move, swap } from '@/scripts/motion'

const COLLAR = 'COL-T3-01'
const NEXT_ANIMAL = 'VAL-09-02'
const REASSIGN_HOUR = 12

export function mountGeoCattle(root: HTMLElement): void {
  const spansList = root.querySelector<HTMLElement>('[data-spans]')
  const statusEl = root.querySelector<HTMLElement>('[data-status]')
  const outboxEl = root.querySelector<HTMLElement>('[data-outbox]')
  const roleHintEl = root.querySelector<HTMLElement>('[data-role-hint]')
  const directBtn = root.querySelector<HTMLButtonElement>('[data-assign-direct]')
  const closeBtn = root.querySelector<HTMLButtonElement>('[data-assign-close]')
  const proposalBtn = root.querySelector<HTMLButtonElement>('[data-proposal]')
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-reset]')
  const controls = root.querySelector<HTMLElement>('[data-controls]')

  if (!spansList || !statusEl || !outboxEl || !roleHintEl || !directBtn || !closeBtn || !proposalBtn || !resetBtn || !controls) {
    return
  }

  let state: GeoCattleState = createGeoCattleDemo()
  const rows = new Map([[state.assignments[0]!.id, spansList.querySelector<HTMLElement>('li')!]])
  let lastResult: CollarActionResult | null = null

  function render() {
    const conflictId = lastResult && !lastResult.ok ? lastResult.conflictWith?.id : undefined
    for (const [id, row] of rows) {
      if (state.assignments.some((span) => span.id === id)) continue
      row.remove()
      rows.delete(id)
    }
    for (const span of state.assignments) {
      const existing = rows.get(span.id)
      // Cada vigencia conserva su fila: así se ve cuál se cerró y cuál es nueva.
      const row = existing ?? (rows.values().next().value!.cloneNode(true) as HTMLElement)
      const closed = span.toHour !== null
      row.className = closed ? 'span closed' : 'span active'
      row.removeAttribute('data-conflict')
      row.querySelector('strong')!.textContent = `${span.collar} → ${span.animal}`
      row.querySelector('.range')!.textContent = `[${formatSpanHour(span.fromHour)}, ${formatSpanHour(span.toHour)})`
      row.querySelector('.badge')!.textContent = closed ? 'Cerrada' : 'Vigente'
      if (!existing) {
        rows.set(span.id, row)
        spansList!.append(row)
        move(row, { opacity: [0, 1], translate: ['0 -0.5rem', '0 0'] }, 240)
      }
      if (span.id === conflictId) {
        row.dataset.conflict = 'true'
        move(row, { translate: ['0 0', '-0.3rem 0', '0.3rem 0', '0 0'] }, 260)
      }
    }

    swap(outboxEl!, String(state.outboxCount))
    roleHintEl!.textContent =
      state.mode === 'field'
        ? 'Rol geocattle_app con escritura en asignaciones; btree_gist impide superposiciones.'
        : 'Réplica web: geocattle_app solo tiene SELECT sobre asignaciones; solo encola propuestas.'

    if (lastResult) {
      statusEl!.textContent = lastResult.message
      statusEl!.dataset.tone = lastResult.ok ? 'ok' : 'error'
    } else {
      statusEl!.textContent = `${COLLAR} está asignado a VAL-09-01 desde las 08:00 sin fecha de término.`
      delete statusEl!.dataset.tone
    }

    const alreadyReassigned = state.assignments.some((span) => span.animal === NEXT_ANIMAL)
    directBtn!.disabled = alreadyReassigned && state.mode === 'field'
    closeBtn!.disabled = alreadyReassigned && state.mode === 'field'
    resetBtn!.hidden = state.assignments.length === 1 && state.outboxCount === 0 && lastResult === null
  }

  function applyUpdate(next: { state: GeoCattleState; result: CollarActionResult }) {
    state = next.state
    lastResult = next.result
    render()
  }

  root.addEventListener('change', (event) => {
    const target = event.target
    if (target instanceof HTMLInputElement && target.name === 'geocattle-mode') {
      state = setMirrorMode(state, target.value as MirrorMode)
      lastResult = null
      render()
    }
  })

  directBtn.addEventListener('click', () => {
    applyUpdate(
      assignCollar(state, {
        collar: COLLAR,
        animal: NEXT_ANIMAL,
        fromHour: REASSIGN_HOUR,
        closeActiveFirst: false,
      }),
    )
  })

  closeBtn.addEventListener('click', () => {
    applyUpdate(
      assignCollar(state, {
        collar: COLLAR,
        animal: NEXT_ANIMAL,
        fromHour: REASSIGN_HOUR,
        closeActiveFirst: true,
      }),
    )
  })

  proposalBtn.addEventListener('click', () => {
    applyUpdate(queueHealthProposal(state))
  })

  resetBtn.addEventListener('click', () => {
    const mode = state.mode
    state = setMirrorMode(createGeoCattleDemo(), mode)
    lastResult = null
    render()
  })

  controls.hidden = false
  render()
}
