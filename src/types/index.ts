/**
 * Tipos TypeScript para todos los eventos de Claude Code hooks.
 * Referencia: https://docs.anthropic.com/en/docs/claude-code/hooks
 */

export type HookEventName =
  | 'PreToolUse'
  | 'PostToolUse'
  | 'SessionStart'
  | 'SessionEnd'
  | 'UserPromptSubmit'
  | 'Stop'
  | 'PreCompact'
  | 'SubagentStart'
  | 'SubagentStop'
  | 'Notification'

export interface BaseHookInput {
  session_id?: string
  hook_event_name?: HookEventName
  transcript_path?: string
}

/** Herramientas de edición de archivos */
export interface FileToolInput {
  file_path?: string
  new_string?: string
  old_string?: string
  content?: string
  description?: string
}

/** PreToolUse — se ejecuta antes de cualquier herramienta */
export interface PreToolUseInput extends BaseHookInput {
  tool_name: string
  tool_input: FileToolInput & {
    command?: string
    [key: string]: unknown
  }
}

/** PostToolUse — se ejecuta después de que una herramienta completa */
export interface PostToolUseInput extends BaseHookInput {
  tool_name: string
  tool_input: PreToolUseInput['tool_input']
  tool_response?: unknown
}

/** UserPromptSubmit — cuando el usuario envía un prompt */
export interface UserPromptSubmitInput extends BaseHookInput {
  prompt: string
}

/** SessionStart / SessionEnd */
export interface SessionInput extends BaseHookInput {
  cwd?: string
}

/** Stop — cuando Claude termina de responder */
export interface StopInput extends BaseHookInput {
  stop_reason?: string
}

/** SubagentStart / SubagentStop */
export interface SubagentInput extends BaseHookInput {
  agent_name?: string
  task?: string
}

/** Notification */
export interface NotificationInput extends BaseHookInput {
  message?: string
  level?: 'info' | 'warning' | 'error'
}

/** Unión de todos los inputs posibles */
export type HookInput =
  | PreToolUseInput
  | PostToolUseInput
  | UserPromptSubmitInput
  | SessionInput
  | StopInput
  | SubagentInput
  | NotificationInput

/** Resultado que un hook puede retornar */
export interface HookResult {
  /** 'block' detiene la ejecución (solo PreToolUse), 'allow' la permite */
  decision?: 'block' | 'allow'
  /** Razón legible para el usuario */
  reason?: string
  /** Continuar con el siguiente hook en la cadena */
  continue?: boolean
  hookSpecificOutput?: {
    hookEventName: HookEventName
    permissionDecision?: 'allow' | 'deny' | 'ask'
    permissionDecisionReason?: string
    additionalContext?: string
  }
}

/** Función handler de un hook */
export type HookHandler<T extends HookInput = HookInput> = (
  input: T
) => HookResult | Promise<HookResult>

/** Definición completa de un hook */
export interface HookDefinition<T extends HookInput = HookInput> {
  event: HookEventName
  /** Matcher para el tool_name (regex string, ej: 'Write|Edit', 'Bash') */
  matcher?: string
  handler: HookHandler<T>
  /** Descripción para el catálogo */
  description?: string
  /** Nombre del hook para logging */
  name?: string
}

/** Contexto pasado al ejecutar un hook compuesto */
export interface ComposedHookContext {
  results: HookResult[]
  stopped: boolean
}
