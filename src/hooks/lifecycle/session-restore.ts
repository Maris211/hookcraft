import { createHook } from '../../core/create-hook.js'
import type { SessionInput } from '../../types/index.js'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Restaura el estado de la sesión anterior al iniciar.
 * Lee de .hookcraft/session.json en el directorio del proyecto.
 *
 * Evento: SessionStart
 */
export const sessionRestore = createHook<SessionInput>({
  event: 'SessionStart',
  name: 'session-restore',
  description: 'Restaura el estado de la sesión anterior al iniciar',
  handler: (input) => {
    try {
      const cwd = input.cwd ?? process.env['CLAUDE_PROJECT_DIR'] ?? process.cwd()
      const sessionPath = join(cwd, '.hookcraft', 'session.json')

      if (existsSync(sessionPath)) {
        const session = JSON.parse(readFileSync(sessionPath, 'utf8')) as { id?: string; savedAt?: string }
        console.log(`[SESSION] Sesión restaurada: ${session.id ?? 'unknown'} (guardada: ${session.savedAt ?? 'unknown'})`)
      } else {
        const newId = `session-${Date.now()}`
        console.log(`[SESSION] Nueva sesión iniciada: ${newId}`)
      }
    } catch {
      // Non-fatal
    }

    return { decision: 'allow' }
  },
})
