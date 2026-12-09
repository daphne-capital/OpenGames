import type { QualityTier } from '../core/types.ts';

export interface QualitySnapshot {
  readonly tier: QualityTier;
  readonly dprScale: number;
  readonly maxDpr: number;
  readonly bloomEnabled: boolean;
  readonly avgFrameMs: number;
  readonly isDev: boolean;
}

export interface QualityGovernorOptions {
  readonly initialTier?: QualityTier;
  readonly devTier?: 'high' | 'ultra';
  readonly downgradeThresholdMs?: number;
  readonly upgradeThresholdMs?: number;
}

const TIER_ORDER: readonly QualityTier[] = ['low', 'medium', 'high', 'ultra'];

const TIER_DPR_SCALE: Readonly<Record<QualityTier, number>> = {
  low: 0.72,
  medium: 0.88,
  high: 1.0,
  ultra: 1.0,
};

const TIER_MAX_DPR: Readonly<Record<QualityTier, number>> = {
  low: 1.0,
  medium: 1.35,
  high: 1.75,
  ultra: 2.0,
};

export function detectDevMode(): boolean {
  if (typeof window === 'undefined' || !window.location) return false;
  try {
    return new URLSearchParams(window.location.search).get('dev') === '1';
  } catch {
    return false;
  }
}

export function minQualityTier(a: QualityTier, b: QualityTier): QualityTier {
  const ia = TIER_ORDER.indexOf(a);
  const ib = TIER_ORDER.indexOf(b);
  return (ia <= ib ? a : b);
}

export class QualityGovernor {
  private tierIdx: number;
  private ceilingIdx: number;
  private readonly initialIdx: number;
  private readonly devTier: 'high' | 'ultra';
  private readonly downgradeThresholdMs: number;
  private readonly upgradeThresholdMs: number;
  private avgFrameMs = 16.67;
  private sampleCount = 0;
  private cooldownMs = 0;
  private hadDowngrade = false;
  private lastIsDev = false;

  constructor(opts?: QualityGovernorOptions) {
    const startTier = opts?.initialTier ?? 'high';
    const idx = Math.max(0, TIER_ORDER.indexOf(startTier));
    this.tierIdx = idx;
    this.initialIdx = idx;
    this.ceilingIdx = idx;
    this.devTier = opts?.devTier ?? (startTier === 'ultra' ? 'ultra' : 'high');
    this.downgradeThresholdMs = opts?.downgradeThresholdMs ?? 24.5;
    this.upgradeThresholdMs = opts?.upgradeThresholdMs ?? 14.0;
  }

  stepFrame(realDtMs: number, isDev = detectDevMode()): QualitySnapshot {
    this.lastIsDev = isDev;
    if (isDev) {
      this.tierIdx = TIER_ORDER.indexOf(this.devTier);
      this.avgFrameMs = 16.67;
      return this.getSnapshot();
    }

    if (Number.isFinite(realDtMs) && realDtMs > 1 && realDtMs < 200) {
      this.sampleCount++;
      this.avgFrameMs = this.sampleCount === 1
        ? realDtMs
        : this.avgFrameMs * 0.9 + realDtMs * 0.1;

      if (this.cooldownMs > 0) {
        this.cooldownMs = Math.max(0, this.cooldownMs - realDtMs);
      } else if (this.sampleCount >= 32) {
        if (this.avgFrameMs > this.downgradeThresholdMs && this.tierIdx > 0) {
          if (this.hadDowngrade) {
            this.ceilingIdx = Math.min(this.ceilingIdx, this.tierIdx - 1);
          }
          this.tierIdx--;
          this.hadDowngrade = true;
          this.cooldownMs = 1400;
          this.avgFrameMs = 17.5;
        } else if (
          this.avgFrameMs < this.upgradeThresholdMs &&
          this.sampleCount >= 160 &&
          this.tierIdx < this.ceilingIdx
        ) {
          this.tierIdx++;
          this.cooldownMs = 3000;
        }
      }
    }

    return this.getSnapshot();
  }

  getSnapshot(): QualitySnapshot {
    const tier: QualityTier = this.lastIsDev
      ? this.devTier
      : (TIER_ORDER[this.tierIdx] ?? 'high');
    return {
      tier,
      dprScale: TIER_DPR_SCALE[tier],
      maxDpr: TIER_MAX_DPR[tier],
      bloomEnabled: tier !== 'low',
      avgFrameMs: this.avgFrameMs,
      isDev: this.lastIsDev,
    };
  }

  getEffectiveDpr(deviceDpr: number, requestedTier?: QualityTier): number {
    const snap = this.getSnapshot();
    if (snap.isDev) {
      return Math.max(1, Math.min(2, deviceDpr));
    }
    const tier = requestedTier ? minQualityTier(requestedTier, snap.tier) : snap.tier;
    const scaled = deviceDpr * TIER_DPR_SCALE[tier];
    return Math.max(0.65, Math.min(TIER_MAX_DPR[tier], scaled));
  }

  setTier(tier: QualityTier): void {
    const idx = Math.max(0, TIER_ORDER.indexOf(tier));
    this.tierIdx = idx;
    this.ceilingIdx = Math.max(this.ceilingIdx, idx);
    this.cooldownMs = 1500;
  }

  reset(): void {
    this.tierIdx = this.initialIdx;
    this.ceilingIdx = this.initialIdx;
    this.avgFrameMs = 16.67;
    this.sampleCount = 0;
    this.cooldownMs = 0;
    this.hadDowngrade = false;
  }
}
