import { createHook, block, allow } from '../../core/create-hook.js'
import type { PreToolUseInput } from '../../types/index.js'

/**
 * Bloquea git push --force a ramas protegidas (main, master, develop).
 *
 * Evento: PreToolUse (Bash)
 */
export const noForcePush = createHook<PreToolUseInput>({
  event: 'PreToolUse',
  matcher: 'Bash',
  name: 'no-force-push',
  description: 'Bloquea git push --force a ramas protegidas',
  handler: (input) => {
    const cmd = (input.tool_input?.command ?? '').toLowerCase()

    const isForce = /git\s+push.*(-f\b|--force\b|--force-with-lease\b)/.test(cmd)
    const isProtected = /(main|master|develop|production|prod)\b/.test(cmd)

    if (isForce && isProtected) {
      return block('git push --force a rama protegida bloqueado. Usa un PR o confirma con el equipo antes de hacer force push.')
    }

    return allow()
  },
})

/** Crea un hook con lista de ramas protegidas personalizada */
export function createNoForcePushHook(protectedBranches: string[]) {
  const branchPattern = new RegExp(`(${protectedBranches.join('|')})\\b`)

  return createHook<PreToolUseInput>({
    event: 'PreToolUse',
    matcher: 'Bash',
    name: 'no-force-push-custom',
    description: `Bloquea force push a: ${protectedBranches.join(', ')}`,
    handler: (input) => {
      const cmd = (input.tool_input?.command ?? '').toLowerCase()
      const isForce = /git\s+push.*(-f\b|--force\b|--force-with-lease\b)/.test(cmd)

      if (isForce && branchPattern.test(cmd)) {
        return block(`git push --force bloqueado en ramas protegidas: ${protectedBranches.join(', ')}`)
      }

      return allow()
    },
  })
}
