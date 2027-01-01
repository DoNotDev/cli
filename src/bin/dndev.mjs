#!/usr/bin/env node
/**
 * @fileoverview DoNotDev CLI - Consumer Entry Point
 * @description Public CLI for DoNotDev framework consumers.
 * Reads COMMAND_REGISTRY (single source of truth) and wires Commander. That's it.
 *
 * ARCHITECTURE:
 * - Registry defines commands, options, aliases, action patterns
 * - This file loops the registry and registers Commander commands
 * - ACTION_OVERRIDES handle commands with non-trivial arg mapping
 * - Everything else is standard: lazy import → main(options)
 *
 * @version 0.1.0
 * @since 0.0.1
 * @author AMBROISE PARK Consulting
 */


/* global __CLI_VERSION__ */
const CLI_VERSION = typeof __CLI_VERSION__ !== 'undefined' ? __CLI_VERSION__ : '0.0.0';

const args = process.argv.slice(2);

if (args.length === 1 && (args[0] === '--version' || args[0] === '-v')) {
  console.log(CLI_VERSION);
  process.exit(0);
}

if (args.length === 0 || (args.length === 1 && (args[0] === '--help' || args[0] === '-h'))) {
  const { generateHelpText } = await import('@donotdev/tooling/src/cli/command-registry.ts');
  console.log(`DoNotDev CLI v${CLI_VERSION}\n`);
  console.log(generateHelpText('dndev'));
  process.exit(0);
}


import { Command } from 'commander';
import { getPublicCommands } from '@donotdev/tooling/src/cli/command-registry.ts';
import {
  baseName,
  registerCommand,
} from '@donotdev/tooling/src/cli/entry-helpers.ts';
import { preprocessArgs } from '@donotdev/tooling/src/utils/cli-args.ts';


const program = new Command();

program
  .name('dndev')
  .description('DoNotDev Framework CLI')
  .version(CLI_VERSION, '-v, --version', 'display version number')
  .usage('<command>[:<app>] [options]')
  .helpCommand('help [command]', 'display help for command');


/**
 * Run a command: the number its main() returns is the exit code, and an error is printed
 * once (a failed step has already printed its own).
 */
async function run(command) {
  try {
    const exitCode = await command();
    if (typeof exitCode === 'number') process.exitCode = exitCode;
  } catch (error) {
    if (!error[Symbol.for('dndev.displayed')]) {
      console.error(`Command failed: ${error.message}`);
    }
    process.exitCode = error.context?.exitCode || 1;
  }
}

/** Default 'standard' action: lazy import → main(options, ...positionals) */
function makeStandardAction(commandPath) {
  return async (options, ...positionalArgs) => {
    const { main } = await import(commandPath);
    return main(options, ...positionalArgs);
  };
}

/** Default 'app' action: main() reads the app from process.argv, the flags from its options */
function makeAppAction(commandPath) {
  return async (options, app) => {
    const savedArgv = process.argv;
    process.argv = app
      ? [savedArgv[0], savedArgv[1], app]
      : [savedArgv[0], savedArgv[1]];
    try {
      const { main } = await import(commandPath);
      return await main(options);
    } finally {
      process.argv = savedArgv;
    }
  };
}

const ACTION_OVERRIDES = {
  'type-check': async (options, packageArg) => {
    const { main } = await import('./commands/type-check.js');
    return main({ ...options, package: packageArg ?? options.package });
  },

  'cacheout': async (options, app) => {
    const { main } = await import('./commands/cacheout.js');
    return main({ ...options, app: app ?? options.app });
  },

  'uat': async (options, app) => {
    const { main } = await import('./commands/uat.js');
    return main({ ...options, app });
  },

  'preview': async (options, apps) => {
    const { main } = await import('./commands/preview.js');
    return main(apps, options);
  },

  'deploy': async (options, app) => {
    const { main } = await import('./commands/deploy.js');
    return main({ ...options, app });
  },

  'sync-secrets': async (options) => {
    const { main } = await import('./commands/sync-secrets.js');
    return main({
      ...options,
      projectId: options.project,
      vercelProjectId: options.vercelProject,
    });
  },

  'make-admin': async (options, userId) => {
    const args = [];
    if (userId) args.push(userId);
    if (options.project) args.push(`--project=${options.project}`);
    if (options.projectId) args.push(`--project-id=${options.projectId}`);
    if (options.super) args.push('--super');
    if (options.dryRun) args.push('--dry-run');
    if (options.verbose) args.push('--verbose');
    if (options.debug) args.push('--debug');
    const { main } = await import('./commands/make-admin.js');
    return main(args);
  },
};


for (const def of getPublicCommands()) {
  const cmdName = baseName(def.name);
  const wrapperFile = def.wrapperFile ?? cmdName;
  const commandPath = `./commands/${wrapperFile}.js`;

  const override = ACTION_OVERRIDES[def.name] ?? ACTION_OVERRIDES[cmdName];

  let action;
  if (override) {
    action = override;
  } else if (def.actionPattern === 'app') {
    action = makeAppAction(commandPath);
  } else {
    action = makeStandardAction(commandPath);
  }

  registerCommand(program, def, (...actionArgs) => run(() => action(...actionArgs)));
}


program.on('command:*', () => {
  console.error(`Unknown command: ${program.args.join(' ')}`);
  console.error('Run "dndev --help" for available commands.');
  process.exit(1);
});

program.parse([process.argv[0], process.argv[1], ...preprocessArgs(args)]);
