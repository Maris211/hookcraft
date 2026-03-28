// Mock context builders
export {
  mockPreToolUse,
  mockPostToolUse,
  mockUserPromptSubmit,
  mockSession,
  mockStop,
  mockContext,
} from './mock-context.js'

// Simulation
export { simulateHook, simulateHookBatch } from './simulate.js'
export type { SimulationResult } from './simulate.js'

// Matchers / Assertions
export {
  expectHookToBlock,
  expectHookToAllow,
  expectHookToNotThrow,
  expectHookToProvideFeedback,
} from './matchers.js'
