# hookcraft

> The TypeScript SDK for Claude Code hooks — build, test, and share hooks with confidence.

[![npm version](https://img.shields.io/npm/v/hookcraft)](https://www.npmjs.com/package/hookcraft)
[![downloads](https://img.shields.io/npm/dm/hookcraft)](https://www.npmjs.com/package/hookcraft)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![tests](https://img.shields.io/badge/tests-104%20passing-brightgreen)](https://github.com/lorenzorisamaristany/hookcraft)

## The Problem

Claude Code hooks are powerful but fragmented. Today they're scattered shell scripts or loose JavaScript files without types, impossible to test, and almost impossible to share. Every project copies the same defensive code. **hookcraft** changes that.

## Quick Start

Install and initialize in seconds:

```bash
npm install hookcraft

npx hookcraft init
```

This generates a fully-typed `hook-handler.ts` and configures your `settings.json` automatically. You're ready to write hooks.

## Creating Your First Hook

Here's a complete, working example:

```typescript
import { createHook, block, allow } from 'hookcraft'
import type { PreToolUseInput } from 'hookcraft'

const noConsoleLog = createHook<PreToolUseInput>({
  event: 'PreToolUse',
  matcher: 'Write|Edit',
  handler: (input) => {
    if (input.tool_input?.new_string?.includes('console.log(')) {
      return block('console.log detected — use the application logger instead')
    }
    return allow()
  },
})
```

That's it. Full type safety. Reusable. Testable.

## Built-In Hooks

hookcraft ships with 10 production-ready hooks across 6 categories:

| Hook | Category | Event | Description |
|------|----------|-------|-------------|
| `blockSecrets` | security | PreToolUse | Detects AWS keys, API keys, tokens hardcoded in files |
| `blockDangerousBash` | security | PreToolUse | Blocks `rm -rf /`, fork bombs, and destructive shell commands |
| `suggestTests` | quality | PostToolUse | Suggests running pytest/vitest/jest after code changes |
| `outputChecklist` | quality | Stop | Checklist: TODOs, tests run, verify before ending turn |
| `routeTasksHook` | intelligence | UserPromptSubmit | Recommends the optimal agent for each task |
| `sessionSave` | lifecycle | SessionEnd | Saves session state to `.hookcraft/session.json` |
| `sessionRestore` | lifecycle | SessionStart | Restores previous session on startup |
| `noForcePush` | git | PreToolUse | Blocks `git push --force` to protected branches |
| `gitStatusCheck` | git | PreToolUse | Recommends `git status` before push |
| `costTracker` | observability | PostToolUse | Logs tool usage to `.hookcraft/usage.json` |

## Composing Hooks

Chain multiple hooks to run in sequence — stops at the first block:

```typescript
import { composeHooks } from 'hookcraft'
import { blockSecrets, blockDangerousBash } from 'hookcraft/hooks'

// Executes in order, stops on first block
const securitySuite = composeHooks([blockSecrets, blockDangerousBash])
```

## Testing (What Makes hookcraft Unique)

hookcraft includes a dedicated testing framework — **nothing else in the Claude Code ecosystem has this**:

```typescript
import { describe, test } from 'vitest'
import { mockPreToolUse, expectHookToBlock, expectHookToAllow } from 'hookcraft/testing'
import { blockSecrets } from 'hookcraft/hooks'

describe('blockSecrets', () => {
  test('blocks hardcoded API keys', async () => {
    const ctx = mockPreToolUse('Write', {
      new_string: 'const API_KEY = "sk-abc123abc123abc123abc123abc123abc123"'
    })
    await expectHookToBlock(blockSecrets, ctx)
  })

  test('allows clean code', async () => {
    const ctx = mockPreToolUse('Write', {
      new_string: 'const API_KEY = process.env.OPENAI_API_KEY'
    })
    await expectHookToAllow(blockSecrets, ctx)
  })
})
```

### Testing Utilities

- `mockPreToolUse()` — Mock a PreToolUse event
- `mockPostToolUse()` — Mock a PostToolUse event
- `mockUserPromptSubmit()` — Mock a UserPromptSubmit event
- `mockSession()` — Mock lifecycle events
- `expectHookToBlock()` — Assert a hook blocks with optional reason matching
- `expectHookToAllow()` — Assert a hook allows
- `expectHookToNotThrow()` — Assert no runtime errors
- `expectHookToProvideFeedback()` — Assert feedback is provided

## CLI Reference

```bash
hookcraft init          # Scaffold hook-handler.ts + settings.json
hookcraft list          # List all available hooks
hookcraft add <id>      # Add a hook to your project
hookcraft --version     # Show version
```

## Why hookcraft vs Copying Scripts?

| Feature | Copy-paste scripts | hookcraft |
|---------|-------------------|-----------|
| TypeScript types | ❌ | ✅ |
| npm install | ❌ | ✅ |
| Testing utilities | ❌ | ✅ |
| Hook composition | ❌ | ✅ |
| CLI scaffolding | ❌ | ✅ |
| Shared library | ❌ | ✅ |

## Key Features

- **Fully typed** — All Claude Code hook events have TypeScript definitions
- **npm-first** — First TypeScript SDK for Claude Code published on npm
- **Battle-tested hooks** — 10 hooks proven in production Claude Code workflows
- **Zero dependencies** — Lightweight, no external libraries required
- **Easy composition** — Chain hooks together with `composeHooks()`
- **Testable** — Built-in framework to test hooks before deployment

## API Reference

### `createHook(definition)`

Creates a typed hook definition.

```typescript
export function createHook<T extends HookInput>(
  definition: HookDefinition<T>
): HookDefinition<T>
```

**Parameters:**
- `event` — Hook event name (`PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `SessionStart`, `SessionEnd`, `Stop`, `SubagentStart`, `Notification`)
- `matcher` — Regex pattern to match tools (e.g., `Write|Edit`, `Bash`)
- `handler` — Async function that returns `block()`, `allow()`, or `feedback()`
- `name` (optional) — Hook identifier
- `description` (optional) — Human-readable description

### `block(reason: string)`

Returns a block decision.

```typescript
return block('Hardcoded password detected')
```

### `allow(additionalContext?: string)`

Returns an allow decision with optional context.

```typescript
return allow('All checks passed')
```

### `feedback(context: string)`

Provides feedback without blocking (PostToolUse hooks only).

```typescript
return feedback('[QUALITY] Tests suggested — run: npm test')
```

### `composeHooks(hooks[])`

Chains multiple hooks to run in sequence.

```typescript
const suite = composeHooks([hook1, hook2, hook3])
```

## Examples

See the `/examples` directory for:
- Custom security hooks
- CI/CD integration hooks
- Cost tracking and observability
- Multi-hook composition patterns

## Contributing

hookcraft is a young project and feedback is invaluable. We welcome:

- Bug reports and feature requests via [GitHub Issues](https://github.com/lorenzorisamaristany/hookcraft/issues)
- Pull requests for new hooks or improvements
- Documentation improvements
- Real-world examples of hooks in production

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT — see [LICENSE](LICENSE)

---

**Made with focus for the Claude Code community.**
