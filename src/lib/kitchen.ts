/** Recreación de la regla de Copiloto: una clave identifica un pedido, por más veces que llegue. */
export interface Receipt {
  /** Pedido creado (201) o respuesta repetida (200). */
  status: 201 | 200
  order: number
  /** Veces que llegó esta misma clave. */
  attempts: number
}

export interface Kitchen {
  receive: (key: string) => Receipt
  readonly orders: number
  readonly requests: number
}

export function openKitchen(): Kitchen {
  const seen = new Map<string, { order: number; attempts: number }>()
  let requests = 0

  return {
    receive(key) {
      requests += 1
      const saved = seen.get(key)
      if (saved) {
        saved.attempts += 1
        return { status: 200, ...saved }
      }
      const created = { order: seen.size + 1, attempts: 1 }
      seen.set(key, created)
      return { status: 201, ...created }
    },
    get orders() {
      return seen.size
    },
    get requests() {
      return requests
    },
  }
}
