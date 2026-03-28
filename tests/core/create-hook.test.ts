import { describe, it, expect } from 'vitest'
import { createHook, block, allow, feedback } from '../../src/core/create-hook.js'
import type { PreToolUseInput, HookDefinition } from '../../src/types/index.js'

describe('createHook', () => {
  it('retorna una definición con event, matcher y handler', () => {
    const definition = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      matcher: 'Write|Edit',
      handler: () => allow(),
    })

    expect(definition).toHaveProperty('event', 'PreToolUse')
    expect(definition).toHaveProperty('matcher', 'Write|Edit')
    expect(definition).toHaveProperty('handler')
    expect(typeof definition.handler).toBe('function')
  })

  it('preserva descripción y nombre opcionales', () => {
    const definition = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      matcher: 'Bash',
      name: 'my-hook',
      description: 'Test hook',
      handler: () => allow(),
    })

    expect(definition.name).toBe('my-hook')
    expect(definition.description).toBe('Test hook')
  })
})

describe('block()', () => {
  it('retorna objeto con decision "block" y razón', () => {
    const result = block('Secrets detected')

    expect(result).toEqual({
      decision: 'block',
      reason: 'Secrets detected',
    })
  })

  it('preserva la razón exactamente como se pasa', () => {
    const reason = 'Custom reason with special chars: !@#$%'
    const result = block(reason)

    expect(result.reason).toBe(reason)
  })
})

describe('allow()', () => {
  it('retorna objeto con decision "allow" sin additionalContext', () => {
    const result = allow()

    expect(result.decision).toBe('allow')
    expect(result.hookSpecificOutput).toBeUndefined()
  })

  it('incluye additionalContext cuando se proporciona', () => {
    const context = 'Additional context provided'
    const result = allow(context)

    expect(result.decision).toBe('allow')
    expect(result.hookSpecificOutput).toBeDefined()
    expect(result.hookSpecificOutput?.additionalContext).toBe(context)
    expect(result.hookSpecificOutput?.permissionDecision).toBe('allow')
    expect(result.hookSpecificOutput?.hookEventName).toBe('PreToolUse')
  })

  it('incluye hookSpecificOutput solo cuando additionalContext es no-vacío', () => {
    const resultEmpty = allow('')
    const resultUndefined = allow(undefined)

    expect(resultEmpty.hookSpecificOutput).toBeUndefined()
    expect(resultUndefined.hookSpecificOutput).toBeUndefined()
  })
})

describe('feedback()', () => {
  it('retorna objeto con decision "allow" y additionalContext', () => {
    const context = 'Test feedback message'
    const result = feedback(context)

    expect(result.decision).toBe('allow')
    expect(result.hookSpecificOutput?.additionalContext).toBe(context)
  })

  it('establece hookEventName a PostToolUse', () => {
    const result = feedback('Test')

    expect(result.hookSpecificOutput?.hookEventName).toBe('PostToolUse')
  })

  it('siempre retorna hookSpecificOutput', () => {
    const result = feedback('')

    expect(result.hookSpecificOutput).toBeDefined()
    expect(result.hookSpecificOutput?.additionalContext).toBe('')
  })
})
