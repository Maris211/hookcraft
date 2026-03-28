export interface CatalogEntry {
  id: string
  name: string
  category: string
  event: string
  matcher?: string
  description: string
  importPath: string
  exportName: string
}

export const CATALOG: CatalogEntry[] = [
  {
    id: 'block-secrets',
    name: 'Block Secrets',
    category: 'security',
    event: 'PreToolUse',
    matcher: 'Write|Edit|MultiEdit',
    description: 'Detecta y bloquea secrets hardcodeados (AWS keys, API keys, tokens, passwords)',
    importPath: 'hookcraft/hooks',
    exportName: 'blockSecrets',
  },
  {
    id: 'block-dangerous-bash',
    name: 'Block Dangerous Bash',
    category: 'security',
    event: 'PreToolUse',
    matcher: 'Bash',
    description: 'Bloquea comandos Bash destructivos (rm -rf /, fork bomb, dd, etc.)',
    importPath: 'hookcraft/hooks',
    exportName: 'blockDangerousBash',
  },
  {
    id: 'suggest-tests',
    name: 'Suggest Tests',
    category: 'quality',
    event: 'PostToolUse',
    matcher: 'Write|Edit',
    description: 'Sugiere ejecutar tests al modificar código Python, TypeScript o JavaScript',
    importPath: 'hookcraft/hooks',
    exportName: 'suggestTests',
  },
  {
    id: 'output-checklist',
    name: 'Output Checklist',
    category: 'quality',
    event: 'Stop',
    description: 'Emite checklist de calidad al finalizar cada turno (TODO, tests, verify)',
    importPath: 'hookcraft/hooks',
    exportName: 'outputChecklist',
  },
  {
    id: 'route-tasks',
    name: 'Route Tasks',
    category: 'intelligence',
    event: 'UserPromptSubmit',
    description: 'Recomienda el agente óptimo basado en el prompt del usuario',
    importPath: 'hookcraft/hooks',
    exportName: 'routeTasksHook',
  },
  {
    id: 'session-save',
    name: 'Session Save',
    category: 'lifecycle',
    event: 'SessionEnd',
    description: 'Guarda el estado de la sesión al terminar en .hookcraft/session.json',
    importPath: 'hookcraft/hooks',
    exportName: 'sessionSave',
  },
  {
    id: 'session-restore',
    name: 'Session Restore',
    category: 'lifecycle',
    event: 'SessionStart',
    description: 'Restaura el estado de la sesión anterior al iniciar',
    importPath: 'hookcraft/hooks',
    exportName: 'sessionRestore',
  },
  {
    id: 'no-force-push',
    name: 'No Force Push',
    category: 'git',
    event: 'PreToolUse',
    matcher: 'Bash',
    description: 'Bloquea git push --force a ramas protegidas (main, master, develop)',
    importPath: 'hookcraft/hooks',
    exportName: 'noForcePush',
  },
  {
    id: 'git-status-check',
    name: 'Git Status Check',
    category: 'git',
    event: 'PreToolUse',
    matcher: 'Bash',
    description: 'Recomienda verificar git status antes de hacer push',
    importPath: 'hookcraft/hooks',
    exportName: 'gitStatusCheck',
  },
  {
    id: 'cost-tracker',
    name: 'Cost Tracker',
    category: 'observability',
    event: 'PostToolUse',
    description: 'Registra el uso de herramientas para estimación de costes',
    importPath: 'hookcraft/hooks',
    exportName: 'costTracker',
  },
]

export function getCatalogByCategory(): Record<string, CatalogEntry[]> {
  const result: Record<string, CatalogEntry[]> = {}
  for (const entry of CATALOG) {
    if (!result[entry.category]) result[entry.category] = []
    result[entry.category]!.push(entry)
  }
  return result
}

export function findById(id: string): CatalogEntry | undefined {
  return CATALOG.find(e => e.id === id)
}
