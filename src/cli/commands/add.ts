import { findById } from '../catalog.js'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export function addCommand(hookId: string | undefined, cwd: string = process.cwd()): void {
  if (!hookId) {
    console.log('\nUsage: hookcraft add <hook-id>')
    console.log('       hookcraft list    — see available hooks\n')
    return
  }

  const entry = findById(hookId)
  if (!entry) {
    console.log(`\nHook "${hookId}" not found in catalog.`)
    console.log('Run "hookcraft list" to see available hooks.\n')
    process.exit(1)
    return
  }

  const handlerPath = join(cwd, '.claude', 'hooks', 'hook-handler.ts')

  if (!existsSync(handlerPath)) {
    console.log('\nNo hook-handler.ts found. Run "hookcraft init" first.\n')
    process.exit(1)
    return
  }

  const content = readFileSync(handlerPath, 'utf8')

  // Check if already imported
  if (content.includes(entry.exportName)) {
    console.log(`\n  ${entry.id} already present in hook-handler.ts\n`)
    return
  }

  console.log(`\nAdding ${entry.name} (${entry.id}) to hook-handler.ts...`)
  console.log(`  Event: ${entry.event}${entry.matcher ? ` | Matcher: ${entry.matcher}` : ''}`)
  console.log(`  ${entry.description}\n`)
  console.log('  ⚠ Automatic injection not yet implemented.')
  console.log('  Add manually to your hook-handler.ts:\n')
  console.log(`  import { ${entry.exportName} } from '${entry.importPath}'`)
  console.log(`  // Register in createRunner:`)
  console.log(`  // '${entry.id}': ${entry.exportName}\n`)
  console.log('  Then add to .claude/settings.json:')

  const eventConfig = entry.matcher
    ? `"${entry.event}": [{ "matcher": "${entry.matcher}", "hooks": [{ "type": "command", "command": "npx tsx .claude/hooks/hook-handler.ts ${entry.id}" }] }]`
    : `"${entry.event}": [{ "hooks": [{ "type": "command", "command": "npx tsx .claude/hooks/hook-handler.ts ${entry.id}" }] }]`

  console.log(`  ${eventConfig}\n`)
}
