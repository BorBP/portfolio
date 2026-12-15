/** Reglas de despacho de Vitrina Araucanía: cada local arma su propio pedido. */
export const FREE_SHIPPING_FROM = 45_000
export const SHIPPING_FEE = 3_990

interface StallOrder {
  subtotal: number
  shipping: number
  total: number
}

export const shipsFree = (subtotal: number): boolean => subtotal >= FREE_SHIPPING_FROM

export function stallOrder(price: number, quantity: number): StallOrder {
  const subtotal = price * quantity
  const shipping = quantity > 0 && !shipsFree(subtotal) ? SHIPPING_FEE : 0
  return { subtotal, shipping, total: subtotal + shipping }
}

// es-CL no separa los miles de cuatro cifras, así que se pide el separador siempre.
const pesos = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
  useGrouping: 'always',
} as Intl.NumberFormatOptions)

export const formatPesos = (amount: number): string => pesos.format(amount)
