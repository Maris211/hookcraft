import { getCatalogByCategory } from '../catalog.js'

export function listCommand(): void {
  const byCategory = getCatalogByCategory()

  console.log('\nhookcraft — available hooks\n')

  for (const [category, entries] of Object.entries(byCategory)) {
    console.log(`  ${category.toUpperCase()}`)
    for (const entry of entries) {
      const matcher = entry.matcher ? ` [${entry.matcher}]` : ''
      console.log(`    ${entry.id.padEnd(22)} ${entry.event}${matcher}`)
      console.log(`    ${''.padEnd(22)} ${entry.description}`)
    }
    console.log()
  }

  console.log(`  Total: ${Object.values(byCategory).flat().length} hooks\n`)
  console.log('  Add a hook:  hookcraft add <id>')
  console.log('  Init project: hookcraft init\n')
}
