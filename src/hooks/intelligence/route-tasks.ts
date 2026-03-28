import { createHook } from '../../core/create-hook.js'
import type { UserPromptSubmitInput } from '../../types/index.js'

/** Par patrón → agente con peso */
export interface TaskPattern {
  pattern: RegExp
  agent: string
  weight: number
}

/** Resultado del routing */
export interface RoutingResult {
  agent: string
  confidence: number
  complexity: 'LOW' | 'MEDIUM' | 'HIGH'
  reason: string
  shouldDelegate: boolean
}

/** Patrones por defecto (extraídos de router.js — battle-tested) */
export const DEFAULT_TASK_PATTERNS: TaskPattern[] = [
  { pattern: /test|spec|coverage|unit.test|integration.test|prueba|cobertura/i, agent: 'tester', weight: 3 },
  { pattern: /review|audit|security.check|vulnerabilit|revisa|auditor/i, agent: 'reviewer', weight: 3 },
  { pattern: /research|find|busca|search|documentation|explore|analiz|cómo.funciona|qué.hace|explica|investiga/i, agent: 'researcher', weight: 3 },
  { pattern: /design|architect|structure|trade.off|evalua|compara|debería|cuál.es.mejor/i, agent: 'architect', weight: 3 },
  { pattern: /deploy|docker|ci\/cd|pipeline|kubernetes|infraestructur|desplieg/i, agent: 'devops', weight: 3 },
  { pattern: /api|endpoint|server|backend|database|sql|orm|autenticaci|authenticat/i, agent: 'backend-dev', weight: 2 },
  { pattern: /ui|frontend|component|react|css|style|modal|button|interfaz/i, agent: 'frontend-dev', weight: 2 },
  { pattern: /ml|machine.learning|fine.tun|embedding|rag|llm|dataset|pytorch/i, agent: 'coder', weight: 3 },
  { pattern: /implement|create|build|add|write.code|escrib|crea|añade|modifica/i, agent: 'coder', weight: 1 },
]

const SWARM_KEYWORDS = /migrate|migra|refactor|entire|all.module|multi.module|full.stack|end.to.end/i

function countSteps(text: string): number {
  const patterns = [/\b\d+\.\s/g, /\band.then\b/gi, /\btambién\b/gi, /\bfinally\b/gi, /\bluego\b/gi]
  return patterns.reduce((count, re) => count + (text.match(re) ?? []).length, 0)
}

/** Función de routing pura — se puede usar sin el hook */
export function routeTask(prompt: string, patterns = DEFAULT_TASK_PATTERNS): RoutingResult {
  const scores: Record<string, number> = {}

  for (const { pattern, agent, weight } of patterns) {
    if (pattern.test(prompt)) {
      scores[agent] = (scores[agent] ?? 0) + weight
    }
  }

  const activeAgents = Object.keys(scores)
  const domainCount = activeAgents.length
  const steps = countSteps(prompt)
  const hasSwarmKeywords = SWARM_KEYWORDS.test(prompt)

  let complexity: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW'
  if (hasSwarmKeywords || domainCount >= 2 || steps >= 3) complexity = 'HIGH'
  else if (steps >= 1 || domainCount === 1) complexity = 'MEDIUM'

  let topAgent = 'coder'
  let topScore = 0
  for (const [agent, score] of Object.entries(scores)) {
    if (score > topScore) { topScore = score; topAgent = agent }
  }

  return {
    agent: topAgent,
    confidence: topScore > 0 ? Math.min(0.9, 0.6 + topScore * 0.1) : 0.4,
    complexity,
    shouldDelegate: complexity === 'HIGH' || complexity === 'MEDIUM' || topScore >= 3,
    reason: topScore > 0 ? `Highest score: ${topScore} across ${domainCount} domain(s)` : 'Default routing',
  }
}

/**
 * Hook que recomienda el agente óptimo para cada tarea del usuario.
 * Se ejecuta en UserPromptSubmit y añade contexto de routing.
 *
 * @example
 * import { routeTasksHook } from 'hookcraft/hooks'
 */
export const routeTasksHook = createHook<UserPromptSubmitInput>({
  event: 'UserPromptSubmit',
  name: 'route-tasks',
  description: 'Recomienda el agente óptimo basado en el prompt del usuario',
  handler: (input) => {
    const prompt = input.prompt ?? ''
    if (!prompt) return { decision: 'allow' }

    const result = routeTask(prompt)

    const context = [
      `[ROUTING] Agente recomendado: ${result.agent} (confianza: ${(result.confidence * 100).toFixed(0)}%)`,
      `[ROUTING] Complejidad: ${result.complexity} | Delegar: ${result.shouldDelegate ? 'sí' : 'no'}`,
    ].join('\n')

    return {
      decision: 'allow',
      hookSpecificOutput: {
        hookEventName: 'UserPromptSubmit',
        additionalContext: context,
      },
    }
  },
})

/** Crea un hook de routing con patrones personalizados */
export function createRouteTasksHook(patterns: TaskPattern[]) {
  return createHook<UserPromptSubmitInput>({
    event: 'UserPromptSubmit',
    name: 'route-tasks-custom',
    description: 'Routing personalizado de tareas',
    handler: (input) => {
      const result = routeTask(input.prompt ?? '', patterns)
      return {
        decision: 'allow',
        hookSpecificOutput: {
          hookEventName: 'UserPromptSubmit',
          additionalContext: `[ROUTING] ${result.agent} (${(result.confidence * 100).toFixed(0)}%)`,
        },
      }
    },
  })
}
