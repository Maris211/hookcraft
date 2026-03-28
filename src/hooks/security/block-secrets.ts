import { createHook, block, allow } from '../../core/create-hook.js'
import type { PreToolUseInput } from '../../types/index.js'

/** Patrones de secrets conocidos */
const SECRET_PATTERNS = [
  { regex: /AKIA[0-9A-Z]{16}/, label: 'AWS Access Key' },
  { regex: /sk-[a-zA-Z0-9]{32,}/, label: 'API secret key (sk-)' },
  { regex: /sk-ant-[a-zA-Z0-9\-]{32,}/, label: 'Anthropic API key' },
  { regex: /pk_live_[a-zA-Z0-9]+/, label: 'Stripe live key' },
  { regex: /[pP]assword\s*=\s*["'][^"']{4,}["']/, label: 'hardcoded password' },
  { regex: /[aA]pi[_-]?[kK]ey\s*=\s*["'][^"']{8,}["']/, label: 'hardcoded API key' },
  { regex: /[tT]oken\s*=\s*["'][^"']{8,}["']/, label: 'hardcoded token' },
  { regex: /[gG]it[hH]ub[_-]?[tT]oken\s*=\s*["'][^"']{8,}["']/, label: 'GitHub token' },
  { regex: /ghp_[a-zA-Z0-9]{36}/, label: 'GitHub personal access token' },
]

/**
 * Bloquea la escritura de archivos que contienen secrets detectados.
 *
 * Eventos: PreToolUse (Write, Edit, MultiEdit)
 *
 * @example
 * // En tu hook-handler.ts:
 * import { blockSecrets } from 'hookcraft/hooks'
 */
export const blockSecrets = createHook<PreToolUseInput>({
  event: 'PreToolUse',
  matcher: 'Write|Edit|MultiEdit',
  name: 'block-secrets',
  description: 'Detecta y bloquea secrets hardcodeados antes de escribir archivos',
  handler: (input) => {
    const content =
      input.tool_input?.new_string ??
      input.tool_input?.content ??
      ''

    if (!content) return allow()

    for (const { regex, label } of SECRET_PATTERNS) {
      if (regex.test(content)) {
        return block(
          `Secret detectado: ${label}. Usa variables de entorno o Keychain en lugar de hardcodear credenciales.`
        )
      }
    }

    return allow()
  },
})

/** Patrones adicionales para proyectos con necesidades específicas */
export function createBlockSecretsHook(additionalPatterns: Array<{ regex: RegExp; label: string }>) {
  const allPatterns = [...SECRET_PATTERNS, ...additionalPatterns]

  return createHook<PreToolUseInput>({
    event: 'PreToolUse',
    matcher: 'Write|Edit|MultiEdit',
    name: 'block-secrets-custom',
    description: 'Detecta secrets hardcodeados (configuración personalizada)',
    handler: (input) => {
      const content = input.tool_input?.new_string ?? input.tool_input?.content ?? ''
      if (!content) return allow()

      for (const { regex, label } of allPatterns) {
        if (regex.test(content)) {
          return block(`Secret detectado: ${label}. Usa variables de entorno.`)
        }
      }

      return allow()
    },
  })
}
