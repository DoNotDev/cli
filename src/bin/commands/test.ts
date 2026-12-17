// packages/cli/src/bin/commands/test.ts
/**
 * @fileoverview Test Command
 * @description Tests. At a terminal with nothing named, asks what (unit, e2e, both) and for
 * what. Unit tests of an app (or package), optionally only some test files; with `--e2e`, the
 * apps' Playwright suites on the project's UAT stack (kept with its data).
 *
 * Usage:
 *   dndev test                                    — at a terminal: asks
 *   dndev test --app <app>                        — the app's unit tests
 *   dndev test --app <app> src/utils/x.test.ts    — only these files (relative to the app)
 *   dndev test --e2e <app> [app...]               — the apps' e2e suites
 *
 * Flags: packages/tooling/src/cli/command-registry.ts (test entry).
 *
 * @version 0.1.0
 * @since 0.3.16
 * @author AMBROISE PARK Consulting
 */

export { test as main } from '@donotdev/tooling';
