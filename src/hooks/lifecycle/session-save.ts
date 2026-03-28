import { createHook } from '../../core/create-hook.js'
import type { SessionInput } from '../../types/index.js'
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

interface SessionData {
  id: string
  startedAt: string
  savedAt: string
  cwd: string
  edits: number
  commands: number
}

/**
 * Guarda el estado de la sesión al terminar.
 * Almacena en .hookcraft/session.json en el directorio del proyecto.
 *
 * Evento: SessionEnd
 */
export const sessionSave = createHook<SessionInput>({
  event: 'SessionEnd',
  name: 'session-save',
  description: 'Guarda el estado de la sesión al terminar',
  handler: (input) => {
    try {
      const cwd = input.cwd ?? process.env['CLAUDE_PROJECT_DIR'] ?? process.cwd()
      const dataDir = join(cwd, '.hookcraft')

      if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true })

      const sessionPath = join(dataDir, 'session.json')
      let existing: Partial<SessionData> = {}

      try {
        if (existsSync(sessionPath)) {
          existing = JSON.parse(readFileSync(sessionPath, 'utf8')) as Partial<SessionData>
        }
      } catch { /* ignore */ }

      const session: SessionData = {
        id: existing.id ?? `session-${Date.now()}`,
        startedAt: existing.startedAt ?? new Date().toISOString(),
        savedAt: new Date().toISOString(),
        cwd,
        edits: (existing.edits ?? 0),
        commands: (existing.commands ?? 0),
      }

      writeFileSync(sessionPath, JSON.stringify(session, null, 2))
      console.log(`[SESSION] Sesión guardada: ${session.id}`)
    } catch (error) {
      // Non-fatal — hooks nunca crashean
    }

    return { decision: 'allow' }
  },
})
