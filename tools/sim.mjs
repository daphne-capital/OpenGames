/**
 * Pure-Node deterministic headless game simulator & seed sweeper.
 * Bundles `@engine` + `games/<slug>/src/cartridge.ts` in-memory via esbuild (<40ms)
 * so `@engine/*` path aliases resolve identically to browser builds with zero experimental flags.
 *
 * Usage:
 *   node tools/sim.mjs <slug> [--steps 1800] [--seed 42] [--bot] [--fuzz] [--god] [--scene <id>] [--sweep <N>] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';
import {
  ROOT,
  GAMES_DIR,
  resolveGame,
  ensureTmpDir,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';
import { runAgencyProbe } from './lib/agency-probe.mjs';

const ASSET_LOADERS = {
  '.glsl': 'text',
  '.wgsl': 'text',
  '.vert': 'text',
  '.frag': 'text',
  '.svg': 'text',
  '.png': 'dataurl',
  '.jpg': 'dataurl',
  '.jpeg': 'dataurl',
  '.webp': 'dataurl',
  '.gif': 'dataurl',
  '.ogg': 'dataurl',
  '.mp3': 'dataurl',
  '.wav': 'dataurl',
  '.glb': 'dataurl',
  '.woff2': 'dataurl',
  '.woff': 'dataurl',
  '.ttf': 'dataurl',
  '.avif': 'dataurl',
};

function findCartridgeExport(mod) {
  if (mod?.cartridge && typeof mod.cartridge.createWorld === 'function') return mod.cartridge;
  if (mod?.default && typeof mod.default.createWorld === 'function') return mod.default;
  for (const val of Object.values(mod ?? {})) {
    if (val && typeof val === 'object' && typeof val.createWorld === 'function' && typeof val.stepWorld === 'function') {
      return val;
    }
  }
  return null;
}

/**
 * Bundle `@engine` + `games/<slug>/src/cartridge.ts` via esbuild and dynamically import them.
 * @param {string} slug
 * @param {string} [gamesDir]
 */
export async function loadBundledCartridge(slug, gamesDir = GAMES_DIR) {
  const canonical = resolveGame(slug, gamesDir);
  const cartridgePath = path.join(gamesDir, canonical, 'src', 'cartridge.ts');
  if (!fs.existsSync(cartridgePath)) {
    const err = new Error(`Missing cartridge entrypoint: games/${canonical}/src/cartridge.ts`);
    err.code = 'MISSING_CARTRIDGE';
    err.suggestedFix = `Export your GameCartridge from games/${canonical}/src/cartridge.ts.`;
    throw err;
  }

  const relRaw = path.relative(ROOT, cartridgePath).replace(/\\/g, '/');
  const relCartridge = path.isAbsolute(relRaw) || /^[A-Za-z]:\//.test(relRaw)
    ? cartridgePath.replace(/\\/g, '/')
    : `./${relRaw}`;
  const entrySource = [
    `export * as Engine from '@engine';`,
    `export * as CartridgeModule from ${JSON.stringify(relCartridge)};`,
  ].join('\n');

  const built = await esbuild.build({
    stdin: {
      contents: entrySource,
      resolveDir: ROOT,
      sourcefile: 'opengames-sim-entry.ts',
      loader: 'ts',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'es2022',
    external: ['three'],
    write: false,
    logLevel: 'silent',
    tsconfig: path.join(ROOT, 'tsconfig.base.json'),
    loader: ASSET_LOADERS,
  });

  const code = built.outputFiles?.[0]?.text;
  if (!code) {
    throw new Error('esbuild produced empty output for cartridge bundle.');
  }

  const tmpDir = ensureTmpDir();
  const tmpFile = path.join(tmpDir, `sim-${canonical}-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.mjs`);
  fs.writeFileSync(tmpFile, code, 'utf8');
  try {
    const imported = await import(pathToFileURL(tmpFile).href);
    const cartridge = findCartridgeExport(imported.CartridgeModule);
    if (!cartridge) {
      const err = new Error(`No GameCartridge export found in games/${canonical}/src/cartridge.ts.`);
      err.code = 'CARTRIDGE_EXPORT_NOT_FOUND';
      err.suggestedFix = 'Export `export const cartridge = defineGame(...)` or `export default defineGame(...)`.';
      throw err;
    }
    return { canonical, cartridge, Engine: imported.Engine };
  } finally {
    fs.rmSync(tmpFile, { force: true });
    try { fs.rmdirSync(tmpDir); fs.rmdirSync(path.dirname(tmpDir)); } catch { /* non-empty or busy */ }
  }
}

function extractPlayerCoords(snapshot) {
  const player = Array.isArray(snapshot?.entities)
    ? snapshot.entities.find((e) => e.tag === 'player') ?? snapshot.entities[0]
    : null;
  if (!player) return null;
  return {
    id: player.id,
    x: +Number(player.x ?? 0).toFixed(6),
    y: +Number(player.y ?? 0).toFixed(6),
    ...(player.z !== undefined ? { z: +Number(player.z).toFixed(6) } : {}),
  };
}

function snapshotDigest(snap) {
  return JSON.stringify({
    mode: snap?.mode ?? null,
    tick: snap?.tick ?? 0,
    score: snap?.score ?? 0,
    wave: snap?.wave ?? null,
    level: snap?.level ?? null,
    warnings: snap?.warnings ?? [],
    entities: Array.isArray(snap?.entities)
      ? snap.entities.map((e) => ({
          id: e.id,
          tag: e.tag,
          x: +Number(e.x ?? 0).toFixed(4),
          y: +Number(e.y ?? 0).toFixed(4),
          ...(e.z !== undefined ? { z: +Number(e.z).toFixed(4) } : {}),
          ...(e.hp !== undefined ? { hp: e.hp } : {}),
          ...(e.active !== undefined ? { active: e.active } : {}),
        }))
      : [],
  });
}

/**
 * Verify determinism: 1 run of 60 steps vs 2 consecutive 30-step advances on a fresh runner with the same seed.
 */
export function verifyDeterminism(Engine, cartridge, simOpts) {
  const baseOpts = {
    seed: simOpts.seed,
    useBot: simOpts.useBot,
    ...(simOpts.skill !== undefined ? { skill: simOpts.skill } : {}),
    fuzz: simOpts.fuzz,
    godMode: simOpts.godMode,
    ...(simOpts.scene ? { scene: simOpts.scene } : {}),
  };

  const single60 = Engine.runHeadlessSimulation(cartridge, { ...baseOpts, steps: 60 }).finalSnapshot;

  let split60;
  if (typeof Engine.createHeadlessRunner === 'function') {
    const runner = Engine.createHeadlessRunner(cartridge, baseOpts);
    runner.stepTicks(30);
    runner.stepTicks(30);
    split60 = runner.snapshot();
  } else {
    const run30a = Engine.runHeadlessSimulation(cartridge, { ...baseOpts, steps: 30 }).finalSnapshot;
    const run30b = Engine.runHeadlessSimulation(cartridge, { ...baseOpts, steps: 30 }).finalSnapshot;
    if (snapshotDigest(run30a) !== snapshotDigest(run30b)) {
      return {
        deterministic: false,
        reason: 'Two 30-step runs with identical seed diverged.',
        runA: { score: run30a.score, player: extractPlayerCoords(run30a) },
        runB: { score: run30b.score, player: extractPlayerCoords(run30b) },
      };
    }
    split60 = Engine.runHeadlessSimulation(cartridge, { ...baseOpts, steps: 60 }).finalSnapshot;
  }

  const coordsA = extractPlayerCoords(single60);
  const coordsB = extractPlayerCoords(split60);
  const sameDigest = snapshotDigest(single60) === snapshotDigest(split60);

  return {
    deterministic: sameDigest,
    ...(sameDigest
      ? {}
      : {
          reason: `1x60 run vs 2x30 stepped run diverged on seed ${simOpts.seed}. Check for module-level mutable state or non-ctx.rng randomness.`,
        }),
    single60: { score: single60.score, player: coordsA },
    split2x30: { score: split60.score, player: coordsB },
  };
}

function runSeedSweep(Engine, cartridge, count, simOpts) {
  let wins = 0;
  let gameovers = 0;
  let playing = 0;
  let totalScore = 0;
  let minScore = Infinity;
  let maxScore = -Infinity;
  let minSurvivalSec = Infinity;
  let maxSurvivalSec = -Infinity;
  const warningCounts = {};
  const tickRate = cartridge.meta?.tickRate ?? 60;

  for (let i = 0; i < count; i++) {
    const seed = (simOpts.seed + i) >>> 0;
    const runner = typeof Engine.createHeadlessRunner === 'function'
      ? Engine.createHeadlessRunner(cartridge, { ...simOpts, seed })
      : null;

    let finalSnap;
    let survivedTicks = simOpts.steps;

    if (runner) {
      let doneTicks = 0;
      while (doneTicks < simOpts.steps) {
        runner.stepTicks(1);
        doneTicks += 1;
        const outcome = cartridge.inspect(runner.world())?.outcome;
        if (outcome === 'gameover' || outcome === 'victory') {
          survivedTicks = doneTicks;
          finalSnap = runner.snapshot();
          break;
        }
      }
      finalSnap ??= runner.snapshot();
    } else {
      const res = Engine.runHeadlessSimulation(cartridge, { ...simOpts, seed, steps: simOpts.steps });
      finalSnap = res.finalSnapshot;
    }

    const survivalSec = +(survivedTicks / tickRate).toFixed(2);
    if (finalSnap.mode === 'victory') wins++;
    else if (finalSnap.mode === 'gameover') gameovers++;
    else playing++;

    totalScore += finalSnap.score;
    if (finalSnap.score < minScore) minScore = finalSnap.score;
    if (finalSnap.score > maxScore) maxScore = finalSnap.score;
    if (survivalSec < minSurvivalSec) minSurvivalSec = survivalSec;
    if (survivalSec > maxSurvivalSec) maxSurvivalSec = survivalSec;

    for (const w of finalSnap.warnings ?? []) {
      warningCounts[w] = (warningCounts[w] ?? 0) + 1;
    }
  }

  return {
    seedsRun: count,
    startSeed: simOpts.seed,
    stepsPerSeed: simOpts.steps,
    winRate: +(wins / count).toFixed(3),
    gameoverRate: +(gameovers / count).toFixed(3),
    survivingRate: +(playing / count).toFixed(3),
    avgScore: +(totalScore / count).toFixed(2),
    minScore: Number.isFinite(minScore) ? minScore : 0,
    maxScore: Number.isFinite(maxScore) ? maxScore : 0,
    minSurvivalSec: Number.isFinite(minSurvivalSec) ? minSurvivalSec : 0,
    maxSurvivalSec: Number.isFinite(maxSurvivalSec) ? maxSurvivalSec : 0,
    warnings: warningCounts,
  };
}

/**
 * Run headless simulation + determinism check (+ optional multi-seed sweep) for `<slug>`.
 * @param {string} slug
 * @param {{ steps?: number, seed?: number, bot?: boolean, fuzz?: boolean, god?: boolean, scene?: string, sweep?: number }} [opts]
 */
export async function runGameSim(slug, opts = {}) {
  const steps = Math.max(1, Number(opts.steps ?? 1800) | 0);
  const seed = (Number(opts.seed ?? 42) | 0) >>> 0;
  const useBot = Boolean(opts.bot);
  const skill = opts.skill !== undefined && Number.isFinite(Number(opts.skill))
    ? Math.max(0, Math.min(1, Number(opts.skill)))
    : undefined;
  const fuzz = Boolean(opts.fuzz);
  const godMode = Boolean(opts.god);
  const scene = opts.scene ? String(opts.scene) : undefined;
  const sweepCount = opts.sweep ? Math.max(1, Number(opts.sweep) | 0) : 0;

  const { canonical, cartridge, Engine } = await loadBundledCartridge(slug, opts.gamesDir ?? GAMES_DIR);
  const simOpts = { steps, seed, useBot, ...(skill !== undefined ? { skill } : {}), fuzz, godMode, ...(scene ? { scene } : {}) };

  const determinism = verifyDeterminism(Engine, cartridge, simOpts);
  const mainRun = Engine.runHeadlessSimulation(cartridge, simOpts);
  const sweep = sweepCount > 0 ? runSeedSweep(Engine, cartridge, sweepCount, simOpts) : null;
  const agency = opts.agency ? runAgencyProbe(Engine, cartridge, { steps, seed, scene, agencySeeds: opts.agencySeeds }) : null;

  return {
    ok: determinism.deterministic && (agency ? agency.ok : true),
    slug: canonical,
    steps,
    seed,
    bot: useBot,
    fuzz,
    god: godMode,
    scene: scene ?? null,
    determinism,
    ticksRun: mainRun.ticksRun,
    elapsedWallMs: +Number(mainRun.elapsedWallMs ?? 0).toFixed(2),
    eventsCount: mainRun.eventsCount,
    warnings: mainRun.warnings,
    finalSnapshot: mainRun.finalSnapshot,
    ...(sweep ? { sweep } : {}),
    ...(agency ? { agency } : {}),
  };
}

async function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const slug = args._[0];
  if (!slug) {
    failResult(
      'MISSING_SLUG',
      'Usage: node tools/sim.mjs <slug> [--steps 1800] [--seed 42] [--bot] [--fuzz] [--god] [--scene <id>] [--sweep <N>] [--json]',
      'Pass a game <slug> under games/.',
      {},
      isJson,
    );
  }
  try {
    const report = await runGameSim(slug, {
      steps: args.steps ? Number(args.steps) : 1800,
      seed: args.seed !== undefined ? Number(args.seed) : 42,
      bot: Boolean(args.bot),
      ...(args.skill !== undefined ? { skill: Number(args.skill) } : {}),
      fuzz: Boolean(args.fuzz),
      god: Boolean(args.god),
      scene: typeof args.scene === 'string' ? args.scene : undefined,
      sweep: args.sweep ? Number(args.sweep) : 0,
      agency: Boolean(args.agency),
      ...(typeof args.agency === 'string' && Number(args.agency) > 0 ? { agencySeeds: Number(args.agency) } : {}),
    });
    if (!report.ok) {
      failResult(
        'NON_DETERMINISTIC_SIM',
        report.determinism.reason || `Determinism check failed for "${report.slug}".`,
        'Move any mutable module-level variables into createWorld() state and replace Math.random() with ctx.rng.',
        report,
        isJson,
      );
    }
    emitResult(report, isJson, (d) => {
      const snap = d.finalSnapshot;
      const lines = [
        `[sim] ${d.slug} | steps=${d.steps} seed=${d.seed} bot=${d.bot} (${d.elapsedWallMs}ms) | mode=${snap.mode} score=${snap.score} warnings=${d.warnings.length}`,
        ...(Array.isArray(snap.asciiMinimap) ? snap.asciiMinimap.map((row) => `  ${row}`) : []),
      ];
      if (d.sweep) {
        lines.push(`  [sweep ${d.sweep.seedsRun}] winRate=${d.sweep.winRate} gameoverRate=${d.sweep.gameoverRate} avgScore=${d.sweep.avgScore} survival=${d.sweep.minSurvivalSec}s..${d.sweep.maxSurvivalSec}s`);
      }
      if (d.agency) {
        lines.push(`  [agency ${d.agency.seedsRun}] expert=${d.agency.expert.avgScore} novice=${d.agency.novice.avgScore} idle=${d.agency.idle.avgScore} findings=${d.agency.findings.length}`);
      }
      return lines.join('\n');
    });
  } catch (err) {
    failResult(err?.code || 'SIM_FAILED', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
