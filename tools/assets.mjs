#!/usr/bin/env node
// Keep the OpenGames command and search API while OpenAssets owns the catalog and CLI.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, isMainModule } from './lib/cli.mjs';

const root = process.env.OPENASSETS_DIR || path.join(ROOT, '..', 'OpenAssets');
const entry = path.resolve(root, 'tools', 'assets.mjs');
const setup = 'Clone OpenAssets from the OpenGames root with "git clone https://github.com/daphne-capital/OpenAssets.git ../OpenAssets" or set OPENASSETS_DIR to its checkout.';
const installed = existsSync(entry) && existsSync(path.join(root, 'catalog.json'));
const assets = installed ? await import(pathToFileURL(entry)) : null;

export function search(...args) {
  if (!assets) throw new Error(setup);
  return assets.search(...args);
}

if (isMainModule(import.meta.url)) {
  const args = process.argv.slice(2);
  try {
    if (assets) await assets.main(args);
    else if (!args.length || ['help', '--help'].includes(args[0])) console.log(setup);
    else throw new Error(setup);
  } catch (error) {
    console.error(args.includes('--json') ? JSON.stringify({ error: error.message }) : error.message);
    process.exitCode = 1;
  }
}
