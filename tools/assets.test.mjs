import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('the optional OpenAssets launcher explains setup and forwards arguments from the caller directory', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'opengames-assets-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const cli = fileURLToPath(new URL('./assets.mjs', import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], {
    cwd: dir, encoding: 'utf8', windowsHide: true,
    env: { ...process.env, OPENASSETS_DIR: path.join(dir, 'companion') },
  });
  const missing = run('packs', '--json');
  assert.equal(missing.status, 1);
  assert.match(JSON.parse(missing.stderr).error, /OpenAssets\.git/);
  assert.equal(run('--help').status, 0);

  // OpenGames tests run independently of the optional sibling repository.
  const tools = path.join(dir, 'companion', 'tools');
  await mkdir(tools, { recursive: true });
  await writeFile(path.join(dir, 'companion', 'catalog.json'), '{}');
  await writeFile(path.join(tools, 'assets.mjs'),
    'export function main(args) { console.log(JSON.stringify({args, cwd:process.cwd()})); }');
  const args = ['fetch', 'pack/item', '--out', 'game assets', '--json'];
  const result = run(...args);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), { args, cwd: dir });
});
