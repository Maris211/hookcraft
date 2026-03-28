#!/usr/bin/env node
/**
 * hookcraft CLI
 * Usage:
 *   hookcraft init          — scaffold hook-handler.ts + settings.json
 *   hookcraft list          — list available hooks in catalog
 *   hookcraft add <id>      — add a hook to your project
 *   hookcraft --version     — show version
 *   hookcraft --help        — show help
 */

import { initCommand } from './commands/init.js'
import { listCommand } from './commands/list.js'
import { addCommand } from './commands/add.js'

const VERSION = '1.0.0'

const HELP = `
hookcraft — TypeScript SDK for Claude Code hooks

Usage:
  hookcraft <command> [options]

Commands:
  init              Scaffold hook-handler.ts + settings.json in current project
  list              List all available hooks in the catalog
  add <hook-id>     Show how to add a hook to your project

Options:
  --version, -v     Show version
  --help, -h        Show this help

Examples:
  npx hookcraft init
  npx hookcraft list
  npx hookcraft add block-secrets

Documentation: https://github.com/lrisa/hookcraft
`

const args = process.argv.slice(2)
const command = args[0]
const rest = args.slice(1)

switch (command) {
  case 'init':
    initCommand(process.cwd())
    break

  case 'list':
    listCommand()
    break

  case 'add':
    addCommand(rest[0], process.cwd())
    break

  case '--version':
  case '-v':
    console.log(VERSION)
    break

  case '--help':
  case '-h':
  case undefined:
    console.log(HELP)
    break

  default:
    console.error(`\nUnknown command: ${command}`)
    console.log('Run "hookcraft --help" for usage.\n')
    process.exit(1)
}
