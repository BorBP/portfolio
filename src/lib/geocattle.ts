/**
 * Recreación de dos reglas de PostgreSQL y modo espejo en GeoCattle:
 * 1) Exclusión temporal btree_gist sobre [valid_from, valid_to) para collares y animales.
 * 2) Cerco de escritura en réplica web (rol geocattle_app solo SELECT y cola mirror_outbox).
 */

export type MirrorMode = 'field' | 'replica'

export interface AssignmentSpan {
  id: number
  collar: string
  animal: string
  fromHour: number
  toHour: number | null
}

export interface GeoCattleState {
  mode: MirrorMode
  assignments: readonly AssignmentSpan[]
  outboxCount: number
}

export interface CollarActionResult {
  ok: boolean
  status: 201 | 202 | 403 | 409
  assignments: readonly AssignmentSpan[]
  conflictWith?: AssignmentSpan
  message: string
}

export interface AssignCollarParams {
  collar: string
  animal: string
  fromHour: number
  closeActiveFirst: boolean
}

const INITIAL_SPAN: AssignmentSpan = {
  id: 1,
  collar: 'COL-T3-01',
  animal: 'VAL-09-01',
  fromHour: 8,
  toHour: null,
}

/** Evalúa si dos intervalos semiabiertos [from, to) se superponen (operador && en tstzrange). */
export function rangesOverlap(aFrom: number, aTo: number | null, bFrom: number, bTo: number | null): boolean {
  const endA = aTo ?? Number.POSITIVE_INFINITY
  const endB = bTo ?? Number.POSITIVE_INFINITY
  return aFrom < endB && bFrom < endA
}

export function formatSpanHour(hour: number | null): string {
  return hour === null ? '∞' : `${String(hour).padStart(2, '0')}:00`
}

export function createGeoCattleDemo(): GeoCattleState {
  return {
    mode: 'field',
    assignments: [INITIAL_SPAN],
    outboxCount: 0,
  }
}

export function setMirrorMode(state: GeoCattleState, mode: MirrorMode): GeoCattleState {
  return { ...state, mode }
}

/** Intenta asignar un collar en [fromHour, ∞), respetando el modo espejo y btree_gist. */
export function assignCollar(
  state: GeoCattleState,
  { collar, animal, fromHour, closeActiveFirst }: AssignCollarParams,
): { state: GeoCattleState; result: CollarActionResult } {
  if (state.mode === 'replica') {
    return {
      state,
      result: {
        ok: false,
        status: 403,
        assignments: state.assignments,
        message: '403 · Este cambio se registra en el PC del campo (rol geocattle_app solo lectura).',
      },
    }
  }

  let candidateList = state.assignments.map((span) => ({ ...span }))
  if (closeActiveFirst) {
    // Cierra primero la vigencia abierta del mismo collar o animal en la hora exacta del traslado.
    candidateList = candidateList.map((span) =>
      span.toHour === null && (span.collar === collar || span.animal === animal) && fromHour > span.fromHour
        ? { ...span, toHour: fromHour }
        : span,
    )
  }

  const conflict = candidateList.find(
    (span) =>
      (span.collar === collar || span.animal === animal) &&
      rangesOverlap(span.fromHour, span.toHour, fromHour, null),
  )

  if (conflict) {
    return {
      state,
      result: {
        ok: false,
        status: 409,
        assignments: state.assignments,
        conflictWith: conflict,
        message: `409 · Exclusión btree_gist: ${collar} sigue vigente con ${conflict.animal} en [${formatSpanHour(conflict.fromHour)}, ${formatSpanHour(conflict.toHour)}).`,
      },
    }
  }

  const nextId = candidateList.reduce((max, item) => Math.max(max, item.id), 0) + 1
  const nextAssignments = [...candidateList, { id: nextId, collar, animal, fromHour, toHour: null }]
  const nextState: GeoCattleState = { ...state, assignments: nextAssignments }
  return {
    state: nextState,
    result: {
      ok: true,
      status: 201,
      assignments: nextAssignments,
      message: `201 · Vigencia anterior cerrada en ${formatSpanHour(fromHour)} y ${collar} reasignado a ${animal}.`,
    },
  }
}

/** En réplica web, las propuestas declaradas con @mirror_write se encolan en mirror_outbox. */
export function queueHealthProposal(state: GeoCattleState): { state: GeoCattleState; result: CollarActionResult } {
  if (state.mode === 'field') {
    return {
      state,
      result: {
        ok: true,
        status: 201,
        assignments: state.assignments,
        message: '201 · Propuesta sanitaria guardada directo en PostgreSQL del campo.',
      },
    }
  }

  const nextOutbox = state.outboxCount + 1
  const nextState: GeoCattleState = { ...state, outboxCount: nextOutbox }
  return {
    state: nextState,
    result: {
      ok: true,
      status: 202,
      assignments: state.assignments,
      message: `202 · Propuesta encolada en mirror_outbox (${nextOutbox} pendiente${nextOutbox === 1 ? '' : 's'}) hasta sincronizar con el campo.`,
    },
  }
}
