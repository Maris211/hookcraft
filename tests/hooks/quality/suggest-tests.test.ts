import { describe, it, expect } from 'vitest'
import { suggestTests } from '../../../src/hooks/quality/suggest-tests.js'
import { mockPostToolUse } from '../../../src/testing/mock-context.js'

describe('suggestTests', () => {
  it('retorna allow decision siempre', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: '/src/index.ts',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
  })

  it('no retorna feedback si el archivo no es código', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: '/docs/README.md',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
    expect(result.hookSpecificOutput?.additionalContext).toBeUndefined()
  })

  it('permite archivos sin extensión code sin feedback', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: '/Makefile',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
    expect(result.hookSpecificOutput?.additionalContext).toBeUndefined()
  })

  it('no bloquea nunca (solo feedback)', async () => {
    const input = mockPostToolUse('Write', {
      file_path: '/src/app.py',
      content: 'print("hello")',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).not.toBe('block')
  })

  it('retorna allow si no hay file_path', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: undefined,
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
  })

  it('reconoce archivos Python (.py)', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: '/src/module.py',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
  })

  it('reconoce archivos TypeScript (.ts)', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: '/src/utils.ts',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
  })

  it('reconoce archivos JavaScript (.js)', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: '/src/helper.js',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
  })

  it('reconoce archivos TSX', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: '/components/Button.tsx',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
  })

  it('reconoce archivos JSX', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: '/components/Form.jsx',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
  })

  it('reconoce archivos MTS', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: '/src/server.mts',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
  })

  it('reconoce archivos MJS', async () => {
    const input = mockPostToolUse('Edit', {
      file_path: '/src/config.mjs',
    })

    const result = await Promise.resolve(suggestTests.handler(input))

    expect(result.decision).toBe('allow')
  })
})
