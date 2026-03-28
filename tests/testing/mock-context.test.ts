import { describe, it, expect } from 'vitest'
import {
  mockPreToolUse,
  mockPostToolUse,
  mockUserPromptSubmit,
  mockSession,
  mockStop,
  mockContext,
} from '../../src/testing/mock-context.js'

describe('mockPreToolUse', () => {
  it('crea contexto válido con tool_name y tool_input', () => {
    const ctx = mockPreToolUse('Write', { new_string: 'content' })

    expect(ctx.hook_event_name).toBe('PreToolUse')
    expect(ctx.tool_name).toBe('Write')
    expect(ctx.tool_input).toBeDefined()
    expect(ctx.tool_input.new_string).toBe('content')
  })

  it('incluye session_id autogenerado', () => {
    const ctx = mockPreToolUse('Edit', {})

    expect(ctx.session_id).toBeDefined()
    expect(ctx.session_id).toMatch(/^test-session-\d+$/)
  })

  it('soporta overrides parciales', () => {
    const ctx = mockPreToolUse('Bash', { command: 'ls' }, {
      session_id: 'custom-session',
    })

    expect(ctx.session_id).toBe('custom-session')
    expect(ctx.tool_name).toBe('Bash')
    expect(ctx.tool_input.command).toBe('ls')
  })

  it('inicializa tool_input con valores undefined', () => {
    const ctx = mockPreToolUse('Write', { new_string: 'test' })

    expect(ctx.tool_input.command).toBeUndefined()
    expect(ctx.tool_input.file_path).toBeUndefined()
    expect(ctx.tool_input.old_string).toBeUndefined()
  })
})

describe('mockPostToolUse', () => {
  it('crea contexto válido de PostToolUse', () => {
    const ctx = mockPostToolUse('Edit', { new_string: 'modified' })

    expect(ctx.hook_event_name).toBe('PostToolUse')
    expect(ctx.tool_name).toBe('Edit')
    expect(ctx.tool_input.new_string).toBe('modified')
  })

  it('incluye tool_response como undefined por defecto', () => {
    const ctx = mockPostToolUse('Write', {})

    expect(ctx.tool_response).toBeUndefined()
  })

  it('soporta overrides con tool_response', () => {
    const response = { status: 'success' }
    const ctx = mockPostToolUse('Bash', { command: 'ls' }, {
      tool_response: response,
    })

    expect(ctx.tool_response).toEqual(response)
  })
})

describe('mockUserPromptSubmit', () => {
  it('crea contexto con prompt', () => {
    const prompt = 'Write a function to calculate factorial'
    const ctx = mockUserPromptSubmit(prompt)

    expect(ctx.hook_event_name).toBe('UserPromptSubmit')
    expect(ctx.prompt).toBe(prompt)
  })

  it('incluye session_id autogenerado', () => {
    const ctx = mockUserPromptSubmit('test prompt')

    expect(ctx.session_id).toBeDefined()
    expect(ctx.session_id).toMatch(/^test-session-/)
  })

  it('soporta overrides', () => {
    const ctx = mockUserPromptSubmit('prompt', {
      session_id: 'my-session',
    })

    expect(ctx.session_id).toBe('my-session')
    expect(ctx.prompt).toBe('prompt')
  })
})

describe('mockSession', () => {
  it('crea contexto SessionStart por defecto', () => {
    const ctx = mockSession()

    expect(ctx.hook_event_name).toBe('SessionStart')
    expect(ctx.cwd).toBe('/tmp/test-project')
  })

  it('soporta SessionEnd', () => {
    const ctx = mockSession('SessionEnd')

    expect(ctx.hook_event_name).toBe('SessionEnd')
  })

  it('incluye session_id autogenerado', () => {
    const ctx = mockSession()

    expect(ctx.session_id).toBeDefined()
    expect(ctx.session_id).toMatch(/^test-session-/)
  })

  it('soporta overrides de cwd', () => {
    const ctx = mockSession('SessionStart', {
      cwd: '/home/user/project',
    })

    expect(ctx.cwd).toBe('/home/user/project')
  })
})

describe('mockStop', () => {
  it('crea contexto de Stop válido', () => {
    const ctx = mockStop()

    expect(ctx.hook_event_name).toBe('Stop')
    expect(ctx.session_id).toBeDefined()
  })

  it('soporta overrides', () => {
    const ctx = mockStop({
      stop_reason: 'max_tokens',
    })

    expect(ctx.stop_reason).toBe('max_tokens')
  })
})

describe('mockContext', () => {
  it('crea contexto genérico PreToolUse', () => {
    const ctx = mockContext('PreToolUse', 'Write', { new_string: 'content' })

    expect(ctx.hook_event_name).toBe('PreToolUse')
    expect(ctx.tool_name).toBe('Write')
    expect(ctx.tool_input).toEqual({ new_string: 'content' })
  })

  it('crea contexto genérico PostToolUse', () => {
    const ctx = mockContext('PostToolUse', 'Edit', { new_string: 'modified' })

    expect(ctx.hook_event_name).toBe('PostToolUse')
    expect(ctx.tool_name).toBe('Edit')
  })

  it('crea contexto genérico UserPromptSubmit', () => {
    const ctx = mockContext('UserPromptSubmit', '', { prompt: 'test' })

    expect(ctx.hook_event_name).toBe('UserPromptSubmit')
    expect(ctx.prompt).toBe('test')
  })

  it('incluye session_id en todos los contextos', () => {
    const ctx1 = mockContext('PreToolUse', 'Write', {})
    const ctx2 = mockContext('SessionStart', '', {})
    const ctx3 = mockContext('Stop', '', {})

    expect(ctx1.session_id).toBeDefined()
    expect(ctx2.session_id).toBeDefined()
    expect(ctx3.session_id).toBeDefined()
  })
})
