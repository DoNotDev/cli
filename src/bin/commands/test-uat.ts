// packages/cli/src/bin/commands/test-uat.ts
/**
 * @fileoverview Test UAT Command
 * @description The apps' Playwright e2e suites on one throwaway Supabase stack (own
 * project_id, ports and volumes; torn down afterwards).
 *
 * Usage:
 *   dndev test:uat <app>                 — run the app's e2e suite
 *   dndev test:uat <app> --grep <text>   — only the matching tests
 *
 * Flags: packages/tooling/src/cli/command-registry.ts (test:uat entry).
 *
 * @version 0.1.0
 * @since 0.3.16
 * @author AMBROISE PARK Consulting
 */

export { testUat as main } from '@donotdev/tooling';
