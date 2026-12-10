#!/usr/bin/env node
// Workspace-wide automated test runner:
// 1. Runs all engine (engine/**/*.test.ts) and toolchain (tools/**/*.test.mjs) unit suites via Node 22 native test runner.
// 2. Compiles (@engine aliases) and runs every game's games/*/tests/**/*.test.* suite.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { GAMES_DIR, ROOT, listGames } from './lib/cli.mjs';
import { runGameUnitTests } from './lib/check-stages.mjs';

function walkTests(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkTests(full, acc);
    else if (e.isFile() && /\.test\.(?:ts|mts|mjs|js)$/.test(e.name)) acc.push(full);
  }
  return acc;
}

const coreTests = [
  ...walkTests(path.join(ROOT, 'engine')),
  ...walkTests(path.join(ROOT, 'tools')),
];

console.log(`[test-all] Running ${coreTests.length} engine & toolchain test suites...`);
try {
  execFileSync(process.execPath, ['--test', ...coreTests], {
    cwd: ROOT,
    stdio: 'inherit',
    windowsHide: true,
  });

  const slugs = listGames();
  for (const slug of slugs) {
    const res = await runGameUnitTests(path.join(GAMES_DIR, slug), slug);
    if (!res.skipped) {
      console.log(`[test-all] [PASS] games/${slug}/tests (${res.files} file(s))`);
    }
  }
  console.log(`[test-all] All workspace tests passed (${coreTests.length} core + ${slugs.length} game suites).`);
} finally {
  const ogDir = path.join(ROOT, '.opengames');
  try { fs.rmdirSync(path.join(ogDir, 'tmp')); fs.rmdirSync(ogDir); } catch { /* non-empty or absent */ }
}
