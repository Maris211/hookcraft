import { describe, it, expect } from 'vitest'
import { blockSecrets, createBlockSecretsHook } from '../../../src/hooks/security/block-secrets.js'
import { mockPreToolUse } from '../../../src/testing/mock-context.js'
import { expectHookToBlock, expectHookToAllow } from '../../../src/testing/matchers.js'

describe('blockSecrets', () => {
  it('bloquea AWS Access Keys (AKIA + 16 chars alfanuméricos)', async () => {
    const input = mockPreToolUse('Write', { new_string: 'AKIA1234567890ABCDEF' })

    await expectHookToBlock(blockSecrets, input, 'AWS Access Key')
  })

  it('bloquea sk- keys de 32+ caracteres', async () => {
    const input = mockPreToolUse('Write', { new_string: 'sk-' + 'a'.repeat(32) })

    await expectHookToBlock(blockSecrets, input, 'API secret key')
  })

  it('bloquea Anthropic API keys (sk-ant-)', async () => {
    const input = mockPreToolUse('Write', { new_string: 'sk-ant-' + 'a'.repeat(32) })

    await expectHookToBlock(blockSecrets, input, 'Anthropic API key')
  })

  it('bloquea Stripe live keys (pk_live_)', async () => {
    const input = mockPreToolUse('Write', { new_string: 'pk_live_abc123def456' })

    await expectHookToBlock(blockSecrets, input, 'Stripe live key')
  })

  it('bloquea password = "secretvalue"', async () => {
    const input = mockPreToolUse('Write', { new_string: 'password = "mysecretpassword123"' })

    await expectHookToBlock(blockSecrets, input, 'hardcoded password')
  })

  it('bloquea API_KEY = "secretvalue"', async () => {
    const input = mockPreToolUse('Write', { new_string: 'api_key = "my-secret-api-key"' })

    await expectHookToBlock(blockSecrets, input, 'hardcoded API key')
  })

  it('bloquea token = "secretvalue"', async () => {
    const input = mockPreToolUse('Write', { new_string: 'token = "my-secret-token-value"' })

    await expectHookToBlock(blockSecrets, input, 'hardcoded token')
  })

  it('bloquea GitHub tokens (ghp_)', async () => {
    const input = mockPreToolUse('Write', { new_string: 'ghp_' + 'a'.repeat(36) })

    await expectHookToBlock(blockSecrets, input, 'GitHub personal access token')
  })

  it('permite contenido limpio sin secrets', async () => {
    const input = mockPreToolUse('Write', { new_string: 'const myVar = "safe content"' })

    await expectHookToAllow(blockSecrets, input)
  })

  it('permite string vacío', async () => {
    const input = mockPreToolUse('Write', { new_string: '' })

    await expectHookToAllow(blockSecrets, input)
  })

  it('permite undefined/null en tool_input', async () => {
    const input = mockPreToolUse('Write', {})

    await expectHookToAllow(blockSecrets, input)
  })

  it('busca en new_string primero, luego content', async () => {
    // Prioriza new_string
    const input1 = mockPreToolUse('Write', {
      new_string: 'AKIA1234567890ABCDEF',
      content: 'safe',
    })

    await expectHookToBlock(blockSecrets, input1)

    // Fallback a content si new_string no existe
    const input2 = mockPreToolUse('Edit', {
      new_string: undefined,
      content: 'AKIA1234567890ABCDEF',
    })

    await expectHookToBlock(blockSecrets, input2)
  })

  it('retorna decision "block" con razón descriptiva', async () => {
    const input = mockPreToolUse('Write', { new_string: 'AKIA1234567890ABCDEF' })
    const result = await Promise.resolve(blockSecrets.handler(input))

    expect(result.decision).toBe('block')
    expect(result.reason).toBeDefined()
    expect(result.reason).toContain('Secret detectado')
  })
})

describe('createBlockSecretsHook', () => {
  it('crea un hook con patrones adicionales', async () => {
    const customHook = createBlockSecretsHook([
      { regex: /CUSTOM_SECRET_\w+/, label: 'Custom secret' },
    ])

    const input = mockPreToolUse('Write', { new_string: 'CUSTOM_SECRET_xyz123' })

    await expectHookToBlock(customHook, input, 'Custom secret')
  })

  it('mantiene patrones originales además de los custom', async () => {
    const customHook = createBlockSecretsHook([
      { regex: /MY_CUSTOM_\w+/, label: 'My custom' },
    ])

    // Original patterns deben seguir funcionando
    const input1 = mockPreToolUse('Write', { new_string: 'AKIA1234567890ABCDEF' })
    await expectHookToBlock(customHook, input1)

    // Custom patterns también
    const input2 = mockPreToolUse('Write', { new_string: 'MY_CUSTOM_secret' })
    await expectHookToBlock(customHook, input2)
  })

  it('permite contenido limpio con patrones custom', async () => {
    const customHook = createBlockSecretsHook([
      { regex: /UNIQUE_PATTERN_\w+/, label: 'Unique' },
    ])

    const input = mockPreToolUse('Write', { new_string: 'const safe = "content"' })

    await expectHookToAllow(customHook, input)
  })
})
