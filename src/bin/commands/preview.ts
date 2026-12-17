// packages/cli/src/bin/commands/preview.ts
/**
 * @fileoverview Preview Command
 * @description The apps' production builds on the project's UAT stack (kept with its
 * data, never the live database), to try them by hand until Ctrl-C.
 *
 * Usage:
 *   dndev preview                 — at a terminal: asks the apps and whether to keep the stack
 *   dndev preview shop admin      — these apps
 *   dndev preview shop --replace  — the stack started again (its data removed)
 *
 * Flags: packages/tooling/src/cli/command-registry.ts (preview entry).
 *
 * @version 0.2.0
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */

export { preview as main } from '@donotdev/tooling';
