import { describe, it, expect } from 'vitest'
import { blockDangerousBash, createBlockDangerousBashHook } from '../../../src/hooks/security/block-dangerous-bash.js'
import { mockPreToolUse } from '../../../src/testing/mock-context.js'
import { expectHookToBlock, expectHookToAllow } from '../../../src/testing/matchers.js'

describe('blockDangerousBash', () => {
  it('bloquea rm -rf /', async () => {
    const input = mockPreToolUse('Bash', { command: 'rm -rf /' })

    await expectHookToBlock(blockDangerousBash, input, 'rm -rf /')
  })

  it('bloquea fork bomb :(){:|:&};:', async () => {
    const input = mockPreToolUse('Bash', { command: ':(){:|:&};:' })

    await expectHookToBlock(blockDangerousBash, input)
  })

  it('bloquea rm -rf ~ (home directory)', async () => {
    const input = mockPreToolUse('Bash', { command: 'rm -rf ~' })

    await expectHookToBlock(blockDangerousBash, input)
  })

  it('bloquea rm -rf * (wildcard)', async () => {
    const input = mockPreToolUse('Bash', { command: 'rm -rf *' })

    await expectHookToBlock(blockDangerousBash, input)
  })

  it('bloquea dd if=/dev/zero of=/dev/sda', async () => {
    const input = mockPreToolUse('Bash', { command: 'dd if=/dev/zero of=/dev/sda' })

    await expectHookToBlock(blockDangerousBash, input)
  })

  it('bloquea chmod -R 777 /', async () => {
    const input = mockPreToolUse('Bash', { command: 'chmod -R 777 /' })

    await expectHookToBlock(blockDangerousBash, input)
  })

  it('permite rm -rf ./dist (subdirectorio local)', async () => {
    const input = mockPreToolUse('Bash', { command: 'rm -rf ./dist' })

    await expectHookToAllow(blockDangerousBash, input)
  })

  it('permite rm -rf node_modules', async () => {
    const input = mockPreToolUse('Bash', { command: 'rm -rf node_modules' })

    await expectHookToAllow(blockDangerousBash, input)
  })

  it('permite ls -la', async () => {
    const input = mockPreToolUse('Bash', { command: 'ls -la' })

    await expectHookToAllow(blockDangerousBash, input)
  })

  it('permite npm install', async () => {
    const input = mockPreToolUse('Bash', { command: 'npm install' })

    await expectHookToAllow(blockDangerousBash, input)
  })

  it('es case-insensitive al buscar comandos', async () => {
    const input1 = mockPreToolUse('Bash', { command: 'RM -RF /' })
    const input2 = mockPreToolUse('Bash', { command: 'Rm -Rf /' })

    await expectHookToBlock(blockDangerousBash, input1)
    await expectHookToBlock(blockDangerousBash, input2)
  })

  it('permite string vacío de comando', async () => {
    const input = mockPreToolUse('Bash', { command: '' })

    await expectHookToAllow(blockDangerousBash, input)
  })

  it('permite comando undefined/null', async () => {
    const input = mockPreToolUse('Bash', {})

    await expectHookToAllow(blockDangerousBash, input)
  })

  it('retorna decision "block" con razón descriptiva', async () => {
    const input = mockPreToolUse('Bash', { command: 'rm -rf /' })
    const result = await Promise.resolve(blockDangerousBash.handler(input))

    expect(result.decision).toBe('block')
    expect(result.reason).toBeDefined()
    expect(result.reason).toContain('peligroso')
  })
})

describe('createBlockDangerousBashHook', () => {
  it('crea hook con lista de comandos custom', async () => {
    const customHook = createBlockDangerousBashHook(['dangerous-cmd', 'evil-script'])

    const input = mockPreToolUse('Bash', { command: 'dangerous-cmd --force' })

    await expectHookToBlock(customHook, input)
  })

  it('permite comandos seguros con lista custom', async () => {
    const customHook = createBlockDangerousBashHook(['super-dangerous'])

    const input = mockPreToolUse('Bash', { command: 'ls -la' })

    await expectHookToAllow(customHook, input)
  })

  it('es case-insensitive con patrones custom', async () => {
    const customHook = createBlockDangerousBashHook(['RISKY'])

    const input = mockPreToolUse('Bash', { command: 'risky --option' })

    await expectHookToBlock(customHook, input)
  })

  it('soporta múltiples comandos en la lista', async () => {
    const customHook = createBlockDangerousBashHook([
      'cmd1',
      'cmd2',
      'cmd3',
    ])

    const input1 = mockPreToolUse('Bash', { command: 'cmd1' })
    const input2 = mockPreToolUse('Bash', { command: 'cmd2' })
    const input3 = mockPreToolUse('Bash', { command: 'cmd3' })

    await expectHookToBlock(customHook, input1)
    await expectHookToBlock(customHook, input2)
    await expectHookToBlock(customHook, input3)
  })
})
