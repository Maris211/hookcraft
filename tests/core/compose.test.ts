import { describe, it, expect } from 'vitest'
import { composeHooks } from '../../src/core/compose.js'
import { createHook, block, allow } from '../../src/core/create-hook.js'
import { mockPreToolUse } from '../../src/testing/mock-context.js'
import type { PreToolUseInput } from '../../src/types/index.js'

describe('composeHooks', () => {
  it('ejecuta hooks en orden y permite todos si ninguno bloquea', async () => {
    const hook1 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      matcher: 'Write',
      handler: () => allow(),
    })

    const hook2 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      matcher: 'Write',
      handler: () => allow(),
    })

    const composed = composeHooks([hook1, hook2])
    const input = mockPreToolUse('Write', { new_string: 'safe content' })

    const result = await Promise.resolve(composed.handler(input))

    expect(result.decision).toBe('allow')
  })

  it('para en el primer bloqueo (short-circuit)', async () => {
    const hook1 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      matcher: 'Write',
      handler: () => block('Hook 1 blocks'),
    })

    const hook2 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      matcher: 'Write',
      handler: () => block('Hook 2 blocks'),
    })

    const composed = composeHooks([hook1, hook2])
    const input = mockPreToolUse('Write', { new_string: 'content' })

    const result = await Promise.resolve(composed.handler(input))

    expect(result.decision).toBe('block')
    expect(result.reason).toBe('Hook 1 blocks')
  })

  it('retorna el último resultado cuando todos permiten', async () => {
    const hook1 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => allow(),
    })

    const hook2 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => allow('Last hook feedback'),
    })

    const composed = composeHooks([hook1, hook2])
    const input = mockPreToolUse('Write', { new_string: 'content' })

    const result = await Promise.resolve(composed.handler(input))

    expect(result.decision).toBe('allow')
    expect(result.hookSpecificOutput?.additionalContext).toBe('Last hook feedback')
  })

  it('hereda event del primer hook si no se especifica en opciones', async () => {
    const hook1 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => allow(),
    })

    const hook2 = createHook<PreToolUseInput>({
      event: 'PostToolUse',
      handler: () => allow(),
    })

    const composed = composeHooks([hook1, hook2])

    expect(composed.event).toBe('PreToolUse')
  })

  it('hereda matcher del primer hook si no se especifica en opciones', async () => {
    const hook1 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      matcher: 'Write|Edit',
      handler: () => allow(),
    })

    const hook2 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      matcher: 'Bash',
      handler: () => allow(),
    })

    const composed = composeHooks([hook1, hook2])

    expect(composed.matcher).toBe('Write|Edit')
  })

  it('usa opciones de event y matcher si se proporcionan', async () => {
    const hook1 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      matcher: 'Write',
      handler: () => allow(),
    })

    const composed = composeHooks([hook1], {
      event: 'PostToolUse',
      matcher: 'Bash',
    })

    expect(composed.event).toBe('PostToolUse')
    expect(composed.matcher).toBe('Bash')
  })

  it('genera nombre descriptivo basado en nombres de hooks', async () => {
    const hook1 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      name: 'block-secrets',
      handler: () => allow(),
    })

    const hook2 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      name: 'block-bash',
      handler: () => allow(),
    })

    const composed = composeHooks([hook1, hook2])

    expect(composed.name).toContain('block-secrets')
    expect(composed.name).toContain('block-bash')
  })

  it('retorna allow por defecto si la lista de hooks está vacía', async () => {
    const composed = composeHooks([])
    const input = mockPreToolUse('Write', { new_string: 'content' })

    const result = await Promise.resolve(composed.handler(input))

    expect(result.decision).toBe('allow')
  })

  it('maneja hooks async correctamente', async () => {
    const hook1 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: async () => {
        await new Promise(resolve => setTimeout(resolve, 10))
        return allow()
      },
    })

    const hook2 = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: async () => {
        await new Promise(resolve => setTimeout(resolve, 10))
        return allow()
      },
    })

    const composed = composeHooks([hook1, hook2])
    const input = mockPreToolUse('Write', { new_string: 'content' })

    const result = await Promise.resolve(composed.handler(input))

    expect(result.decision).toBe('allow')
  })
})
