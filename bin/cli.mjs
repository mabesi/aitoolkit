#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { copyFile, mkdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SUPPORTED_TARGETS,
  doctorProject,
  initProject,
  uninstallProject,
  updateProject,
} from '../lib/installer.mjs';
import {
  applyPermissions,
  auditPermissions,
  auditProjectPermissions,
  readProjectConfig,
  recommendedRules,
} from '../lib/permissions.mjs';
import { hookStatus, installHook, removeHook } from '../lib/hook.mjs';
import { runVerify } from '../templates/scripts/verify.mjs';
import {
  auditDecisions,
  createDecision,
  listDecisions,
  renderAudit,
} from '../templates/scripts/decisions.mjs';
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
const POLICY_PLUGIN_TARGET = '.opencode/plugins/kitskill-policy.js';

function readVersion() {
  try {
    return JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8')).version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
}

function usage() {
  return [
    'Usage: kitskill <command> [options]',
    '',
    'Commands:',
    '  init       Install kitskill into the current project',
    '  update     Update unmodified installed files',
    '  doctor     Audit the installation and skill discovery layout',
    '  uninstall  Remove installed files and instruction blocks',
    '  verify     Run .kitskill/verify.json and write evidence',
    '  decision   List, create, or audit decision records (list|new|audit)',
    '  hook       Install or remove the pre-commit gate (install|remove|status)',
    '  profile    Show or edit the learner profile (show|set|explain|language)',
    '  scan       Detect the project stack, commands, and paths',
    '  policy     Show, merge, audit, or remove OpenCode rules (show|apply|audit|remove)',
    '  ui-audit   Render a local HTML file and check overflow, names, labels, alt',
    '  browser-qa Audit a served URL with console errors and optional screenshots',
    '  graph      Query the optional local Graphify index (status|query|explain)',
    '',
    'Options:',
    `  --target <${SUPPORTED_TARGETS.join('|')}|all>  Target runtime (repeatable; default: opencode)`,
    '  --dry-run                       Print the plan without writing',
    '  --force                         Remove or overwrite modified files',
    '  --purge-state                   Remove state and memory on uninstall',
    '  --apply-permissions             Write the OpenCode least-privilege profile (opt-in)',
    '  --json                          Machine-readable output',
    '  --level <0|1|2|3>               Verification level for verify',
    '  --version                       Print the version',
    '  --help                          Print this help',
  ].join('\n');
}

function parseArgs(argv) {
  const options = { targets: [], dryRun: false, force: false, purgeState: false, json: false, applyPermissions: false, hook: null, args: [], level: undefined };
  let command = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (command === 'ui-audit' || command === 'browser-qa' || command === 'graph' || command === 'decision') {
      options.args.push(arg);
      continue;
    }
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--version') options.version = true;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--force') options.force = true;
    else if (arg === '--purge-state') options.purgeState = true;
    else if (arg === '--apply-permissions') options.applyPermissions = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--level') {
      const raw = argv[++i];
      if (raw === 'auto') {
        options.level = 'auto';
      } else {
        const value = Number.parseInt(raw, 10);
        if (!Number.isInteger(value) || value < 0 || value > 3) {
          throw new Error('--level must be auto, 0, 1, 2, or 3');
        }
        options.level = value;
      }
    }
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
    } else if (command === 'profile' || command === 'policy' || command === 'ui-audit' || command === 'browser-qa' || command === 'decision') {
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
        process.stdout.write('kitskill is already installed. Use `kitskill update` or `kitskill doctor`.\n');
      } else {
        process.stdout.write(
          `${options.dryRun ? 'Plan' : 'Installed'} (${result.plan?.targets.join(', ') ?? result.manifest.targets.join(', ')})\n`,
        );
        printPlan(result);
        if (!options.dryRun) {
          process.stdout.write(`Manifest: .kitskill/manifest.json\n`);
          process.stdout.write('Next: kitskill scan; kitskill profile\n');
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

    if (command === 'decision') {
      const [sub = 'list', ...rest] = options.args;
      if (sub === 'list') {
        const decisions = await listDecisions(root);
        for (const decision of decisions) {
          process.stdout.write(`${decision.id}  ${decision.title}  ${decision.file}\n`);
        }
        if (decisions.length === 0) process.stdout.write('No decision records yet.\n');
        return 0;
      }
      if (sub === 'audit') {
        const result = await auditDecisions(root);
        process.stdout.write(renderAudit(result));
        return result.problems.length > 0 ? 1 : 0;
      }
      if (sub === 'new') {
        let supersedes;
        let appliesTo;
        const words = [];
        for (let i = 0; i < rest.length; i += 1) {
          if (rest[i] === '--supersedes') {
            supersedes = rest[++i];
          } else if (rest[i] === '--applies-to') {
            appliesTo = rest[++i];
          } else {
            words.push(rest[i]);
          }
        }
        try {
          const created = await createDecision(root, {
            title: words.join(' ').trim(),
            supersedes,
            appliesTo,
          });
          process.stdout.write(
            `Created ${created.id} at ${created.file}` +
              (created.supersedes ? ` (supersedes ${created.supersedes})` : '') +
              '\n',
          );
          if (!created.appliesTo || created.appliesTo.length === 0) {
            process.stdout.write(
              'Note: no --applies-to; the decision gate will not check this record. ' +
                'Add `--applies-to "src/**"` if it constrains code.\n',
            );
          }
        } catch (error) {
          process.stderr.write(`kitskill decision new: ${error.message}\n`);
          return 2;
        }
        return 0;
      }
      process.stderr.write(
        'Usage: kitskill decision <list|new|audit> [--supersedes ADR-NNN] [--applies-to "glob,glob"]\n',
      );
      return 2;
    }

    if (command === 'verify') {
      let evidence;
      try {
        evidence = await runVerify(root, { level: options.level });
      } catch (error) {
        process.stderr.write(`kitskill verify: ${error.message}\n`);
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
            `${evidence.summary.passed}/${evidence.summary.total}` +
            (evidence.summary.skipped > 0 ? ` (${evidence.summary.skipped} skipped)` : '') +
            ` at level ${evidence.level}\n`,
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

    if (command === 'graph') {
      const script = path.join(root, '.kitskill/scripts/graph-client.mjs');
      if (!existsSync(script)) throw new Error('graph client is not installed; run kitskill init');
      const run = spawnSync(process.execPath, [script, ...options.args], {
        cwd: root,
        stdio: 'inherit',
      });
      return run.status ?? 1;
    }

    if (command === 'ui-audit' || command === 'browser-qa') {
      const script = path.join(root, '.kitskill/scripts/ui-audit.mjs');
      if (!existsSync(script)) throw new Error('ui-audit script is not installed; run kitskill init');
      const args = [...options.args];
      if (command === 'browser-qa' && !args.includes('--console')) args.push('--console');
      if (command === 'browser-qa' && !args.includes('--contrast')) args.push('--contrast');
      if (command === 'browser-qa' && !args.includes('--keyboard')) args.push('--keyboard');
      const run = spawnSync(process.execPath, [script, ...args], {
        cwd: root,
        stdio: 'inherit',
      });
      return run.status ?? 1;
    }

    if (command === 'policy') {
      const action = options.args[0] ?? 'show';
      if (action === 'show') {
        process.stdout.write(`${JSON.stringify(recommendedRules(), null, 2)}\n`);
        return 0;
      }
      if (action === 'install') {
        const target = path.join(root, POLICY_PLUGIN_TARGET);
        await mkdir(path.dirname(target), { recursive: true });
        await copyFile(path.join(templatesDir, 'opencode/policy-plugin.js'), target);
        const result = await applyPermissions(root, { merge: true });
        process.stdout.write(`Plugin: ${POLICY_PLUGIN_TARGET}\n`);
        if (result.status === 'conflict') {
          process.stdout.write(`Permissions: skipped (${result.file} is JSONC or invalid)\n`);
        } else {
          process.stdout.write(`Permissions: merged ${result.file}\n`);
        }
        return 0;
      }
      if (action === 'remove') {
        const target = path.join(root, POLICY_PLUGIN_TARGET);
        if (existsSync(target)) {
          await unlink(target);
          process.stdout.write(`Plugin removed: ${POLICY_PLUGIN_TARGET}\n`);
        } else {
          process.stdout.write(`No plugin at ${POLICY_PLUGIN_TARGET}\n`);
        }
        return 0;
      }
      if (action === 'apply') {
        const result = await applyPermissions(root, { dryRun: options.dryRun, merge: true });
        if (result.status === 'conflict') {
          process.stderr.write(`policy: ${result.file} is JSONC or invalid; merge manually\n`);
          return 2;
        }
        process.stdout.write(
          `${options.dryRun ? 'Would merge' : 'Merged'} ${result.file}: ` +
            `${result.config.permissions.length} rules\n`,
        );
        if (result.backup) process.stdout.write(`Backup: ${result.backup}\n`);
        return 0;
      }
      if (action === 'audit') {
        const existing = await readProjectConfig(root);
        if (!existing) {
          process.stdout.write('policy: no project permission profile\n');
          return 1;
        }
        let config;
        try {
          config = JSON.parse(existing.text);
        } catch (error) {
          process.stderr.write(`policy: ${existing.file}: ${error.message}\n`);
          return 2;
        }
        const audit = auditPermissions(config);
        if (!existsSync(path.join(root, POLICY_PLUGIN_TARGET))) {
          audit.warnings.push('no policy plugin; global allow rules can override project denies');
        }
        for (const warning of audit.warnings) process.stdout.write(`! ${warning}\n`);
        for (const error of audit.errors) process.stdout.write(`✖ ${error}\n`);
        process.stdout.write(
          `policy: ${audit.errors.length} errors, ${audit.warnings.length} warnings\n`,
        );
        return audit.errors.length > 0 ? 3 : 0;
      }
      throw new Error(`unknown policy command: ${action}`);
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
        if (result.verifyCreated) process.stdout.write('  verify: wrote .kitskill/verify.json\n');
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
          throw new Error(`usage: kitskill profile set <${DOMAINS.join('|')}> <${LEVELS.join('|')}>`);
        }
        const next = await setExperience(root, domain, level);
        process.stdout.write(`profile: ${domain} = ${level}\n`);
        return 0;
      }
      if (action === 'explain') {
        const level = options.args[1];
        if (!level) {
          throw new Error(`usage: kitskill profile explain <${EXPLAIN_LEVELS.join('|')}>`);
        }
        await setExplain(root, level);
        process.stdout.write(`profile: explain = ${level}\n`);
        return 0;
      }
      if (action === 'language') {
        const language = options.args[1];
        if (!language) throw new Error('usage: kitskill profile language <code>');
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
        process.stdout.write(`kitskill doctor\n`);
        process.stdout.write(`  errors: ${result.errors.length}\n`);
        for (const item of result.errors) process.stdout.write(`  ✖ ${item}\n`);
        process.stdout.write(`  warnings: ${result.warnings.length}\n`);
        for (const item of result.warnings) process.stdout.write(`  ! ${item}\n`);
      }
      return result.errors.length > 0 ? 3 : 0;
    }
  } catch (error) {
    process.stderr.write(`kitskill: ${error.message}\n`);
    return error.message.startsWith('unsupported target') || error.message.startsWith('--')
      ? 2
      : 1;
  }

  process.stderr.write(`unknown command: ${command}\n\n${usage()}\n`);
  return 2;
}

function isEntryPoint() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`${error.stack ?? error.message}\n`);
      process.exit(1);
    },
  );
}
