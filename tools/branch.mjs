/**
 * Harness-agnostic Git worktree manager for Stage 2 parallel subagent content waves.
 * Supports:
 *   node tools/branch.mjs start <slug> <worker> [--json]   (also: create <name> | create <slug> <worker>)
 *   node tools/branch.mjs list [<slug>] [--json]
 *   node tools/branch.mjs merge <slug> [<worker>] [--json]
 *   node tools/branch.mjs discard <slug> [<worker>] [--json] (also: clean)
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  ROOT,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';

export const WORKTREES_ROOT = path.join(ROOT, '.opengames', 'worktrees');
const SAFE_TOKEN_RE = /^[a-z0-9][a-z0-9._/-]*$/i;

function runGit(gitArgs, cwd = ROOT) {
  return execFileSync('git', gitArgs, {
    cwd,
    encoding: 'utf8',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

export function resolveBranchTarget(arg1, arg2) {
  const a = String(arg1 ?? '').trim();
  const b = arg2 !== undefined ? String(arg2).trim() : '';
  if (!a || !SAFE_TOKEN_RE.test(a) || (b && !SAFE_TOKEN_RE.test(b))) {
    const err = new Error('Invalid branch/worktree identifier. Use alphanumeric kebab-case tokens.');
    err.code = 'INVALID_BRANCH_TOKEN';
    throw err;
  }
  if (b) {
    const label = `${a}-${b}`;
    return {
      slug: a,
      worker: b,
      label,
      branch: `og/${a}/${b}`,
      worktreePath: path.join(WORKTREES_ROOT, label),
    };
  }
  const clean = a.replace(/^og\//, '');
  const label = clean.replace(/\//g, '-');
  const branch = a.startsWith('og/') ? a : `og/${clean}`;
  return {
    slug: clean,
    worker: null,
    label,
    branch,
    worktreePath: path.join(WORKTREES_ROOT, label),
  };
}

export function listWorktrees(filterSlug) {
  const raw = runGit(['worktree', 'list', '--porcelain']);
  const blocks = raw.split(/\r?\n\r?\n/).map((s) => s.trim()).filter(Boolean);
  const normRoot = path.resolve(WORKTREES_ROOT).toLowerCase();
  const items = [];

  for (const block of blocks) {
    const info = { path: '', head: '', branch: '' };
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith('worktree ')) info.path = line.slice(9).trim();
      else if (line.startsWith('HEAD ')) info.head = line.slice(5).trim();
      else if (line.startsWith('branch ')) info.branch = line.slice(7).trim().replace(/^refs\/heads\//, '');
    }
    const resolvedPath = path.resolve(info.path);
    const isOg = resolvedPath.toLowerCase().startsWith(normRoot) || info.branch.startsWith('og/');
    if (!isOg) continue;
    if (filterSlug && !info.branch.includes(filterSlug) && !path.basename(resolvedPath).includes(filterSlug)) continue;

    let clean = true;
    if (fs.existsSync(resolvedPath)) {
      try {
        clean = runGit(['status', '--porcelain'], resolvedPath).length === 0;
      } catch {
        clean = false;
      }
    }
    items.push({
      branch: info.branch,
      head: info.head.slice(0, 12),
      path: path.relative(ROOT, resolvedPath).replace(/\\/g, '/'),
      absPath: resolvedPath,
      clean,
    });
  }
  return items;
}

function startWorktree(arg1, arg2) {
  const target = resolveBranchTarget(arg1, arg2);
  if (fs.existsSync(target.worktreePath)) {
    const err = new Error(`Worktree already exists at ${path.relative(ROOT, target.worktreePath)}`);
    err.code = 'WORKTREE_EXISTS';
    err.suggestedFix = `Use 'node tools/branch.mjs list' or 'discard' before recreating.`;
    throw err;
  }
  fs.mkdirSync(WORKTREES_ROOT, { recursive: true });
  runGit(['worktree', 'add', '-b', target.branch, target.worktreePath, 'HEAD']);
  return {
    action: 'start',
    branch: target.branch,
    path: path.relative(ROOT, target.worktreePath).replace(/\\/g, '/'),
  };
}

function mergeWorktree(arg1, arg2) {
  const target = resolveBranchTarget(arg1, arg2);
  if (fs.existsSync(target.worktreePath)) {
    const status = runGit(['status', '--porcelain'], target.worktreePath);
    if (status.length > 0) {
      const err = new Error(`Worktree "${target.branch}" has uncommitted changes.`);
      err.code = 'WORKTREE_DIRTY';
      err.suggestedFix = `Commit or discard changes inside ${path.relative(ROOT, target.worktreePath)} before merging.`;
      throw err;
    }
  }
  runGit(['merge', '--no-edit', target.branch]);
  if (fs.existsSync(target.worktreePath)) {
    runGit(['worktree', 'remove', target.worktreePath]);
  }
  runGit(['branch', '-d', target.branch]);
  return {
    action: 'merge',
    mergedBranch: target.branch,
    removedWorktree: path.relative(ROOT, target.worktreePath).replace(/\\/g, '/'),
  };
}

function discardWorktree(arg1, arg2) {
  const target = resolveBranchTarget(arg1, arg2);
  if (fs.existsSync(target.worktreePath)) {
    runGit(['worktree', 'remove', '--force', target.worktreePath]);
  }
  try {
    runGit(['branch', '-D', target.branch]);
  } catch { /* branch may already be absent */ }
  return {
    action: 'discard',
    branch: target.branch,
    removedWorktree: path.relative(ROOT, target.worktreePath).replace(/\\/g, '/'),
  };
}

function cleanAllWorktrees() {
  const items = listWorktrees();
  const removed = [];
  for (const item of items) {
    if (fs.existsSync(item.absPath)) {
      runGit(['worktree', 'remove', '--force', item.absPath]);
    }
    if (item.branch) {
      try { runGit(['branch', '-D', item.branch]); } catch { /* ignore */ }
    }
    removed.push(item.branch || item.path);
  }
  runGit(['worktree', 'prune']);
  return { action: 'clean', removedCount: removed.length, removed };
}

function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const action = String(args._[0] ?? '').toLowerCase();

  if (!['start', 'create', 'list', 'merge', 'discard', 'remove', 'clean'].includes(action)) {
    failResult(
      'INVALID_ACTION',
      'Usage: node tools/branch.mjs <start|list|merge|discard> [<slug>] [<worker>] [--json]',
      'Choose one of: start, list, merge, discard.',
      {},
      isJson,
    );
  }

  try {
    if (action === 'list') {
      const worktrees = listWorktrees(args._[1]);
      emitResult({ action: 'list', count: worktrees.length, worktrees }, isJson, (d) =>
        `[branch] ${d.count} active OpenGames worktree(s)${d.count ? `:\n${d.worktrees.map((w) => `  - ${w.branch} @ ${w.path} (${w.clean ? 'clean' : 'dirty'})`).join('\n')}` : '.'}`);
      return;
    }
    if (action === 'clean') {
      const res = cleanAllWorktrees();
      emitResult(res, isJson, (d) => `[branch] Cleaned ${d.removedCount} worktree(s).`);
      return;
    }
    if (!args._[1]) {
      failResult('MISSING_BRANCH_ARGS', `Action "${action}" requires <slug> [<worker>].`, 'Example: node tools/branch.mjs start neon-drift waves --json', {}, isJson);
    }
    const res =
      action === 'start' || action === 'create'
        ? startWorktree(args._[1], args._[2])
        : action === 'merge'
          ? mergeWorktree(args._[1], args._[2])
          : discardWorktree(args._[1], args._[2]);
    emitResult(res, isJson, (d) => `[branch] ${d.action}: ${d.branch || d.mergedBranch} (${d.path || d.removedWorktree})`);
  } catch (err) {
    const stderr = err?.stderr ? String(err.stderr).trim() : '';
    failResult(err?.code || 'GIT_WORKTREE_ERROR', stderr || err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
