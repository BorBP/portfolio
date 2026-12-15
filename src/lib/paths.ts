/** Antepone la subcarpeta de publicación (`base`) a una ruta interna. */
export function joinBase(base: string, path: string): string {
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}

export const withBase = (path: string) => joinBase(import.meta.env.BASE_URL, path)
