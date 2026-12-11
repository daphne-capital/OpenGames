/**
 * Pure deterministic combat math: damage resolution (i-frames, crits, armor penetration,
 * elemental resistances, shield absorption, knockback) and stateful health/shield pools.
 * Zero DOM, wall-clock, or non-deterministic RNG dependencies — safe inside `src/sim/`.
 */

import { clamp, clamp01, normalizeSafe2D } from './math.ts';
import type { RngInterface } from './types.ts';

export interface DamagePacket {
  readonly amount: number; readonly element?: string;
  readonly critChance?: number; readonly critMultiplier?: number; readonly forceCrit?: boolean;
  readonly armorPenFlat?: number; readonly armorPenPct?: number;
  readonly ignoreArmor?: boolean; readonly ignoreShield?: boolean; readonly ignoreIFrames?: boolean;
  readonly shieldMultiplier?: number; readonly minDamage?: number; readonly iFramesSec?: number;
  readonly knockback?: number; readonly dirX?: number; readonly dirY?: number;
  readonly sourceX?: number; readonly sourceY?: number; readonly targetX?: number; readonly targetY?: number;
}
export interface DefenseProfile {
  readonly armor?: number; readonly armorScale?: number; readonly flatReduction?: number;
  readonly resistances?: Readonly<Record<string, number>>;
  readonly critResistance?: number; readonly shield?: number;
  readonly invulnerable?: boolean; readonly knockbackResistance?: number;
}
export interface DamageResult {
  readonly element: string; readonly rawDamage: number; readonly crit: boolean; readonly critMultiplier: number;
  readonly effectiveArmor: number; readonly armorMultiplier: number; readonly elementMultiplier: number;
  readonly totalDamage: number; readonly shieldDamage: number; readonly hpDamage: number; readonly shieldRemaining: number;
  readonly blockedByIFrames: boolean;
  readonly knockbackX: number; readonly knockbackY: number; readonly knockbackMagnitude: number;
}
export interface HealthPoolConfig {
  readonly maxHp: number; readonly hp?: number; readonly maxShield?: number; readonly shield?: number;
  readonly iFramesSec?: number; readonly regenPerSec?: number; readonly shieldRegenPerSec?: number; readonly regenDelaySec?: number;
  readonly defense?: Omit<DefenseProfile, 'shield' | 'invulnerable'>;
}
export interface HealthPoolState {
  readonly hp: number; readonly maxHp: number; readonly shield: number; readonly maxShield: number;
  readonly hpRatio: number; readonly shieldRatio: number; readonly alive: boolean; readonly invulnerable: boolean;
  readonly iFramesRemaining: number; readonly regenDelayRemaining: number;
  readonly regenPerSec: number; readonly shieldRegenPerSec: number;
}
export interface HealthPoolSnapshot {
  readonly hp: number; readonly maxHp: number; readonly shield: number; readonly maxShield: number;
  readonly iFramesRemaining: number; readonly regenDelayRemaining: number;
  readonly regenPerSec: number; readonly shieldRegenPerSec: number;
}
export interface HealthDamageResult extends DamageResult {
  readonly hpRemaining: number; readonly killed: boolean; readonly overkill: number;
}
export interface HealthPool {
  readonly state: HealthPoolState;
  damage(packet: DamagePacket, defense?: DefenseProfile, rng?: RngInterface): HealthDamageResult;
  heal(amount: number): number;
  addShield(amount: number): number;
  setIFrames(durationSec: number): void;
  setMaxHp(maxHp: number, scaleCurrent?: boolean): void;
  setMaxShield(maxShield: number, scaleCurrent?: boolean): void;
  step(dt: number): HealthPoolState;
  revive(hp?: number, shield?: number): void;
  reset(): void;
  snapshot(): HealthPoolSnapshot;
  restore(snap: HealthPoolSnapshot): void;
}

const nonNeg = (v: number | undefined, fb = 0): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fb);
const pos = (v: number | undefined, fb: number): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : fb);

function resolveKnockbackDir(p: DamagePacket): { readonly x: number; readonly y: number } {
  if (p.dirX !== undefined || p.dirY !== undefined) { const d = normalizeSafe2D(p.dirX ?? 0, p.dirY ?? 0); if (d.len > 0) return d; }
  if (p.sourceX !== undefined && p.sourceY !== undefined && p.targetX !== undefined && p.targetY !== undefined) return normalizeSafe2D(p.targetX - p.sourceX, p.targetY - p.sourceY);
  return { x: 0, y: 0 };
}

export function resolveDamage(packet: DamagePacket, defense?: DefenseProfile, rng?: RngInterface): DamageResult {
  const element = packet.element && packet.element.length > 0 ? packet.element : 'physical';
  const rawDamage = nonNeg(packet.amount);
  const shieldPool = nonNeg(defense?.shield);
  if (defense?.invulnerable && !packet.ignoreIFrames) {
    return {
      element, rawDamage, crit: false, critMultiplier: 1, effectiveArmor: 0, armorMultiplier: 1, elementMultiplier: 1,
      totalDamage: 0, shieldDamage: 0, hpDamage: 0, shieldRemaining: shieldPool, blockedByIFrames: true,
      knockbackX: 0, knockbackY: 0, knockbackMagnitude: 0,
    };
  }
  const effCrit = clamp01(nonNeg(packet.critChance) - nonNeg(defense?.critResistance));
  const crit = rawDamage > 0 && (packet.forceCrit === true || (effCrit >= 1 ? true : effCrit > 0 && rng !== undefined && rng.chance(effCrit)));
  const critMultiplier = crit ? pos(packet.critMultiplier, 1.5) : 1;
  const afterCrit = rawDamage * critMultiplier;

  const armorScale = pos(defense?.armorScale, 100);
  const effectiveArmor = packet.ignoreArmor ? 0 : Math.max(0, nonNeg(defense?.armor) * (1 - clamp01(nonNeg(packet.armorPenPct))) - nonNeg(packet.armorPenFlat));
  const armorMultiplier = packet.ignoreArmor ? 1 : armorScale / (armorScale + effectiveArmor);
  const afterArmor = afterCrit > 0 ? Math.max(nonNeg(packet.minDamage), afterCrit * armorMultiplier - (packet.ignoreArmor ? 0 : nonNeg(defense?.flatReduction))) : 0;
  const rawResist = defense?.resistances?.[element];
  const elementMultiplier = 1 - (typeof rawResist === 'number' && Number.isFinite(rawResist) ? clamp(rawResist, -3, 1) : 0);
  const totalDamage = afterArmor * elementMultiplier;
  const shieldMult = nonNeg(packet.shieldMultiplier, 1);
  let shieldDamage = 0, hpDamage = totalDamage, shieldRemaining = shieldPool;
  if (!packet.ignoreShield && shieldPool > 0 && totalDamage > 0 && shieldMult > 0) {
    shieldDamage = Math.min(shieldPool, totalDamage * shieldMult);
    shieldRemaining = Math.max(0, shieldPool - shieldDamage);
    hpDamage = Math.max(0, totalDamage - shieldDamage / shieldMult);
  }
  const knockbackMagnitude = nonNeg(packet.knockback) * (1 - clamp01(nonNeg(defense?.knockbackResistance)));
  const dir = knockbackMagnitude > 0 ? resolveKnockbackDir(packet) : { x: 0, y: 0 };
  return {
    element, rawDamage, crit, critMultiplier, effectiveArmor, armorMultiplier, elementMultiplier,
    totalDamage, shieldDamage, hpDamage, shieldRemaining, blockedByIFrames: false,
    knockbackX: dir.x * knockbackMagnitude, knockbackY: dir.y * knockbackMagnitude, knockbackMagnitude,
  };
}

export function createHealthPool(config: HealthPoolConfig): HealthPool {
  const initMaxHp = pos(config.maxHp, 1);
  const initHp = config.hp !== undefined && Number.isFinite(config.hp) ? clamp(config.hp, 0, initMaxHp) : initMaxHp;
  const initMaxShield = config.maxShield !== undefined ? nonNeg(config.maxShield) : nonNeg(config.shield);
  const initShield = config.shield !== undefined && Number.isFinite(config.shield) ? clamp(config.shield, 0, initMaxShield) : initMaxShield;
  const defaultIFramesSec = nonNeg(config.iFramesSec), regenDelaySec = nonNeg(config.regenDelaySec);
  const initRegen = nonNeg(config.regenPerSec), initShieldRegen = nonNeg(config.shieldRegenPerSec);
  const baseDef = config.defense;

  let maxHp = initMaxHp, hp = initHp, maxShield = initMaxShield, shield = initShield;
  let iFramesRemaining = 0, regenDelayRemaining = 0, regenPerSec = initRegen, shieldRegenPerSec = initShieldRegen;

  const getState = (): HealthPoolState => ({
    hp, maxHp, shield, maxShield, hpRatio: maxHp > 0 ? hp / maxHp : 0, shieldRatio: maxShield > 0 ? shield / maxShield : 0,
    alive: hp > 0, invulnerable: iFramesRemaining > 0, iFramesRemaining, regenDelayRemaining, regenPerSec, shieldRegenPerSec,
  });

  return {
    get state(): HealthPoolState { return getState(); },
    damage(packet: DamagePacket, defense?: DefenseProfile, rng?: RngInterface): HealthDamageResult {
      const resistances = baseDef?.resistances || defense?.resistances ? { ...baseDef?.resistances, ...defense?.resistances } : undefined;
      const res = resolveDamage(packet, { ...baseDef, ...defense, ...(resistances ? { resistances } : {}), shield, invulnerable: Boolean(defense?.invulnerable) || iFramesRemaining > 0 }, rng);
      if (res.blockedByIFrames) return { ...res, hpRemaining: hp, killed: false, overkill: 0 };
      const wasAlive = hp > 0;
      shield = clamp(res.shieldRemaining, 0, maxShield);
      const nextHp = hp - res.hpDamage, overkill = nextHp < 0 ? -nextHp : 0;
      hp = Math.max(0, nextHp);
      if (res.totalDamage > 0) {
        if (regenDelaySec > 0) regenDelayRemaining = Math.max(regenDelayRemaining, regenDelaySec);
        const grant = packet.iFramesSec !== undefined ? nonNeg(packet.iFramesSec) : defaultIFramesSec;
        if (grant > 0 && hp > 0) iFramesRemaining = Math.max(iFramesRemaining, grant);
      }
      return { ...res, hpRemaining: hp, killed: wasAlive && hp <= 0, overkill };
    },
    heal(amount: number): number { if (!Number.isFinite(amount) || amount <= 0 || hp <= 0) return 0; const b = hp; hp = Math.min(maxHp, hp + amount); return hp - b; },
    addShield(amount: number): number { if (!Number.isFinite(amount) || amount <= 0 || hp <= 0) return 0; const b = shield; shield = Math.min(maxShield, shield + amount); return shield - b; },
    setIFrames(durationSec: number): void { iFramesRemaining = nonNeg(durationSec); },
    setMaxHp(nextMaxHp: number, scaleCurrent = false): void {
      if (!Number.isFinite(nextMaxHp) || nextMaxHp <= 0) return;
      hp = scaleCurrent && maxHp > 0 ? clamp(hp * (nextMaxHp / maxHp), 0, nextMaxHp) : Math.min(hp, nextMaxHp); maxHp = nextMaxHp;
    },
    setMaxShield(nextMaxShield: number, scaleCurrent = false): void {
      if (!Number.isFinite(nextMaxShield) || nextMaxShield < 0) return;
      shield = scaleCurrent && maxShield > 0 ? clamp(shield * (nextMaxShield / maxShield), 0, nextMaxShield) : Math.min(shield, nextMaxShield); maxShield = nextMaxShield;
    },
    step(dt: number): HealthPoolState {
      if (!Number.isFinite(dt) || dt <= 0) return getState();
      iFramesRemaining = Math.max(0, iFramesRemaining - dt);
      const regenDt = Math.max(0, dt - regenDelayRemaining);
      regenDelayRemaining = Math.max(0, regenDelayRemaining - dt);
      if (hp > 0 && regenDt > 0) {
        if (regenPerSec > 0 && hp < maxHp) hp = Math.min(maxHp, hp + regenPerSec * regenDt);
        if (shieldRegenPerSec > 0 && shield < maxShield) shield = Math.min(maxShield, shield + shieldRegenPerSec * regenDt);
      }
      return getState();
    },
    revive(nextHp?: number, nextShield?: number): void {
      hp = nextHp !== undefined && Number.isFinite(nextHp) ? clamp(nextHp, 0, maxHp) : maxHp;
      shield = nextShield !== undefined && Number.isFinite(nextShield) ? clamp(nextShield, 0, maxShield) : maxShield;
      iFramesRemaining = 0; regenDelayRemaining = 0;
    },
    reset(): void { maxHp = initMaxHp; hp = initHp; maxShield = initMaxShield; shield = initShield; iFramesRemaining = 0; regenDelayRemaining = 0; regenPerSec = initRegen; shieldRegenPerSec = initShieldRegen; },
    snapshot: (): HealthPoolSnapshot => ({ hp, maxHp, shield, maxShield, iFramesRemaining, regenDelayRemaining, regenPerSec, shieldRegenPerSec }),
    restore(snap: HealthPoolSnapshot): void {
      maxHp = pos(snap.maxHp, initMaxHp); hp = Number.isFinite(snap.hp) ? clamp(snap.hp, 0, maxHp) : 0;
      maxShield = nonNeg(snap.maxShield); shield = Number.isFinite(snap.shield) ? clamp(snap.shield, 0, maxShield) : 0;
      iFramesRemaining = nonNeg(snap.iFramesRemaining); regenDelayRemaining = nonNeg(snap.regenDelayRemaining);
      regenPerSec = nonNeg(snap.regenPerSec); shieldRegenPerSec = nonNeg(snap.shieldRegenPerSec);
    },
  };
}
