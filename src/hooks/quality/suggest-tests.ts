import { createHook, feedback } from '../../core/create-hook.js'
import type { PostToolUseInput } from '../../types/index.js'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

interface TestFramework {
  configFiles: string[]
  command: string
  language: string
}

const TEST_FRAMEWORKS: TestFramework[] = [
  {
    language: 'Python',
    configFiles: ['pytest.ini', 'pyproject.toml', 'setup.cfg', 'tests'],
    command: 'pytest --tb=short -q',
  },
  {
    language: 'TypeScript/JavaScript (vitest)',
    configFiles: ['vitest.config.ts', 'vitest.config.js', 'vitest.config.mts'],
    command: 'npm test',
  },
  {
    language: 'TypeScript/JavaScript (jest)',
    configFiles: ['jest.config.ts', 'jest.config.js', 'jest.config.mjs'],
    command: 'npm test',
  },
]

const CODE_EXTENSIONS = ['.py', '.ts', '.tsx', '.js', '.jsx', '.mts', '.mjs']

function detectTestFramework(cwd: string): TestFramework | null {
  for (const framework of TEST_FRAMEWORKS) {
    for (const configFile of framework.configFiles) {
      if (existsSync(join(cwd, configFile))) {
        return framework
      }
    }
  }
  return null
}

/**
 * Sugiere ejecutar tests cuando se modifica código.
 * Compatible con Python (pytest) y TypeScript/JavaScript (vitest, jest).
 *
 * Evento: PostToolUse (Write, Edit)
 */
export const suggestTests = createHook<PostToolUseInput>({
  event: 'PostToolUse',
  matcher: 'Write|Edit',
  name: 'suggest-tests',
  description: 'Sugiere ejecutar tests tras modificar código (Python, TypeScript, JavaScript)',
  handler: (input) => {
    const filePath = input.tool_input?.file_path ?? ''

    if (!filePath) return { decision: 'allow' }

    const isCode = CODE_EXTENSIONS.some(ext => filePath.endsWith(ext))
    if (!isCode) return { decision: 'allow' }

    const cwd = process.env['CLAUDE_PROJECT_DIR'] ?? process.cwd()
    const framework = detectTestFramework(cwd)

    if (!framework) return { decision: 'allow' }

    return feedback(
      `[QUALITY] Archivo ${framework.language} modificado — ejecuta los tests para verificar: ${framework.command}`
    )
  },
})
