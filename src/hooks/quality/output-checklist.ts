import { createHook } from '../../core/create-hook.js'
import type { StopInput } from '../../types/index.js'

/** Items del checklist de calidad por defecto */
const DEFAULT_CHECKLIST = [
  '¿Hay TODO/FIXME sin resolver?',
  '¿Se ejecutaron los tests?',
  '¿Se verificó el cambio antes de reportar DONE?',
]

/**
 * Emite un checklist de calidad al final de cada turno.
 * Ayuda a evitar reportar código incompleto o sin verificar.
 *
 * Evento: Stop
 */
export const outputChecklist = createHook<StopInput>({
  event: 'Stop',
  name: 'output-checklist',
  description: 'Emite checklist de calidad al finalizar cada turno',
  handler: () => {
    const items = DEFAULT_CHECKLIST.map((item, i) => `(${i + 1}) ${item}`).join(' ')
    console.log(`[OUTPUT-QUALITY] Checklist: ${items}`)
    return { decision: 'allow' }
  },
})

/** Crea un checklist personalizado */
export function createOutputChecklistHook(items: string[]) {
  return createHook<StopInput>({
    event: 'Stop',
    name: 'output-checklist-custom',
    description: 'Emite checklist de calidad personalizado',
    handler: () => {
      const formatted = items.map((item, i) => `(${i + 1}) ${item}`).join(' ')
      console.log(`[OUTPUT-QUALITY] Checklist: ${formatted}`)
      return { decision: 'allow' }
    },
  })
}
