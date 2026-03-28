import { createHook, feedback } from '../../core/create-hook.js'
import type { PostToolUseInput } from '../../types/index.js'
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

interface ToolUsageEntry {
  tool: string
  timestamp: string
  sessionId: string | undefined
}

interface UsageLog {
  entries: ToolUsageEntry[]
  totalCalls: number
  lastUpdated: string
}

/**
 * Registra el uso de herramientas para estimación de costes.
 * Guarda en .hookcraft/usage.json en el directorio del proyecto.
 *
 * Evento: PostToolUse
 */
export const costTracker = createHook<PostToolUseInput>({
  event: 'PostToolUse',
  name: 'cost-tracker',
  description: 'Registra uso de herramientas para tracking de costes',
  handler: (input) => {
    try {
      const cwd = process.env['CLAUDE_PROJECT_DIR'] ?? process.cwd()
      const dataDir = join(cwd, '.hookcraft')

      if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true })

      const logPath = join(dataDir, 'usage.json')
      let log: UsageLog = { entries: [], totalCalls: 0, lastUpdated: '' }

      if (existsSync(logPath)) {
        try { log = JSON.parse(readFileSync(logPath, 'utf8')) as UsageLog } catch { /* ignore */ }
      }

      log.entries.push({
        tool: input.tool_name,
        timestamp: new Date().toISOString(),
        sessionId: input.session_id,
      })
      log.totalCalls++
      log.lastUpdated = new Date().toISOString()

      // Mantener solo las últimas 1000 entradas
      if (log.entries.length > 1000) log.entries = log.entries.slice(-1000)

      writeFileSync(logPath, JSON.stringify(log, null, 2))
    } catch {
      // Non-fatal
    }

    return { decision: 'allow' }
  },
})
