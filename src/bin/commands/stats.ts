// packages/cli/src/bin/commands/stats.ts
/**
 * @fileoverview Stats Command
 * @description Lighthouse audit of the live site of an app, mobile and desktop: the
 * failing audits to fix (with pages and elements), scores as a summary. Reports go to
 * docs/lighthouse/<date>/<app>/. Needs Chrome installed.
 *
 * Usage:
 *   dndev stats <app>                  — every public page
 *   dndev stats <app> --url <url>      — audit another URL (UAT)
 *   dndev stats <app> --pages /,/about — only these paths
 *   dndev stats <app> --json           — print the issues as JSON
 *
 * Flags: packages/tooling/src/cli/command-registry.ts (stats entry).
 *
 * @version 0.1.0
 * @since 0.6.0
 * @author AMBROISE PARK Consulting
 */

export { stats as main } from '@donotdev/tooling';
