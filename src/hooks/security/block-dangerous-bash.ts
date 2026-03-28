import { createHook, block, allow } from '../../core/create-hook.js'
import type { PreToolUseInput } from '../../types/index.js'

/** Comandos que nunca deben ejecutarse */
const DANGEROUS_COMMANDS = [
  'rm -rf /',
  'rm -rf ~',
  'rm -rf *',
  'format c:',
  'del /s /q c:\\',
  ':(){:|:&};:',           // fork bomb
  'dd if=/dev/zero of=/dev/sda',
  'mkfs.',
  '> /dev/sda',
  'chmod -R 777 /',
  'chown -R root /',
]

/**
 * Bloquea comandos Bash potencialmente destructivos.
 *
 * Evento: PreToolUse (Bash)
 *
 * @example
 * import { blockDangerousBash } from 'hookcraft/hooks'
 */
export const blockDangerousBash = createHook<PreToolUseInput>({
  event: 'PreToolUse',
  matcher: 'Bash',
  name: 'block-dangerous-bash',
  description: 'Bloquea comandos Bash destructivos o potencialmente dañinos',
  handler: (input) => {
    const cmd = (input.tool_input?.command ?? '').toLowerCase()

    if (!cmd) return allow()

    for (const dangerous of DANGEROUS_COMMANDS) {
      if (cmd.includes(dangerous.toLowerCase())) {
        return block(`Comando peligroso detectado: "${dangerous}". Este comando podría causar pérdida irreversible de datos.`)
      }
    }

    return allow()
  },
})

/** Crea un hook con lista de comandos peligrosos personalizada */
export function createBlockDangerousBashHook(commands: string[]) {
  return createHook<PreToolUseInput>({
    event: 'PreToolUse',
    matcher: 'Bash',
    name: 'block-dangerous-bash-custom',
    description: 'Bloquea comandos Bash peligrosos (configuración personalizada)',
    handler: (input) => {
      const cmd = (input.tool_input?.command ?? '').toLowerCase()
      if (!cmd) return allow()

      for (const dangerous of commands) {
        if (cmd.includes(dangerous.toLowerCase())) {
          return block(`Comando bloqueado: "${dangerous}"`)
        }
      }

      return allow()
    },
  })
}
