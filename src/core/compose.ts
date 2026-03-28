import type { HookDefinition, HookInput, HookResult } from '../types/index.js'

/**
 * Compone múltiples hooks en uno solo.
 * Ejecuta los hooks en orden y para en el primer 'block'.
 * Todos los hooks deben ser del mismo evento y matcher.
 *
 * @example
 * const securitySuite = composeHooks([blockSecrets, blockDangerousBash])
 */
export function composeHooks(
  hooks: HookDefinition[],
  options?: {
    event?: HookDefinition['event']
    matcher?: string
    name?: string
  }
): HookDefinition {
  const firstHook = hooks[0]

  const resolvedMatcher = options?.matcher ?? firstHook?.matcher

  return {
    event: options?.event ?? firstHook?.event ?? 'PreToolUse',
    ...(resolvedMatcher !== undefined && { matcher: resolvedMatcher }),
    name: options?.name ?? `composed(${hooks.map(h => h.name ?? 'hook').join(', ')})`,
    description: `Composed hook: ${hooks.map(h => h.description ?? h.name ?? 'hook').join(' + ')}`,
    handler: async (input: HookInput): Promise<HookResult> => {
      const results: HookResult[] = []

      for (const hook of hooks) {
        const result = await Promise.resolve(hook.handler(input))
        results.push(result)

        // Para en el primer bloqueo
        if (result.decision === 'block') {
          return result
        }
      }

      // Último resultado o allow por defecto
      return results[results.length - 1] ?? { decision: 'allow' }
    },
  }
}
