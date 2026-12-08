// packages/cli/src/bin/commands/test.ts
/**
 * @fileoverview Test Command
 * @description Unit tests of one app (or package), optionally only some test files.
 * Never the Playwright e2e specs: those run with `dndev test:uat`.
 *
 * Usage:
 *   dndev test --app <app>                        — the app's tests
 *   dndev test --app <app> src/utils/x.test.ts    — only these files (relative to the app)
 *
 * Flags: packages/tooling/src/cli/command-registry.ts (test entry).
 *
 * @version 0.1.0
 * @since 0.3.16
 * @author AMBROISE PARK Consulting
 */

export { test as main } from '@donotdev/tooling';
