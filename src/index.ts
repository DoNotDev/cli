/**
 * @donotdev/cli - DoNotDev Framework CLI
 *
 * Thin wrapper around @donotdev/tooling for public distribution.
 * Tooling is the source of truth for all CLI code.
 */

export {
  createApp,
  createProject,
  format,
  dev,
  build,
  preview,
  emu,
  cacheout,
  syncSecrets,
  deploy,
  uat,
} from '@donotdev/tooling';
