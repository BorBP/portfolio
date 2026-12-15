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
  let lastResult: CollarActionResult | null = null

  function render() {
    spansList!.replaceChildren(
      ...state.assignments.map((span) => {
        const li = document.createElement('li')
        const closed = span.toHour !== null
        li.className = closed ? 'span closed' : 'span active'
        if (lastResult && !lastResult.ok && lastResult.conflictWith?.id === span.id) {
          li.dataset.conflict = 'true'
        }

        const header = document.createElement('div')
        header.className = 'span-head'

        const code = document.createElement('strong')
        code.textContent = `${span.collar} → ${span.animal}`

        const range = document.createElement('span')
        range.className = 'range'
        range.textContent = `[${formatSpanHour(span.fromHour)}, ${formatSpanHour(span.toHour)})`

        const badge = document.createElement('span')
        badge.className = 'badge'
        badge.textContent = closed ? 'Cerrada' : 'Vigente'

        header.append(code, range)
        li.append(header, badge)
        return li
      }),
    )

    outboxEl!.textContent = String(state.outboxCount)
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
