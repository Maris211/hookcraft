import type { HookDefinition, HookInput } from '../types/index.js'

/**
 * Crea un hook tipado con el evento, matcher y handler especificados.
 *
 * @example
 * const myHook = createHook({
 *   event: 'PreToolUse',
 *   matcher: 'Write|Edit',
 *   handler: (input) => {
 *     if (someCondition) return { decision: 'block', reason: '...' }
 *     return { decision: 'allow' }
 *   }
 * })
 */
export function createHook<T extends HookInput>(
  definition: HookDefinition<T>
): HookDefinition<T> {
  return definition
}

/** Retorna un resultado de bloqueo */
export function block(reason: string): { decision: 'block'; reason: string } {
  return { decision: 'block', reason }
}

/** Retorna un resultado de permiso */
export function allow(additionalContext?: string): {
  decision: 'allow'
  hookSpecificOutput?: {
    hookEventName: 'PreToolUse'
    permissionDecision: 'allow'
    additionalContext?: string
  }
} {
  if (additionalContext) {
    return {
      decision: 'allow',
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'allow',
        additionalContext,
      },
    }
  }
  return { decision: 'allow' }
}

/** Retorna feedback para Claude sin bloquear */
export function feedback(context: string): {
  decision: 'allow'
  hookSpecificOutput: {
    hookEventName: 'PostToolUse'
    additionalContext: string
  }
} {
  return {
    decision: 'allow',
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      additionalContext: context,
    },
  }
}
