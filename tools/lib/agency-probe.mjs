/**
 * Headless Gameplay Agency & Pacing Probe for `tools/sim.mjs --agency`.
 * Compares expert bot (`skill=0.9`), novice bot (`skill=0.25`), and idle (`no input`)
 * across multiple seeds in pure Node (<300ms) to flag auto-play non-games, zero-agency RNG,
 * and dead-state stalls before rendering a single frame.
 */

function runCohort(Engine, cartridge, baseOpts, seeds, cohortOpts) {
  let totalScore = 0;
  let totalSurvival = 0;
  let wins = 0;
  let gameovers = 0;
  for (let i = 0; i < seeds; i++) {
    const seed = (baseOpts.seed + i) >>> 0;
    const res = Engine.runHeadlessSimulation(cartridge, {
      steps: baseOpts.steps,
      seed,
      godMode: false,
      ...(baseOpts.scene ? { scene: baseOpts.scene } : {}),
      ...cohortOpts,
    });
    const snap = res.finalSnapshot;
    totalScore += Number(snap.score ?? 0);
    totalSurvival += Number(snap.time ?? 0);
    if (snap.mode === 'victory') wins += 1;
    else if (snap.mode === 'gameover') gameovers += 1;
  }
  return {
    avgScore: +(totalScore / seeds).toFixed(2),
    avgSurvivalSec: +(totalSurvival / seeds).toFixed(2),
    winRate: +(wins / seeds).toFixed(3),
    gameoverRate: +(gameovers / seeds).toFixed(3),
  };
}

/**
 * Evaluate player agency across expert, novice, and idle cohorts.
 * @param {any} Engine
 * @param {any} cartridge
 * @param {{ steps: number, seed: number, scene?: string, agencySeeds?: number }} opts
 */
export function runAgencyProbe(Engine, cartridge, opts) {
  const seeds = Math.max(2, Math.min(25, Number(opts.agencySeeds ?? 5) | 0));
  const expert = runCohort(Engine, cartridge, opts, seeds, { useBot: true, skill: 0.9, fuzz: false });
  const novice = runCohort(Engine, cartridge, opts, seeds, { useBot: true, skill: 0.25, fuzz: false });
  const idle = runCohort(Engine, cartridge, opts, seeds, { useBot: false, fuzz: false });

  /** @type {{ code: string, severity: 'error' | 'warn', message: string }[]} */
  const findings = [];

  if (idle.winRate > 0) {
    findings.push({
      code: 'IDLE_WINS_AUTOPLAY',
      severity: 'error',
      message: `Idle (zero-input) player achieved victory on ${Math.round(idle.winRate * 100)}% of seeds — game plays itself without player decisions.`,
    });
  }

  if (expert.avgScore <= 0 && expert.winRate === 0) {
    findings.push({
      code: 'ZERO_SCORE_STALL',
      severity: 'error',
      message: `Expert bot scored 0 and won 0% across ${seeds} seeds — check botInput wiring or impossible opening conditions.`,
    });
  } else if (expert.avgScore <= idle.avgScore * 1.15 && expert.winRate <= idle.winRate) {
    findings.push({
      code: 'NO_ACTIVE_GAIN_OVER_IDLE',
      severity: 'warn',
      message: `Expert bot avgScore (${expert.avgScore}) did not meaningfully exceed idle avgScore (${idle.avgScore}) — active play needs clearer reward over doing nothing.`,
    });
  }

  if (expert.avgScore > 0 && novice.avgScore > expert.avgScore * 1.15 && expert.winRate <= novice.winRate) {
    findings.push({
      code: 'INVERTED_SKILL_GRADIENT',
      severity: 'warn',
      message: `Novice bot (skill=0.25, avgScore=${novice.avgScore}) outperformed expert bot (skill=0.9, avgScore=${expert.avgScore}) — check skill scaling or excessive RNG.`,
    });
  }

  const hasErrors = findings.some((f) => f.severity === 'error');
  return {
    ok: !hasErrors,
    seedsRun: seeds,
    stepsPerSeed: opts.steps,
    expert,
    novice,
    idle,
    findings,
  };
}
