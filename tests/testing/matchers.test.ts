import { describe, it, expect } from 'vitest'
import {
  expectHookToBlock,
  expectHookToAllow,
  expectHookToNotThrow,
  expectHookToProvideFeedback,
} from '../../src/testing/matchers.js'
import { createHook, block, allow, feedback } from '../../src/core/create-hook.js'
import { mockPreToolUse, mockPostToolUse } from '../../src/testing/mock-context.js'
import type { PreToolUseInput, PostToolUseInput } from '../../src/types/index.js'

describe('expectHookToBlock', () => {
  it('no lanza si el hook bloquea', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => block('Test block'),
    })
    const input = mockPreToolUse('Write', {})

    // No debe lanzar
    await expectHookToBlock(hook, input)
  })

  it('lanza Error si el hook permite', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => allow(),
    })
    const input = mockPreToolUse('Write', {})

    await expect(expectHookToBlock(hook, input)).rejects.toThrow(/ALLOW/)
  })

  it('verifica que la razón contiene fragmento esperado', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => block('Secret detected: API key'),
    })
    const input = mockPreToolUse('Write', {})

    // No lanza si el fragmento está en la razón
    await expectHookToBlock(hook, input, 'API key')
  })

  it('lanza Error si la razón no contiene fragmento', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => block('Unauthorized action'),
    })
    const input = mockPreToolUse('Write', {})

    await expect(
      expectHookToBlock(hook, input, 'specific message')
    ).rejects.toThrow(/doesn't match/)
  })

  it('es case-insensitive al verificar fragmento', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => block('Secret Detected'),
    })
    const input = mockPreToolUse('Write', {})

    // Debe funcionar con case diferente
    await expectHookToBlock(hook, input, 'secret')
  })

  it('incluye input en el mensaje de error', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      name: 'test-hook',
      handler: () => allow(),
    })
    const input = mockPreToolUse('Write', { new_string: 'test' })

    try {
      await expectHookToBlock(hook, input)
      expect.fail('Should have thrown')
    } catch (err) {
      if (err instanceof Error) {
        expect(err.message).toContain('test-hook')
      }
    }
  })
})

describe('expectHookToAllow', () => {
  it('no lanza si el hook permite', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => allow(),
    })
    const input = mockPreToolUse('Write', {})

    // No debe lanzar
    await expectHookToAllow(hook, input)
  })

  it('lanza Error si el hook bloquea', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => block('Blocked'),
    })
    const input = mockPreToolUse('Write', {})

    await expect(expectHookToAllow(hook, input)).rejects.toThrow(/BLOCKED/)
  })

  it('incluye razón de bloqueo en el error', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => block('Specific block reason'),
    })
    const input = mockPreToolUse('Write', {})

    try {
      await expectHookToAllow(hook, input)
      expect.fail('Should have thrown')
    } catch (err) {
      if (err instanceof Error) {
        expect(err.message).toContain('Specific block reason')
      }
    }
  })

  it('muestra "no reason given" si no hay razón', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => ({ decision: 'block' }),
    })
    const input = mockPreToolUse('Write', {})

    try {
      await expectHookToAllow(hook, input)
      expect.fail('Should have thrown')
    } catch (err) {
      if (err instanceof Error) {
        expect(err.message).toContain('no reason given')
      }
    }
  })
})

describe('expectHookToNotThrow', () => {
  it('no lanza si el hook no lanza error', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => allow(),
    })
    const input = mockPreToolUse('Write', {})

    await expectHookToNotThrow(hook, input)
  })

  it('lanza Error si el hook handler lanza', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => {
        throw new Error('Handler error')
      },
    })
    const input = mockPreToolUse('Write', {})

    await expect(expectHookToNotThrow(hook, input)).rejects.toThrow(/Handler error/)
  })

  it('incluye mensaje del error original', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => {
        throw new Error('Specific error message')
      },
    })
    const input = mockPreToolUse('Write', {})

    try {
      await expectHookToNotThrow(hook, input)
      expect.fail('Should have thrown')
    } catch (err) {
      if (err instanceof Error) {
        expect(err.message).toContain('Specific error message')
      }
    }
  })
})

describe('expectHookToProvideFeedback', () => {
  it('no lanza si el hook proporciona additionalContext', async () => {
    const hook = createHook<PostToolUseInput>({
      event: 'PostToolUse',
      handler: () => feedback('Test feedback'),
    })
    const input = mockPostToolUse('Edit', {})

    await expectHookToProvideFeedback(hook, input)
  })

  it('lanza Error si no hay additionalContext', async () => {
    const hook = createHook<PreToolUseInput>({
      event: 'PreToolUse',
      handler: () => allow(),
    })
    const input = mockPreToolUse('Write', {})

    await expect(expectHookToProvideFeedback(hook, input)).rejects.toThrow(/feedback/)
  })

  it('verifica que feedback contiene fragmento esperado', async () => {
    const hook = createHook<PostToolUseInput>({
      event: 'PostToolUse',
      handler: () => feedback('Please run tests now'),
    })
    const input = mockPostToolUse('Edit', {})

    // No lanza si el fragmento está en el feedback
    await expectHookToProvideFeedback(hook, input, 'run tests')
  })

  it('lanza Error si feedback no contiene fragmento', async () => {
    const hook = createHook<PostToolUseInput>({
      event: 'PostToolUse',
      handler: () => feedback('Some generic feedback'),
    })
    const input = mockPostToolUse('Edit', {})

    await expect(
      expectHookToProvideFeedback(hook, input, 'specific thing')
    ).rejects.toThrow(/doesn't match/)
  })

  it('es case-insensitive al verificar fragmento', async () => {
    const hook = createHook<PostToolUseInput>({
      event: 'PostToolUse',
      handler: () => feedback('Run Tests Now'),
    })
    const input = mockPostToolUse('Edit', {})

    await expectHookToProvideFeedback(hook, input, 'run tests')
  })

  it('incluye contexto del feedback en error', async () => {
    const hook = createHook<PostToolUseInput>({
      event: 'PostToolUse',
      name: 'feedback-hook',
      handler: () => feedback('Something'),
    })
    const input = mockPostToolUse('Edit', {})

    try {
      await expectHookToProvideFeedback(hook, input, 'expected')
      expect.fail('Should have thrown')
    } catch (err) {
      if (err instanceof Error) {
        expect(err.message).toContain('Something')
      }
    }
  })
})
