import type { HookDefinition, HookInput, HookResult } from '../types/index.js'

/**
 * Lee stdin con timeout para recibir datos JSON de Claude Code.
 * Claude Code cierra stdin al terminar de enviar datos.
 * Timeout previene que el proceso se cuelgue si stdin no se cierra.
 */
async function readStdin(): Promise<string> {
  if (process.stdin.isTTY) return ''

  return new Promise((resolve) => {
    let data = ''
    const timer = setTimeout(() => {
      process.stdin.removeAllListeners()
      process.stdin.pause()
      resolve(data)
    }, 500)

    process.stdin.setEncoding('utf8')
    process.stdin.on('data', (chunk: string) => {
      data += chunk
    })
    process.stdin.on('end', () => {
      clearTimeout(timer)
      resolve(data)
    })
    process.stdin.on('error', () => {
      clearTimeout(timer)
      resolve('')
    })
    process.stdin.resume()
  })
}

/**
 * Serializa el resultado del hook a JSON para Claude Code.
 */
function serializeResult(result: HookResult): string {
  return JSON.stringify(result)
}

/**
 * Ejecuta un hook leyendo desde stdin y escribiendo a stdout.
 *
 * Claude Code espera:
 * - Exit code 0: procesar JSON de stdout
 * - Exit code 2: error bloqueante (solo PreToolUse) — stderr es feedback
 * - Otros exit codes: error no bloqueante
 *
 * Los hooks NUNCA deben crashear Claude Code — siempre exit 0.
 */
export async function runHook(hook: HookDefinition): Promise<void> {
  // Siempre exit 0 — hooks nunca deben crashear Claude Code
  process.exitCode = 0

  try {
    const stdinRaw = await readStdin()

    let input: HookInput = {} as HookInput
    if (stdinRaw.trim()) {
      try {
        input = JSON.parse(stdinRaw) as HookInput
      } catch {
        // stdin no es JSON válido — continuar con input vacío
      }
    }

    const result = await Promise.resolve(hook.handler(input))

    if (result.decision === 'block') {
      // Bloquear: escribir razón a stderr para feedback, exit 2
      process.stderr.write(`[BLOCKED] ${result.reason ?? 'Hook blocked this action'}\n`)
      process.exit(2)
      return
    }

    // Allow o feedback: escribir JSON a stdout
    console.log(serializeResult(result))
  } catch (error) {
    // Hooks nunca deben crashear Claude Code
    const message = error instanceof Error ? error.message : String(error)
    process.stderr.write(`[WARN] hookcraft runner error: ${message}\n`)
  }
}

/**
 * Crea un runner para múltiples hooks, despachados por nombre de comando.
 * Útil para un hook-handler.ts único que gestiona varios eventos.
 *
 * @example
 * const runner = createRunner({
 *   'pre-edit': blockSecrets,
 *   'pre-bash': blockDangerousBash,
 *   'post-edit': suggestTests,
 * })
 * runner.run(process.argv[2])
 */
export function createRunner(hooks: Record<string, HookDefinition>) {
  return {
    async run(command: string | undefined): Promise<void> {
      process.exitCode = 0

      if (!command) {
        console.log(`Available hooks: ${Object.keys(hooks).join(', ')}`)
        return
      }

      const hook = hooks[command]
      if (!hook) {
        // Comando desconocido — pasar sin error
        console.log(`[OK] Hook: ${command}`)
        return
      }

      try {
        await runHook(hook)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        process.stderr.write(`[WARN] Hook ${command} error: ${message}\n`)
      }
    },
  }
}
