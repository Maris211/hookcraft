import type {
  HookEventName,
  HookInput,
  PreToolUseInput,
  PostToolUseInput,
  UserPromptSubmitInput,
  SessionInput,
  StopInput,
} from '../types/index.js'

type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

/**
 * Crea un contexto de PreToolUse para tests.
 *
 * @example
 * const ctx = mockPreToolUse('Write', { new_string: 'const key = "sk-abc123..."' })
 */
export function mockPreToolUse(
  toolName: string,
  toolInput: DeepPartial<PreToolUseInput['tool_input']> = {},
  overrides: DeepPartial<PreToolUseInput> = {}
): PreToolUseInput {
  return {
    hook_event_name: 'PreToolUse',
    session_id: `test-session-${Date.now()}`,
    tool_name: toolName,
    tool_input: {
      ...toolInput,
    } as PreToolUseInput['tool_input'],
    ...overrides,
  }
}

/**
 * Crea un contexto de PostToolUse para tests.
 */
export function mockPostToolUse(
  toolName: string,
  toolInput: DeepPartial<PostToolUseInput['tool_input']> = {},
  overrides: DeepPartial<PostToolUseInput> = {}
): PostToolUseInput {
  return {
    hook_event_name: 'PostToolUse',
    session_id: `test-session-${Date.now()}`,
    tool_name: toolName,
    tool_input: {
      ...toolInput,
    } as PostToolUseInput['tool_input'],
    ...overrides,
  }
}

/**
 * Crea un contexto de UserPromptSubmit para tests.
 */
export function mockUserPromptSubmit(
  prompt: string,
  overrides: DeepPartial<UserPromptSubmitInput> = {}
): UserPromptSubmitInput {
  return {
    hook_event_name: 'UserPromptSubmit',
    session_id: `test-session-${Date.now()}`,
    prompt,
    ...overrides,
  }
}

/**
 * Crea un contexto de SessionStart/SessionEnd para tests.
 */
export function mockSession(
  event: 'SessionStart' | 'SessionEnd' = 'SessionStart',
  overrides: DeepPartial<SessionInput> = {}
): SessionInput {
  return {
    hook_event_name: event,
    session_id: `test-session-${Date.now()}`,
    cwd: '/tmp/test-project',
    ...overrides,
  }
}

/**
 * Crea un contexto de Stop para tests.
 */
export function mockStop(overrides: DeepPartial<StopInput> = {}): StopInput {
  return {
    hook_event_name: 'Stop',
    session_id: `test-session-${Date.now()}`,
    ...overrides,
  }
}

/**
 * Alias genérico — usa las funciones específicas cuando puedas.
 *
 * @example
 * const ctx = mockContext('PreToolUse', 'Write', { new_string: 'hello' })
 */
export function mockContext<T extends HookInput>(
  event: HookEventName,
  toolName: string,
  input: Record<string, unknown> = {}
): T {
  const base = {
    hook_event_name: event,
    session_id: `test-session-${Date.now()}`,
  }

  if (event === 'PreToolUse' || event === 'PostToolUse') {
    return {
      ...base,
      tool_name: toolName,
      tool_input: input,
    } as unknown as T
  }

  if (event === 'UserPromptSubmit') {
    return { ...base, prompt: (input['prompt'] as string) ?? '' } as unknown as T
  }

  return { ...base, ...input } as unknown as T
}
