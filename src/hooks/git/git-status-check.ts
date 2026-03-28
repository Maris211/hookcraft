import { createHook, allow } from '../../core/create-hook.js'
import type { PreToolUseInput } from '../../types/index.js'

/**
 * Recuerda verificar git status antes de hacer git push.
 *
 * Evento: PreToolUse (Bash)
 */
export const gitStatusCheck = createHook<PreToolUseInput>({
  event: 'PreToolUse',
  matcher: 'Bash',
  name: 'git-status-check',
  description: 'Recomienda verificar git status antes de hacer push',
  handler: (input) => {
    const cmd = (input.tool_input?.command ?? '').toLowerCase()

    if (/git\s+push(?!\s*--force)/.test(cmd)) {
      return allow('Recuerda verificar git status antes de hacer push para confirmar qué se está enviando.')
    }

    return allow()
  },
})
