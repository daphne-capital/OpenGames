/**
 * Pure deterministic combo-multiplier, decay timer, medal grading, par-split,
 * personal-best delta, and snapshot/restore score tracker.
 * Advance deterministically inside `stepWorld(world, input, ctx)` via `tracker.step(ctx.dt)`.
 */

export type MedalGrade = 'S' | 'A' | 'B' | 'C' | 'D';
export type ScoreRank = MedalGrade;
export interface MultiplierTier { readonly minStreak: number; readonly multiplier: number; readonly label?: string; }
export interface RankThresholds { readonly S: number; readonly A: number; readonly B: number; readonly C: number; }
export interface PersonalBest { readonly score: number; readonly timeSec?: number; readonly moves?: number; }
export interface ParTarget { readonly parTimeSec?: number; readonly parMoves?: number; readonly timeBonusPerSec?: number; readonly moveBonusPerMove?: number; }
export interface ParEvaluation {
  readonly timeDeltaSec: number; readonly moveDelta: number; readonly timeBonus: number;
  readonly moveBonus: number; readonly totalBonus: number; readonly totalWithBonus: number; readonly finalRank: MedalGrade;
}
export interface ScoreHitOptions { readonly applyMultiplier?: boolean; readonly incrementStreak?: boolean; readonly refreshDecay?: boolean; readonly decaySec?: number; }
export interface ScoreHitResult {
  readonly awarded: number; readonly multiplier: number; readonly tierLabel?: string;
  readonly score: number; readonly streak: number; readonly maxStreak: number; readonly decayRemaining: number; readonly grade: MedalGrade;
}
export interface ScoreSplit { readonly id: string; readonly elapsedSec: number; readonly moves: number; readonly score: number; readonly par: ParEvaluation; }
export interface ScoreTrackerConfig {
  readonly decaySec?: number; readonly tiers?: readonly MultiplierTier[];
  readonly thresholds?: Partial<RankThresholds>; readonly par?: ParTarget; readonly personalBest?: PersonalBest;
}
export interface ScoreSnapshot {
  readonly score: number; readonly streak: number; readonly maxStreak: number; readonly multiplier: number;
  readonly decayRemaining: number; readonly elapsedSec: number; readonly moves: number;
  readonly grade: MedalGrade; readonly splits: readonly ScoreSplit[]; readonly personalBest?: PersonalBest;
}
export interface ScoreTracker {
  addPoints(basePoints: number, opts?: ScoreHitOptions): ScoreHitResult;
  add(basePoints: number, opts?: ScoreHitOptions): ScoreHitResult;
  step(dt: number): boolean;
  recordMove(count?: number): number;
  breakCombo(): void;
  multiplier(streakOverride?: number): number;
  evaluateGrade(targetScore?: number): MedalGrade;
  rank(targetScore?: number): MedalGrade;
  evaluatePar(par?: ParTarget): ParEvaluation;
  recordSplit(id: string, par?: ParTarget): ScoreSplit;
  setPersonalBest(pb: PersonalBest | undefined): void;
  bestDelta(candidateScore?: number): number;
  reset(keepPersonalBest?: boolean): void;
  snapshot(): ScoreSnapshot;
  restore(snap: ScoreSnapshot): void;
}

const DEFAULT_TIERS: readonly MultiplierTier[] = [
  { minStreak: 0, multiplier: 1, label: '1x' }, { minStreak: 3, multiplier: 1.5, label: '1.5x' },
  { minStreak: 6, multiplier: 2, label: '2x' }, { minStreak: 12, multiplier: 3, label: '3x' },
  { minStreak: 20, multiplier: 4, label: '4x' },
];
const DEFAULT_THRESHOLDS: RankThresholds = { S: 10000, A: 6000, B: 3000, C: 1000 };
const nonNeg = (v: number | undefined, fb = 0): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fb);
const nonNegInt = (v: number | undefined, fb = 0): number => Math.floor(nonNeg(v, fb));
const isGrade = (g: unknown): g is MedalGrade => g === 'S' || g === 'A' || g === 'B' || g === 'C' || g === 'D';

function normalizeTiers(raw?: readonly MultiplierTier[]): readonly MultiplierTier[] {
  if (!raw?.length) return DEFAULT_TIERS;
  const list = raw
    .filter((t) => Number.isFinite(t.minStreak) && t.minStreak >= 0 && Number.isFinite(t.multiplier) && t.multiplier > 0)
    .map((t): MultiplierTier => ({ minStreak: Math.floor(t.minStreak), multiplier: t.multiplier, ...(t.label !== undefined ? { label: t.label } : {}) }))
    .sort((a, b) => a.minStreak - b.minStreak);
  if (!list.length) return DEFAULT_TIERS;
  return list[0]!.minStreak > 0 ? [{ minStreak: 0, multiplier: 1, label: '1x' }, ...list] : list;
}

function sanitizePb(pb: PersonalBest | undefined): PersonalBest | undefined {
  if (!pb) return undefined;
  return {
    score: nonNeg(pb.score),
    ...(pb.timeSec !== undefined && Number.isFinite(pb.timeSec) && pb.timeSec >= 0 ? { timeSec: pb.timeSec } : {}),
    ...(pb.moves !== undefined && Number.isFinite(pb.moves) && pb.moves >= 0 ? { moves: Math.floor(pb.moves) } : {}),
  };
}

export function createScoreTracker(config?: ScoreTrackerConfig): ScoreTracker {
  const decaySec = nonNeg(config?.decaySec, 3.0);
  const tiers = normalizeTiers(config?.tiers);
  const thresholds: RankThresholds = {
    S: nonNeg(config?.thresholds?.S, DEFAULT_THRESHOLDS.S), A: nonNeg(config?.thresholds?.A, DEFAULT_THRESHOLDS.A),
    B: nonNeg(config?.thresholds?.B, DEFAULT_THRESHOLDS.B), C: nonNeg(config?.thresholds?.C, DEFAULT_THRESHOLDS.C),
  };
  const defaultPar = config?.par ? { ...config.par } : undefined;
  let score = 0, streak = 0, maxStreak = 0, decayRemaining = 0, elapsedSec = 0, moves = 0;
  let personalBest = sanitizePb(config?.personalBest);
  let splits: ScoreSplit[] = [];

  const tierFor = (s: number): MultiplierTier => {
    for (let i = tiers.length - 1; i >= 0; i--) if (s >= tiers[i]!.minStreak) return tiers[i]!;
    return tiers[0]!;
  };
  const evaluateGrade = (target = score): MedalGrade => {
    const v = Number.isFinite(target) ? target : 0;
    return v >= thresholds.S ? 'S' : v >= thresholds.A ? 'A' : v >= thresholds.B ? 'B' : v >= thresholds.C ? 'C' : 'D';
  };
  const addPoints = (basePoints: number, opts?: ScoreHitOptions): ScoreHitResult => {
    if (!Number.isFinite(basePoints) || basePoints <= 0) {
      const t = tierFor(streak);
      return { awarded: 0, multiplier: t.multiplier, ...(t.label !== undefined ? { tierLabel: t.label } : {}), score, streak, maxStreak, decayRemaining, grade: evaluateGrade(score) };
    }
    if (opts?.incrementStreak !== false) { streak += 1; if (streak > maxStreak) maxStreak = streak; }
    const tier = tierFor(streak), mult = opts?.applyMultiplier === false ? 1 : tier.multiplier;
    const awarded = Math.round(basePoints * mult);
    score += awarded;
    if (opts?.refreshDecay !== false) decayRemaining = opts?.decaySec !== undefined ? nonNeg(opts.decaySec, 0) : decaySec;
    return { awarded, multiplier: mult, ...(tier.label !== undefined ? { tierLabel: tier.label } : {}), score, streak, maxStreak, decayRemaining, grade: evaluateGrade(score) };
  };
  const evaluatePar = (par?: ParTarget): ParEvaluation => {
    const p: ParTarget = { ...defaultPar, ...par };
    const hasT = typeof p.parTimeSec === 'number' && Number.isFinite(p.parTimeSec) && p.parTimeSec >= 0;
    const hasM = typeof p.parMoves === 'number' && Number.isFinite(p.parMoves) && p.parMoves >= 0;
    const timeDeltaSec = hasT ? elapsedSec - p.parTimeSec! : 0;
    const moveDelta = hasM ? moves - Math.floor(p.parMoves!) : 0;
    const timeBonus = hasT && timeDeltaSec < 0 ? Math.round(-timeDeltaSec * nonNeg(p.timeBonusPerSec, 100)) : 0;
    const moveBonus = hasM && moveDelta < 0 ? Math.round(-moveDelta * nonNeg(p.moveBonusPerMove, 250)) : 0;
    const totalBonus = timeBonus + moveBonus, totalWithBonus = score + totalBonus;
    return { timeDeltaSec, moveDelta, timeBonus, moveBonus, totalBonus, totalWithBonus, finalRank: evaluateGrade(totalWithBonus) };
  };

  return {
    addPoints, add: addPoints, evaluateGrade, rank: evaluateGrade, evaluatePar,
    step(dt: number): boolean {
      if (!Number.isFinite(dt) || dt <= 0) return false;
      elapsedSec += dt;
      if (decayRemaining > 0 && (decayRemaining -= dt) <= 0) {
        decayRemaining = 0;
        if (streak > 0) { streak = 0; return true; }
      }
      return false;
    },
    recordMove(count = 1): number { moves += nonNegInt(count, 0); return moves; },
    breakCombo(): void { streak = 0; decayRemaining = 0; },
    multiplier(streakOverride?: number): number { return tierFor(streakOverride !== undefined ? nonNegInt(streakOverride, 0) : streak).multiplier; },
    recordSplit(id: string, par?: ParTarget): ScoreSplit {
      const split: ScoreSplit = { id, elapsedSec, moves, score, par: evaluatePar(par) };
      splits.push(split);
      return { ...split, par: { ...split.par } };
    },
    setPersonalBest(pb: PersonalBest | undefined): void { personalBest = sanitizePb(pb); },
    bestDelta(candidateScore?: number): number {
      return (typeof candidateScore === 'number' && Number.isFinite(candidateScore) ? candidateScore : score) - (personalBest ? personalBest.score : 0);
    },
    reset(keepPersonalBest = true): void {
      score = streak = maxStreak = decayRemaining = elapsedSec = moves = 0; splits = [];
      if (!keepPersonalBest) personalBest = undefined;
    },
    snapshot(): ScoreSnapshot {
      return {
        score, streak, maxStreak, multiplier: tierFor(streak).multiplier, decayRemaining, elapsedSec, moves,
        grade: evaluateGrade(score), splits: splits.map((s) => ({ ...s, par: { ...s.par } })),
        ...(personalBest ? { personalBest: { ...personalBest } } : {}),
      };
    },
    restore(snap: ScoreSnapshot): void {
      score = nonNeg(snap.score); streak = nonNegInt(snap.streak); maxStreak = Math.max(streak, nonNegInt(snap.maxStreak));
      decayRemaining = nonNeg(snap.decayRemaining); elapsedSec = nonNeg(snap.elapsedSec); moves = nonNegInt(snap.moves);
      personalBest = sanitizePb(snap.personalBest);
      splits = Array.isArray(snap.splits) ? snap.splits.map((s) => ({
        id: typeof s.id === 'string' ? s.id : '', elapsedSec: nonNeg(s.elapsedSec), moves: nonNegInt(s.moves), score: nonNeg(s.score),
        par: {
          timeDeltaSec: Number.isFinite(s.par?.timeDeltaSec) ? s.par.timeDeltaSec : 0,
          moveDelta: Number.isFinite(s.par?.moveDelta) ? Math.trunc(s.par.moveDelta) : 0,
          timeBonus: nonNeg(s.par?.timeBonus), moveBonus: nonNeg(s.par?.moveBonus),
          totalBonus: nonNeg(s.par?.totalBonus), totalWithBonus: nonNeg(s.par?.totalWithBonus),
          finalRank: isGrade(s.par?.finalRank) ? s.par.finalRank : evaluateGrade(nonNeg(s.par?.totalWithBonus)),
        },
      })) : [];
    },
  };
}
