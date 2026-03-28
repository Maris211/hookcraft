import type { HookDefinition, HookInput } from '../types/index.js'
import { simulateHook } from './simulate.js'

/**
 * Aserta que un hook bloquea el input dado.
 * Lanza un error descriptivo si el hook no bloquea.
 *
 * @example
 * await expectHookToBlock(blockSecrets, mockPreToolUse('Write', { new_string: 'sk-abc123...' }))
 */
export async function expectHookToBlock(
  hook: HookDefinition,
  input: HookInput,
  expectedReasonFragment?: string
): Promise<void> {
  const sim = await simulateHook(hook, input)

  if (!sim.blocked) {
    throw new Error(
      `Expected hook "${hook.name ?? 'hook'}" to BLOCK but it ALLOWED.\n` +
      `Input: ${JSON.stringify(input, null, 2)}\n` +
      `Result: ${JSON.stringify(sim.result, null, 2)}`
    )
  }

  if (expectedReasonFragment && sim.reason) {
    if (!sim.reason.toLowerCase().includes(expectedReasonFragment.toLowerCase())) {
      throw new Error(
        `Hook blocked correctly but reason doesn't match.\n` +
        `Expected reason to contain: "${expectedReasonFragment}"\n` +
        `Actual reason: "${sim.reason}"`
      )
    }
  }
}

/**
 * Aserta que un hook permite el input dado.
 * Lanza un error descriptivo si el hook bloquea.
 *
 * @example
 * await expectHookToAllow(blockSecrets, mockPreToolUse('Write', { new_string: 'const x = 1' }))
 */
export async function expectHookToAllow(
  hook: HookDefinition,
  input: HookInput
): Promise<void> {
  const sim = await simulateHook(hook, input)

  if (sim.blocked) {
    throw new Error(
      `Expected hook "${hook.name ?? 'hook'}" to ALLOW but it BLOCKED.\n` +
      `Reason: ${sim.reason ?? 'no reason given'}\n` +
      `Input: ${JSON.stringify(input, null, 2)}`
    )
  }
}

/**
 * Aserta que el hook no lanza errores.
 */
export async function expectHookToNotThrow(
  hook: HookDefinition,
  input: HookInput
): Promise<void> {
  const sim = await simulateHook(hook, input)

  if (sim.error) {
    throw new Error(
      `Expected hook "${hook.name ?? 'hook'}" to not throw but got error:\n${sim.error.message}`
    )
  }
}

/**
 * Aserta que el hook provee contexto adicional (para PostToolUse feedback hooks).
 */
export async function expectHookToProvideFeedback(
  hook: HookDefinition,
  input: HookInput,
  expectedFragment?: string
): Promise<void> {
  const sim = await simulateHook(hook, input)

  if (!sim.additionalContext) {
    throw new Error(
      `Expected hook "${hook.name ?? 'hook'}" to provide feedback (additionalContext) but got none.\n` +
      `Result: ${JSON.stringify(sim.result, null, 2)}`
    )
  }

  if (expectedFragment && !sim.additionalContext.toLowerCase().includes(expectedFragment.toLowerCase())) {
    throw new Error(
      `Hook provided feedback but doesn't match expected fragment.\n` +
      `Expected to contain: "${expectedFragment}"\n` +
      `Actual: "${sim.additionalContext}"`
    )
  }
}
