import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createHealthPool,
  resolveDamage,
  type DamagePacket,
  type DamageResult,
  type DefenseProfile,
  type HealthDamageResult,
  type HealthPool,
  type HealthPoolConfig,
  type HealthPoolSnapshot,
  type HealthPoolState,
} from './combat-math.ts';
import { createRng } from './rng.ts';

function approx(actual: number, expected: number, eps = 1e-9): void {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} to be within ${eps} of ${expected}`);
}

test('1. i-frames / invulnerability blocks damage & knockback unless ignoreIFrames is set', () => {
  const rngA = createRng(42);
  const rngB = createRng(42);

  const blocked: DamageResult = resolveDamage(
    { amount: 50, critChance: 0.5, knockback: 12, dirX: 1, dirY: 0 },
    { invulnerable: true, shield: 30 },
    rngA,
  );
  assert.equal(blocked.blockedByIFrames, true);
  assert.equal(blocked.totalDamage, 0);
  assert.equal(blocked.shieldDamage, 0);
  assert.equal(blocked.hpDamage, 0);
  assert.equal(blocked.shieldRemaining, 30);
  assert.equal(blocked.crit, false);
  assert.equal(blocked.knockbackX, 0);
  assert.equal(blocked.knockbackY, 0);
  assert.equal(blocked.knockbackMagnitude, 0);
  // Blocked hits must not advance RNG state
  assert.equal(rngA.next(), rngB.next());

  // ignoreIFrames pierces invulnerability
  const pierced = resolveDamage(
    { amount: 50, ignoreIFrames: true, knockback: 10, dirX: 0, dirY: -1 },
    { invulnerable: true, shield: 20 },
  );
  assert.equal(pierced.blockedByIFrames, false);
  assert.equal(pierced.totalDamage, 50);
  assert.equal(pierced.shieldDamage, 20);
  assert.equal(pierced.hpDamage, 30);
  assert.equal(pierced.shieldRemaining, 0);
  approx(pierced.knockbackY, -10);
});

test('2. deterministic crit rolls, critResistance, forceCrit, and no-RNG rules', () => {
  // Without rng: only >= 1 effectiveCritChance or forceCrit triggers
  const noRng99 = resolveDamage({ amount: 40, critChance: 0.99, critMultiplier: 2 });
  assert.equal(noRng99.crit, false);
  assert.equal(noRng99.totalDamage, 40);

  const noRng100 = resolveDamage({ amount: 40, critChance: 1.0, critMultiplier: 2 });
  assert.equal(noRng100.crit, true);
  assert.equal(noRng100.critMultiplier, 2);
  assert.equal(noRng100.totalDamage, 80);

  // critResistance reduces 1.0 below 1.0 -> no crit without rng
  const resisted = resolveDamage({ amount: 40, critChance: 1.0 }, { critResistance: 0.25 });
  assert.equal(resisted.crit, false);
  assert.equal(resisted.totalDamage, 40);

  // forceCrit overrides critResistance even without rng, default critMultiplier 1.5
  const forced = resolveDamage({ amount: 40, forceCrit: true }, { critResistance: 1.0 });
  assert.equal(forced.crit, true);
  assert.equal(forced.critMultiplier, 1.5);
  assert.equal(forced.totalDamage, 60);

  // Seeded determinism with rng
  const rng1 = createRng(1337);
  const rng2 = createRng(1337);
  const seq1: boolean[] = [];
  const seq2: boolean[] = [];
  for (let i = 0; i < 40; i++) {
    seq1.push(resolveDamage({ amount: 10, critChance: 0.65 }, { critResistance: 0.2 }, rng1).crit);
    seq2.push(resolveDamage({ amount: 10, critChance: 0.65 }, { critResistance: 0.2 }, rng2).crit);
  }
  assert.deepEqual(seq1, seq2);
  const critCount = seq1.filter(Boolean).length;
  assert.ok(critCount > 5 && critCount < 35, `expected realistic crit rate around 45%, got ${critCount}/40`);

  // Zero-damage packets never crit
  const zero = resolveDamage({ amount: 0, forceCrit: true });
  assert.equal(zero.crit, false);
  assert.equal(zero.totalDamage, 0);
});

test('3. armor diminishing returns, percent/flat penetration, flatReduction, minDamage, and ignoreArmor', () => {
  // Default armorScale = 100: 100 armor -> 50% damage
  const half = resolveDamage({ amount: 100 }, { armor: 100 });
  assert.equal(half.effectiveArmor, 100);
  approx(half.armorMultiplier, 0.5);
  approx(half.totalDamage, 50);

  // Custom armorScale = 50: 100 armor -> 50 / 150 = 1/3
  const customScale = resolveDamage({ amount: 90 }, { armor: 100, armorScale: 50 });
  approx(customScale.armorMultiplier, 1 / 3);
  approx(customScale.totalDamage, 30);

  // Penetration: armor 200 * (1 - 0.5) - 50 = 50 -> 100 / 150 = 2/3
  const pen = resolveDamage({ amount: 150, armorPenPct: 0.5, armorPenFlat: 50 }, { armor: 200 });
  approx(pen.effectiveArmor, 50);
  approx(pen.armorMultiplier, 2 / 3);
  approx(pen.totalDamage, 100);

  // Over-penetration clamps effectiveArmor to 0 (never amplifies damage)
  const overPen = resolveDamage({ amount: 100, armorPenPct: 1.5, armorPenFlat: 999 }, { armor: 50 });
  assert.equal(overPen.effectiveArmor, 0);
  assert.equal(overPen.armorMultiplier, 1);
  assert.equal(overPen.totalDamage, 100);

  // flatReduction & minDamage floor
  const chipped = resolveDamage({ amount: 20, minDamage: 2 }, { armor: 100, flatReduction: 50 });
  assert.equal(chipped.totalDamage, 2);

  // ignoreArmor skips armor & flatReduction completely
  const trueDmg = resolveDamage({ amount: 75, ignoreArmor: true }, { armor: 500, flatReduction: 40 });
  assert.equal(trueDmg.effectiveArmor, 0);
  assert.equal(trueDmg.armorMultiplier, 1);
  assert.equal(trueDmg.totalDamage, 75);
});

test('4. elemental resistances, weakness up to 4x, immunity at 1, and clamping to [-3, 1]', () => {
  const def: DefenseProfile = {
    resistances: { physical: 0.25, fire: -1, ice: -5, arcane: 1, poison: 3, corrupt: Number.NaN },
  };
  // Default element is 'physical'
  const phys = resolveDamage({ amount: 100 }, def);
  assert.equal(phys.element, 'physical');
  approx(phys.elementMultiplier, 0.75);
  approx(phys.totalDamage, 75);

  // Weakness -1 => 2x
  const fire = resolveDamage({ amount: 50, element: 'fire' }, def);
  assert.equal(fire.element, 'fire');
  approx(fire.elementMultiplier, 2);
  approx(fire.totalDamage, 100);

  // Extreme weakness -5 clamped to -3 => 4x max
  const ice = resolveDamage({ amount: 25, element: 'ice' }, def);
  approx(ice.elementMultiplier, 4);
  approx(ice.totalDamage, 100);

  // Immunity 1 (even with minDamage) => 0 damage
  const arcane = resolveDamage({ amount: 100, element: 'arcane', minDamage: 5 }, def);
  assert.equal(arcane.elementMultiplier, 0);
  assert.equal(arcane.totalDamage, 0);

  // Resistance > 1 clamped to 1 => 0 damage (never heals via negative damage)
  const poison = resolveDamage({ amount: 100, element: 'poison' }, def);
  assert.equal(poison.elementMultiplier, 0);
  assert.equal(poison.totalDamage, 0);

  // Unknown element and NaN resistance safely default to 1x
  assert.equal(resolveDamage({ amount: 40, element: 'lightning' }, def).totalDamage, 40);
  assert.equal(resolveDamage({ amount: 40, element: 'corrupt' }, def).totalDamage, 40);
});

test('5. shield absorption, shieldMultiplier carry-over math, and ignoreShield', () => {
  // Partial shield break (1x)
  const break1x = resolveDamage({ amount: 50 }, { shield: 30 });
  assert.equal(break1x.shieldDamage, 30);
  assert.equal(break1x.shieldRemaining, 0);
  assert.equal(break1x.hpDamage, 20);

  // Bonus vs shield (2x): 50 base * 2 = 100 shield dmg; shield=60 breaks consuming 30 base -> 20 leftover hpDamage
  const emp = resolveDamage({ amount: 50, shieldMultiplier: 2 }, { shield: 60 });
  approx(emp.shieldDamage, 60);
  approx(emp.shieldRemaining, 0);
  approx(emp.hpDamage, 20);

  // Bonus vs shield fully absorbed: 50 base * 2 = 100 <= 120 -> 0 hpDamage, 20 shieldRemaining
  const empAbsorbed = resolveDamage({ amount: 50, shieldMultiplier: 2 }, { shield: 120 });
  approx(empAbsorbed.shieldDamage, 100);
  approx(empAbsorbed.shieldRemaining, 20);
  approx(empAbsorbed.hpDamage, 0);

  // Resisted by shield (0.5x): 50 base * 0.5 = 25; shield=20 consumes 40 base -> 10 leftover hpDamage
  const halfShield = resolveDamage({ amount: 50, shieldMultiplier: 0.5 }, { shield: 20 });
  approx(halfShield.shieldDamage, 20);
  approx(halfShield.shieldRemaining, 0);
  approx(halfShield.hpDamage, 10);

  // ignoreShield bypasses shield completely
  const bypass = resolveDamage({ amount: 45, ignoreShield: true }, { shield: 100 });
  assert.equal(bypass.shieldDamage, 0);
  assert.equal(bypass.shieldRemaining, 100);
  assert.equal(bypass.hpDamage, 45);
});

test('6. knockback normalization (dir vs source->target), resistance, and zero-damage impulse', () => {
  // Explicit (dirX, dirY) normalized via normalizeSafe2D
  const fromDir = resolveDamage({ amount: 10, knockback: 20, dirX: 3, dirY: 4 }, { knockbackResistance: 0.25 });
  approx(fromDir.knockbackMagnitude, 15);
  approx(fromDir.knockbackX, 9);
  approx(fromDir.knockbackY, 12);

  // Fallback to (target - source)
  const fromPos = resolveDamage({ amount: 0, knockback: 10, sourceX: 2, sourceY: 5, targetX: 2, targetY: 15 });
  approx(fromPos.knockbackMagnitude, 10);
  approx(fromPos.knockbackX, 0);
  approx(fromPos.knockbackY, 10);
  assert.equal(fromPos.totalDamage, 0);

  // Zero / NaN direction is NaN-safe
  const degenerate = resolveDamage({ amount: 10, knockback: 10, sourceX: 5, sourceY: 5, targetX: 5, targetY: 5 });
  assert.equal(degenerate.knockbackX, 0);
  assert.equal(degenerate.knockbackY, 0);
  approx(degenerate.knockbackMagnitude, 10);

  // 100% knockbackResistance zeroes impulse
  const immovable = resolveDamage({ amount: 10, knockback: 50, dirX: 1, dirY: 0 }, { knockbackResistance: 1.5 });
  assert.equal(immovable.knockbackMagnitude, 0);
  assert.equal(immovable.knockbackX, 0);
});

test('7. createHealthPool lifecycle: damage, i-frames, regen delay, time-splitting, heal/shield, max scaling, revive', () => {
  const cfg: HealthPoolConfig = {
    maxHp: 100,
    maxShield: 50,
    iFramesSec: 0.5,
    regenPerSec: 10,
    shieldRegenPerSec: 20,
    regenDelaySec: 1.0,
    defense: { armor: 0, resistances: { fire: 0.5 } },
  };
  const pool: HealthPool = createHealthPool(cfg);
  const s0: HealthPoolState = pool.state;
  assert.equal(s0.hp, 100);
  assert.equal(s0.shield, 50);
  assert.equal(s0.hpRatio, 1);
  assert.equal(s0.shieldRatio, 1);
  assert.equal(s0.alive, true);
  assert.equal(s0.invulnerable, false);

  // First hit: 140 fire * 0.5 resist = 70 -> breaks 50 shield + 20 HP, grants 0.5s i-frames & 1.0s regen delay
  const hit1: HealthDamageResult = pool.damage({ amount: 140, element: 'fire' });
  approx(hit1.totalDamage, 70);
  approx(hit1.shieldDamage, 50);
  approx(hit1.hpDamage, 20);
  approx(hit1.hpRemaining, 80);
  assert.equal(hit1.killed, false);
  assert.equal(hit1.overkill, 0);
  assert.equal(pool.state.invulnerable, true);
  approx(pool.state.iFramesRemaining, 0.5);
  approx(pool.state.regenDelayRemaining, 1.0);

  // Follow-up hit during i-frames is blocked
  const blocked = pool.damage({ amount: 999 });
  assert.equal(blocked.blockedByIFrames, true);
  assert.equal(pool.state.hp, 80);

  // Invalid dt values are safe no-ops
  for (const bad of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
    pool.step(bad);
  }
  approx(pool.state.iFramesRemaining, 0.5);

  // Step 0.5s: i-frames expire, still 0.5s regen delay left -> no regen yet
  pool.step(0.5);
  assert.equal(pool.state.invulnerable, false);
  approx(pool.state.regenDelayRemaining, 0.5);
  assert.equal(pool.state.hp, 80);
  assert.equal(pool.state.shield, 0);

  // Step 1.0s (crosses remaining 0.5s delay + 0.5s regen): +5 HP (85), +10 shield (10)
  pool.step(1.0);
  approx(pool.state.regenDelayRemaining, 0);
  approx(pool.state.hp, 85);
  approx(pool.state.shield, 10);

  // Verify exact time-splitting equivalence on a parallel pool
  const splitPool = createHealthPool(cfg);
  splitPool.damage({ amount: 140, element: 'fire' });
  for (let i = 0; i < 15; i++) splitPool.step(0.1);
  approx(splitPool.state.hp, pool.state.hp);
  approx(splitPool.state.shield, pool.state.shield);

  // Heal & addShield respect caps and return actual deltas
  approx(pool.heal(50), 15);
  assert.equal(pool.state.hp, 100);
  approx(pool.addShield(100), 40);
  assert.equal(pool.state.shield, 50);

  // setMaxHp & setMaxShield (scaled vs unscaled)
  pool.damage({ amount: 50, ignoreShield: true }); // hp 50/100
  pool.setMaxHp(200, true); // scaled -> 100/200
  approx(pool.state.hp, 100);
  assert.equal(pool.state.maxHp, 200);
  pool.setMaxHp(60, false); // unscaled clamp -> 60/60
  approx(pool.state.hp, 60);
  pool.setMaxShield(20, false);
  approx(pool.state.shield, 20);

  // Lethal hit reports killed & overkill; dead pool does not regen or heal
  pool.setIFrames(0);
  const lethal = pool.damage({ amount: 100, ignoreShield: true });
  assert.equal(lethal.killed, true);
  assert.equal(lethal.hpRemaining, 0);
  approx(lethal.overkill, 40);
  assert.equal(pool.state.alive, false);
  assert.equal(pool.heal(50), 0);
  assert.equal(pool.addShield(50), 0);
  pool.step(10);
  assert.equal(pool.state.hp, 0);

  // Revive brings unit back cleanly
  pool.revive(30, 10);
  assert.equal(pool.state.alive, true);
  assert.equal(pool.state.hp, 30);
  assert.equal(pool.state.shield, 10);
});

test('8. snapshot / restore JSON determinism, corruption sanitization, and reset', () => {
  const pool = createHealthPool({
    maxHp: 120,
    hp: 90,
    maxShield: 40,
    shield: 25,
    iFramesSec: 0.4,
    regenPerSec: 6,
    shieldRegenPerSec: 8,
    regenDelaySec: 1.5,
  });

  const rng1 = createRng(777);
  const rng2 = createRng(777);
  pool.damage({ amount: 35, critChance: 0.5 }, undefined, rng1);
  pool.step(0.6);

  const snap: HealthPoolSnapshot = pool.snapshot();
  const roundTripped = JSON.parse(JSON.stringify(snap)) as HealthPoolSnapshot;
  assert.deepEqual(roundTripped, snap);

  // Restore into clone and verify identical future evolution
  const clone = createHealthPool({
    maxHp: 120,
    maxShield: 40,
    iFramesSec: 0.4,
    regenPerSec: 6,
    shieldRegenPerSec: 8,
    regenDelaySec: 1.5,
  });
  clone.restore(roundTripped);
  assert.deepEqual(clone.snapshot(), pool.snapshot());

  // Sync rng2 to rng1 (one roll consumed above)
  resolveDamage({ amount: 35, critChance: 0.5 }, undefined, rng2);

  const pkt: DamagePacket = { amount: 22, critChance: 0.4, armorPenFlat: 5 };
  pool.step(1.2);
  clone.step(1.2);
  assert.deepEqual(pool.damage(pkt, { armor: 30 }, rng1), clone.damage(pkt, { armor: 30 }, rng2));
  assert.deepEqual(pool.snapshot(), clone.snapshot());

  // Sanitize corrupted snapshot values
  clone.restore({
    hp: 999,
    maxHp: -10,
    shield: -5,
    maxShield: Number.NaN,
    iFramesRemaining: Number.NEGATIVE_INFINITY,
    regenDelayRemaining: -2,
    regenPerSec: Number.NaN,
    shieldRegenPerSec: -4,
  });
  const clean = clone.snapshot();
  assert.equal(clean.maxHp, 120);
  assert.equal(clean.hp, 120);
  assert.equal(clean.maxShield, 0);
  assert.equal(clean.shield, 0);
  assert.equal(clean.iFramesRemaining, 0);
  assert.equal(clean.regenDelayRemaining, 0);
  assert.equal(clean.regenPerSec, 0);
  assert.equal(clean.shieldRegenPerSec, 0);

  // reset restores initial config values
  pool.reset();
  assert.equal(pool.state.maxHp, 120);
  assert.equal(pool.state.hp, 90);
  assert.equal(pool.state.maxShield, 40);
  assert.equal(pool.state.shield, 25);
  assert.equal(pool.state.iFramesRemaining, 0);
  assert.equal(pool.state.regenDelayRemaining, 0);
});
