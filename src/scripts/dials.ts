import { swap } from '@/scripts/motion'

type Table = Record<string, { changed: string | null; values: Record<string, { value: number; angle: number }> }>

export function mountDials(root: HTMLElement): void {
  const table = JSON.parse(root.dataset.table ?? '{}') as Table
  const dials = [...root.querySelectorAll<HTMLElement>('[data-param]')]

  function show(variant: string) {
    const entry = table[variant]
    if (!entry) return
    for (const dial of dials) {
      const param = dial.dataset.param ?? ''
      const reading = entry.values[param]
      if (!reading) continue
      dial.querySelector<SVGGElement>('.needle')?.style.setProperty('--angle', `${reading.angle}deg`)
      const value = dial.querySelector('[data-value]')
      if (value) swap(value, String(reading.value))
      dial.toggleAttribute('data-changed', entry.changed === param)
    }
  }

  root.addEventListener('change', (event) => {
    const input = event.target
    if (input instanceof HTMLInputElement && input.name === 'variant') show(input.value)
  })
}
