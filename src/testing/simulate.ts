import type { HookDefinition, HookInput, HookResult } from '../types/index.js'

export interface SimulationResult {
  result: HookResult
  blocked: boolean
  allowed: boolean
  reason: string | undefined
  additionalContext: string | undefined
  error: Error | undefined
}

/**
 * Simula la ejecución de un hook con un input dado.
 * Captura el resultado y lo normaliza para assertions.
 *
 * @example
 * const sim = await simulateHook(blockSecrets, mockPreToolUse('Write', { new_string: 'sk-abc' }))
 * expect(sim.blocked).toBe(true)
 */
export async function simulateHook(
  hook: HookDefinition,
  input: HookInput
): Promise<SimulationResult> {
  let result: HookResult
  let error: Error | undefined

  try {
    result = await Promise.resolve(hook.handler(input))
  } catch (err) {
    error = err instanceof Error ? err : new Error(String(err))
    result = { decision: 'allow' }
  }

  return {
    result,
    blocked: result.decision === 'block',
    allowed: result.decision !== 'block',
    reason: result.reason,
    additionalContext: result.hookSpecificOutput?.additionalContext,
    error,
  }
}

/**
 * Simula múltiples inputs y retorna todos los resultados.
 */
export async function simulateHookBatch(
  hook: HookDefinition,
  inputs: HookInput[]
): Promise<SimulationResult[]> {
  return Promise.all(inputs.map(input => simulateHook(hook, input)))
}
