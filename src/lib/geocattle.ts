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

const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`

/** El intervalo [from, to) dicho en palabras. */
export function spanLabel(fromHour: number, toHour: number | null): string {
  return toHour === null ? `desde las ${clock(fromHour)}` : `de ${clock(fromHour)} a ${clock(toHour)}`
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
        message: 'Rechazado (403). Los collares se cambian solo en el PC del campo.',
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
        message: `Rechazado (409). ${collar} sigue en ${conflict.animal} ${spanLabel(conflict.fromHour, conflict.toHour)}. Primero hay que cerrar esa asignación.`,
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
      message: `Listo (201). ${collar} está en ${animal} ${spanLabel(fromHour, null)} y la asignación anterior quedó cerrada.`,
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
        message: 'Listo (201). La propuesta sanitaria se guardó directo en el PC del campo.',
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
      message: 'En espera (202). La propuesta se guardará cuando el PC del campo la reciba y la aplique.',
    },
  }
}
