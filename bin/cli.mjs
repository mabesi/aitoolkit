#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SUPPORTED_TARGETS,
  doctorProject,
  initProject,
  uninstallProject,
  updateProject,
} from '../lib/installer.mjs';
import { applyPermissions, auditProjectPermissions } from '../lib/permissions.mjs';
import { hookStatus, installHook, removeHook } from '../lib/hook.mjs';
import { runVerify } from '../templates/scripts/verify.mjs';
import { scanProject, writeProjectProfile } from '../lib/project-scan.mjs';
import {
  DOMAINS,
  EXPLAIN_LEVELS,
  LEVELS,
  loadProfile,
  renderProfile,
  setExplain,
  setExperience,
  setLanguage,
} from '../lib/profile.mjs';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const templatesDir = path.join(packageRoot, 'templates');

function readVersion() {
  try {
    return JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8')).version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
}

function usage() {
  return [
    'Usage: agent-kit <command> [options]',
    '',
    'Commands:',
    '  init       Install agent-kit into the current project',
    '  update     Update unmodified installed files',
    '  doctor     Audit the installation and skill discovery layout',
    '  uninstall  Remove installed files and instruction blocks',
    '  verify     Run .agent-kit/verify.json and write evidence',
    '  hook       Install or remove the pre-commit gate (install|remove|status)',
    '  profile    Show or edit the learner profile (show|set|explain|language)',
    '  scan       Detect the project stack, commands, and paths',
    '',
    'Options:',
    `  --target <${SUPPORTED_TARGETS.join('|')}|all>  Target runtime (repeatable; default: opencode)`,
    '  --dry-run                       Print the plan without writing',
    '  --force                         Remove or overwrite modified files',
    '  --purge-state                   Remove state and memory on uninstall',
    '  --apply-permissions             Write the OpenCode least-privilege profile (opt-in)',
    '  --json                          Machine-readable doctor output',
    '  --version                       Print the version',
    '  --help                          Print this help',
  ].join('\n');
}

function parseArgs(argv) {
  const options = { targets: [], dryRun: false, force: false, purgeState: false, json: false, applyPermissions: false, hook: null, args: [] };
  let command = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--version') options.version = true;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--force') options.force = true;
    else if (arg === '--purge-state') options.purgeState = true;
    else if (arg === '--apply-permissions') options.applyPermissions = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--target') {
      const value = argv[++i];
      if (!value) throw new Error('--target requires a value');
      options.targets.push(...value.split(',').map((item) => item.trim()).filter(Boolean));
    } else if (arg.startsWith('-')) {
      throw new Error(`unknown option: ${arg}`);
    } else if (!command) {
      command = arg;
    } else if (command === 'hook' && !options.hook) {
      options.hook = arg;
    } else if (command === 'profile') {
      options.args.push(arg);
    } else {
      throw new Error(`unexpected argument: ${arg}`);
    }
  }
  return { command, options };
}

function printPlan(result) {
  for (const item of result.installed ?? []) {
    process.stdout.write(`  + ${item.path}${item.kind === 'symlink' ? ` -> ${item.target}` : ''}\n`);
  }
  for (const item of result.skipped ?? []) {
    process.stdout.write(`  = ${item.path} (${item.reason})\n`);
  }
}

async function main(argv) {
  let parsed;
  try {
    parsed = parseArgs(argv);
  } catch (error) {
    process.stderr.write(`${error.message}\n\n${usage()}\n`);
    return 2;
  }
  const { command, options } = parsed;
  const version = readVersion();

  if (options.help) {
    process.stdout.write(`${usage()}\n`);
    return 0;
  }
  if (options.version) {
    process.stdout.write(`${version}\n`);
    return 0;
  }
  if (!command) {
    process.stderr.write(`${usage()}\n`);
    return 2;
  }

  const root = process.cwd();
  const targets = options.targets.length > 0 ? options.targets : ['opencode'];

  try {
    if (command === 'init') {
      if (options.applyPermissions && !targets.includes('all') && !targets.includes('opencode')) {
        throw new Error('--apply-permissions requires the opencode target');
      }
      const result = await initProject(root, {
        templatesDir,
        targets,
        version,
        dryRun: options.dryRun,
      });
      if (result.status === 'already-installed') {
        process.stdout.write('agent-kit is already installed. Use `agent-kit update` or `agent-kit doctor`.\n');
      } else {
        process.stdout.write(
          `${options.dryRun ? 'Plan' : 'Installed'} (${result.plan?.targets.join(', ') ?? result.manifest.targets.join(', ')})\n`,
        );
        printPlan(result);
        if (!options.dryRun) {
          process.stdout.write(`Manifest: .agent-kit/manifest.json\n`);
          process.stdout.write('Next: agent-kit scan; agent-kit profile\n');
        }
      }
      if (options.applyPermissions) {
        const permissions = await applyPermissions(root, { dryRun: options.dryRun });
        if (permissions.status === 'conflict') {
          process.stdout.write(
            `Permissions: skipped (${permissions.file} exists; merge the profile manually)\n`,
          );
        } else {
          process.stdout.write(
            `Permissions: ${permissions.status === 'dry-run' ? 'would write' : 'wrote'} ${permissions.file}\n`,
          );
        }
      }
      return 0;
    }

    if (command === 'update') {
      const result = await updateProject(root, { templatesDir, version, dryRun: options.dryRun });
      process.stdout.write(`${options.dryRun ? 'Would update' : 'Updated'}: ${result.updated.length} file(s)\n`);
      for (const item of result.updated) process.stdout.write(`  ~ ${item}\n`);
      for (const item of result.preserved) process.stdout.write(`  = ${item.path} (${item.reason})\n`);
      return 0;
    }

    if (command === 'uninstall') {
      const result = await uninstallProject(root, {
        dryRun: options.dryRun,
        force: options.force,
        purgeState: options.purgeState,
      });
      process.stdout.write(`${options.dryRun ? 'Would remove' : 'Removed'}: ${result.removed.length} item(s)\n`);
      for (const item of result.removed) process.stdout.write(`  - ${item}\n`);
      for (const item of result.preserved) process.stdout.write(`  = ${item.path} (${item.reason})\n`);
      for (const item of result.blocks) process.stdout.write(`  - block in ${item}\n`);
      return 0;
    }

    if (command === 'verify') {
      let evidence;
      try {
        evidence = await runVerify(root);
      } catch (error) {
        process.stderr.write(`agent-kit verify: ${error.message}\n`);
        return 2;
      }
      if (options.json) {
        process.stdout.write(`${JSON.stringify(evidence, null, 2)}\n`);
      } else {
        for (const check of evidence.checks) {
          process.stdout.write(
            `${check.ok ? 'PASS' : 'FAIL'} ${check.name} (${check.durationMs} ms)\n`,
          );
        }
        process.stdout.write(
          `${evidence.ok ? 'PASS' : 'FAIL'} verification: ` +
            `${evidence.summary.passed}/${evidence.summary.total}\n`,
        );
      }
      return evidence.ok ? 0 : 1;
    }

    if (command === 'hook') {
      const sub = options.hook ?? 'status';
      if (sub === 'install') {
        const result = await installHook(root, { force: options.force });
        process.stdout.write(`Hook installed: ${result.path}\n`);
        if (result.backup) process.stdout.write(`Backup: ${result.backup}\n`);
        return 0;
      }
      if (sub === 'remove') {
        const result = await removeHook(root);
        process.stdout.write(
          result.removed ? `Hook removed: ${result.path}\n` : `No hook at ${result.path}\n`,
        );
        return 0;
      }
      if (sub === 'status') {
        const result = await hookStatus(root);
        process.stdout.write(
          `${result.installed ? 'installed' : 'not installed'}: ${result.path}\n`,
        );
        return result.installed ? 0 : 1;
      }
      throw new Error(`unknown hook command: ${sub}`);
    }

    if (command === 'scan') {
      const project = await scanProject(root);
      const result = await writeProjectProfile(root, project);
      if (options.json) {
        process.stdout.write(`${JSON.stringify(project, null, 2)}\n`);
      } else {
        process.stdout.write(`Project profile: ${project.packageManager}, ${project.language}`);
        process.stdout.write(project.framework ? `, ${project.framework}\n` : '\n');
        for (const [name, command] of Object.entries(project.commands)) {
          process.stdout.write(`  ${name}: ${command}\n`);
        }
        if (result.docSkipped) process.stdout.write(`  ${result.reason}\n`);
      }
      return 0;
    }

    if (command === 'profile') {
      const action = options.args[0] ?? 'show';
      const profile = await loadProfile(root);
      if (action === 'show') {
        process.stdout.write(
          options.json ? `${JSON.stringify(profile, null, 2)}\n` : renderProfile(profile),
        );
        return 0;
      }
      if (action === 'set') {
        const domain = options.args[1];
        const level = options.args[2];
        if (!domain || !level) {
          throw new Error(`usage: agent-kit profile set <${DOMAINS.join('|')}> <${LEVELS.join('|')}>`);
        }
        const next = await setExperience(root, domain, level);
        process.stdout.write(`profile: ${domain} = ${level}\n`);
        return 0;
      }
      if (action === 'explain') {
        const level = options.args[1];
        if (!level) {
          throw new Error(`usage: agent-kit profile explain <${EXPLAIN_LEVELS.join('|')}>`);
        }
        await setExplain(root, level);
        process.stdout.write(`profile: explain = ${level}\n`);
        return 0;
      }
      if (action === 'language') {
        const language = options.args[1];
        if (!language) throw new Error('usage: agent-kit profile language <code>');
        await setLanguage(root, language);
        process.stdout.write(`profile: language = ${language}\n`);
        return 0;
      }
      throw new Error(`unknown profile command: ${action}`);
    }

    if (command === 'doctor') {
      const result = await doctorProject(root);
      const permissions = await auditProjectPermissions(root);
      result.errors.push(...permissions.errors);
      result.warnings.push(...permissions.warnings);
      if (options.json) {
        process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
      } else {
        process.stdout.write(`agent-kit doctor\n`);
        process.stdout.write(`  errors: ${result.errors.length}\n`);
        for (const item of result.errors) process.stdout.write(`  ✖ ${item}\n`);
        process.stdout.write(`  warnings: ${result.warnings.length}\n`);
        for (const item of result.warnings) process.stdout.write(`  ! ${item}\n`);
      }
      return result.errors.length > 0 ? 3 : 0;
    }
  } catch (error) {
    process.stderr.write(`agent-kit: ${error.message}\n`);
    return error.message.startsWith('unsupported target') || error.message.startsWith('--')
      ? 2
      : 1;
  }

  process.stderr.write(`unknown command: ${command}\n\n${usage()}\n`);
  return 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`${error.stack ?? error.message}\n`);
      process.exit(1);
    },
  );
}
