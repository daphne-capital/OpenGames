import assert from 'node:assert/strict';
import test from 'node:test';

import {
  assertFinite,
  guardEntity,
  OpenGamesDiagnosticError,
  validateCartridge,
} from './diagnostics.ts';
import {
  buildTextSnapshot,
  createHeadlessRunner,
  runHeadlessSimulation,
} from './harness-bridge.ts';
import { createJuice } from './juice.ts';
import { findPathGrid, findPathHex, bfsReachable } from './pathfinding.ts';
import { createDeck, draftWeightedUnique } from './deck.ts';
import { createFsm, easeOutBack, springStep } from './fsm.ts';
import { createTweenManager, EASINGS } from './tween.ts';
import { createDialogueRunner } from './dialogue.ts';
import { createTurnQueue } from './turn-queue.ts';
import { createBotInputAdapter } from '../input/input-manager.ts';
import {
  clamp,
  damp,
  dist2D,
  dist3D,
  lerp,
  normalizeSafe2D,
  normalizeSafe3D,
  smoothstep,
  wrapAngle,
} from './math.ts';
import { EventQueue, Pool } from './pool.ts';
import { ContentRegistry } from './registry.ts';
import { createRng } from './rng.ts';
import { createSaveStore, type StorageLike } from './save.ts';
import { SpatialHash2D, SpatialHash3D } from './spatial-hash.ts';
import type { GameCartridge } from './types.ts';

test('createRng is deterministic and noise2D stays in [-1, 1] without mutating stream', () => {
  const a = createRng(1337);
  const b = createRng(1337);
  const seqA = [a.next(), a.range(-5, 5), a.int(1, 10), a.angle(), a.sign()];
  const noiseSample = a.noise2D(3.25, -1.75);
  assert.ok(noiseSample >= -1 && noiseSample <= 1);
  assert.equal(noiseSample, b.noise2D(3.25, -1.75));
  const seqB = [b.next(), b.range(-5, 5), b.int(1, 10), b.angle(), b.sign()];
  assert.deepEqual(seqA, seqB);
  assert.equal(a.next(), b.next());

  const picked = a.weighted([
    { item: 'rare', weight: 0 },
    { item: 'common', weight: 10 },
  ]);
  assert.equal(picked, 'common');
  assert.equal(a.shuffle([1, 2, 3, 4]).length, 4);
});

test('math utilities and normalizeSafe2D/3D never emit NaN', () => {
  const zero2 = normalizeSafe2D(0, 0);
  assert.deepEqual(zero2, { x: 0, y: 0, len: 0 });
  assert.ok(!Number.isNaN(zero2.x) && !Number.isNaN(zero2.y));

  const zero3 = normalizeSafe3D(0, 0, 0);
  assert.deepEqual(zero3, { x: 0, y: 0, z: 0, len: 0 });

  const unit2 = normalizeSafe2D(3, 4);
  assert.equal(unit2.len, 5);
  assert.ok(Math.abs(unit2.x - 0.6) < 1e-9 && Math.abs(unit2.y - 0.8) < 1e-9);

  assert.equal(clamp(15, 0, 10), 10);
  assert.equal(lerp(10, 20, 0.5), 15);
  assert.ok(damp(0, 10, 8, 0.1) > 0);
  assert.equal(smoothstep(5, 5, 5), 1);
  assert.ok(Math.abs(wrapAngle(Math.PI * 3)) <= Math.PI);
  assert.equal(dist2D(0, 0, 3, 4), 5);
  assert.equal(dist3D(0, 0, 0, 2, 3, 6), 7);
});

test('diagnostics guardEntity and validateCartridge emit copy-pasteable suggestedFix', () => {
  assert.equal(assertFinite(42, 'speed'), 42);
  assert.throws(
    () => guardEntity({ id: 'hero', x: 10, y: 20, vx: Number.NaN }),
    (err: unknown) => {
      assert.ok(err instanceof OpenGamesDiagnosticError);
      assert.equal(err.entityId, 'hero');
      assert.equal(err.field, 'vx');
      assert.match(err.suggestedFix, /normalizeSafe2D/);
      assert.match(err.suggestedFix, /normalizeSafe3D/);
      assert.match(err.docRef, /docs\/API\.md/);
      assert.equal(err.toJSON().code, 'ENTITY_NON_FINITE_COORDINATE');
      return true;
    },
  );

  assert.throws(
    () => validateCartridge({ meta: { id: '', title: 'Bad', mode: '2d' } }),
    OpenGamesDiagnosticError,
  );
});

test('Pool, EventQueue, SpatialHash2D/3D, ContentRegistry, SaveStore, and Juice', () => {
  let allocations = 0;
  const pool = new Pool(4, () => {
    allocations += 1;
    return { id: allocations, ttl: 0 };
  });
  assert.equal(allocations, 4);
  const p1 = pool.acquire();
  const p2 = pool.acquire();
  p1.ttl = 0;
  p2.ttl = 5;
  pool.forEachActive((item) => {
    if (item.ttl <= 0) pool.release(item);
  });
  assert.equal(pool.activeCount, 1);
  assert.equal(allocations, 4);
  pool.releaseAll();
  assert.equal(pool.activeCount, 0);

  const eq = new EventQueue<string>();
  eq.emit('coin');
  eq.emit('jump');
  assert.deepEqual(eq.drain(), ['coin', 'jump']);
  assert.deepEqual(eq.drain(), []);

  const hash2 = new SpatialHash2D<string>(32);
  hash2.insert('boss', 30, 30, 12);
  assert.deepEqual(hash2.query(32, 32, 8), ['boss']);
  const hash3 = new SpatialHash3D<string>(32);
  hash3.insert('orb', 10, 10, 10, 25);
  assert.deepEqual(hash3.query(20, 20, 20, 5), ['orb']);

  const reg = new ContentRegistry<{ readonly id: string; readonly hp: number }>('enemy');
  reg.register({ id: 'slime', hp: 10 });
  assert.equal(reg.has('slime'), true);
  assert.equal(reg.get('slime').hp, 10);
  assert.equal(reg.all().length, 1);
  assert.throws(() => reg.register({ id: 'slime', hp: 20 }), OpenGamesDiagnosticError);
  assert.throws(() => reg.get('dragon'), OpenGamesDiagnosticError);

  const backing = new Map<string, string>();
  const mockStorage: StorageLike = {
    getItem: (k) => backing.get(k) ?? null,
    setItem: (k, v) => {
      backing.set(k, v);
    },
    removeItem: (k) => {
      backing.delete(k);
    },
  };
  backing.set('demo.save.v1', '{corrupted-json');
  const saveV1 = createSaveStore({
    gameId: 'demo',
    version: 1,
    defaults: { best: 0 },
    storage: mockStorage,
  });
  assert.deepEqual(saveV1.load(), { best: 0 });
  saveV1.save({ best: 99 });
  const saveV2 = createSaveStore({
    gameId: 'demo',
    version: 2,
    defaults: { best: 0, stars: 0 },
    storage: mockStorage,
    migrate: (old) => ({ best: (old as { best: number }).best, stars: 3 }),
  });
  assert.deepEqual(saveV2.load(), { best: 99, stars: 3 });

  const juice = createJuice({ seed: 7 });
  juice.hitstop(30);
  assert.equal(juice.consumeHitstop(0.016), true);
  juice.shake(0.8);
  juice.flash('p1', 0xff0000, 100);
  juice.squash('p1', 1.3, 0.7, 100);
  juice.stepVisuals(0.016);
  const shake = juice.getShakeOffset();
  assert.ok(shake.x !== 0 || shake.y !== 0);
  assert.ok(juice.getEntityModifier('p1').flashMix > 0);
  const quietJuice = createJuice({ reducedMotion: true });
  quietJuice.shake(1);
  assert.deepEqual(quietJuice.getShakeOffset(), { x: 0, y: 0, angle: 0 });

  // Tone juiceScale scaling: calmer tones reduce shake amplitude proportionally
  const softJuice = createJuice({ seed: 7, scale: 0.65 });
  const punchyJuice = createJuice({ seed: 7, scale: 1.2 });
  softJuice.shake(0.8);
  punchyJuice.shake(0.8);
  softJuice.stepVisuals(0.016);
  punchyJuice.stepVisuals(0.016);
  const softMag = Math.hypot(softJuice.getShakeOffset().x, softJuice.getShakeOffset().y);
  const punchyMag = Math.hypot(punchyJuice.getShakeOffset().x, punchyJuice.getShakeOffset().y);
  assert.ok(softMag > 0 && punchyMag > softMag * 1.5, `Expected punchy shake (${punchyMag}) > soft (${softMag})`);
});

test('buildTextSnapshot produces 24x12 asciiMinimap, priority tokens, and warnings', () => {
  const snap = buildTextSnapshot({
    gameId: 'arena',
    tick: 10,
    time: 0.166,
    seed: 1,
    stuckTicks: 185,
    inspection: {
      score: 50,
      bounds: { minX: 0, maxX: 240, minY: 0, maxY: 120, plane: 'xy' },
      entities: [
        { id: 'wall', tag: 'solid', x: 15, y: 15 },
        { id: 'enemy', tag: 'enemy', x: 15, y: 15 },
        { id: 'p1', tag: 'player', x: 15, y: 15 },
        { id: 'goal', tag: 'goal', x: 235, y: 115 },
      ],
    },
  });

  assert.equal(snap.asciiMinimap.length, 12);
  for (const row of snap.asciiMinimap) {
    assert.equal(row.length, 24);
  }
  assert.equal(snap.asciiMinimap[1]![1], 'P');
  assert.equal(snap.asciiMinimap[11]![23], 'G');
  assert.ok(snap.warnings.includes('PLAYER_STUCK_180_TICKS'));
});

test('runHeadlessSimulation determinism: 60 steps matches 2 x 30 steps identically', () => {
  interface SimWorld {
    x: number;
    y: number;
    score: number;
  }
  const cart: GameCartridge<SimWorld, 'boost', string> = {
    meta: { id: 'det-sim', title: 'Det Sim', mode: '2d', tickRate: 60 },
    actions: { boost: { keys: ['Space'] } },
    createWorld: ({ rng }) => ({ x: rng.range(10, 50), y: 20, score: 0 }),
    botInput: (_w, out, { rng, tick }) => {
      out.setMove(rng.range(-1, 1), rng.range(-1, 1));
      if (tick % 10 === 0) out.tap('boost');
    },
    stepWorld: (w, input, ctx) => {
      const mult = input.pressed('boost') ? 4 : 1;
      w.x += (input.moveX * 60 * mult + ctx.rng.range(-2, 2)) * ctx.dt;
      w.y += input.moveY * 60 * ctx.dt;
      if (input.pressed('boost')) {
        w.score += 10;
        ctx.emit(`boost@${ctx.tick}`);
      }
    },
    inspect: (w) => ({
      score: w.score,
      bounds: { minX: -200, maxX: 200, minY: -200, maxY: 200 },
      entities: [{ id: 'p', tag: 'player', x: w.x, y: w.y }],
    }),
  };

  const full60 = runHeadlessSimulation(cart, { steps: 60, seed: 2026, useBot: true, fuzz: true });
  const splitRunner = createHeadlessRunner(cart, { seed: 2026, useBot: true, fuzz: true });
  splitRunner.stepTicks(30);
  splitRunner.stepTicks(30);
  const split60 = splitRunner.summary();

  assert.equal(full60.ticksRun, 60);
  assert.equal(full60.eventsCount, split60.eventsCount);
  assert.deepEqual(full60.finalSnapshot, split60.finalSnapshot);
});

test('Phase 1-2 primitives: pathfinding, deck, FSM/spring, turn-queue, and rich pointer/wheel input', () => {
  // Grid A* + BFS reachability
  const wall = new Set(['2,0', '2,1', '2,2']);
  const path = findPathGrid({ x: 0, y: 1 }, { x: 4, y: 1 }, {
    width: 5,
    height: 4,
    isWalkable: (x, y) => !wall.has(`${x},${y}`),
  });
  assert.ok(path !== null && path.length > 5);
  assert.deepEqual(path[0], { x: 0, y: 1 });
  assert.deepEqual(path[path.length - 1], { x: 4, y: 1 });
  const reach = bfsReachable({ x: 0, y: 0 }, 2, { width: 5, height: 5, isWalkable: () => true });
  assert.ok(reach.some((c) => c.x === 2 && c.y === 0) && !reach.some((c) => c.x === 3 && c.y === 0));

  // Hex A*
  const hexPath = findPathHex({ q: 0, r: 0 }, { q: 2, r: -1 }, {
    isWalkable: (q, r) => !(q === 1 && r === 0) && Math.abs(q) <= 3 && Math.abs(r) <= 3,
  });
  assert.ok(hexPath !== null && hexPath[0]!.q === 0 && hexPath[hexPath.length - 1]!.q === 2);

  // Deck + weighted unique draft
  const rng = createRng(99);
  const deck = createDeck(['strike', 'defend', 'spark', 'mend'], rng);
  const hand1 = deck.draw(3, rng);
  assert.equal(hand1.length, 3);
  deck.discardHand();
  const hand2 = deck.draw(3, rng);
  assert.equal(hand2.length, 3);
  assert.equal(deck.totalCount(), 4);
  const draft = draftWeightedUnique(
    [{ item: 'a', weight: 3 }, { item: 'b', weight: 2 }, { item: 'c', weight: 1 }],
    2,
    rng,
  );
  assert.equal(draft.length, 2);
  assert.notEqual(draft[0], draft[1]);

  // FSM + easing + spring
  const fsm = createFsm<'idle' | 'windup' | 'strike'>('idle', {
    idle: { onStep: (_c, _dt, t) => (t >= 0.2 ? 'windup' : undefined) },
    windup: { onStep: (_c, _dt, t) => (t >= 0.5 ? 'strike' : undefined) },
  });
  fsm.step(0.25, undefined);
  assert.equal(fsm.state, 'windup');
  fsm.step(0.55, undefined);
  assert.equal(fsm.state, 'strike');
  assert.ok(easeOutBack(0.7) > 1);
  const sp = springStep({ value: 0, velocity: 0 }, 10, 0.016);
  assert.ok(sp.value > 0 && sp.velocity > 0);

  // TurnQueue
  const tq = createTurnQueue([{ id: 'fast', speed: 20 }, { id: 'slow', speed: 10 }]);
  const preview = tq.peekOrder(3);
  assert.deepEqual(preview, ['fast', 'fast', 'slow']);
  assert.equal(tq.nextTurn(), 'fast');
  assert.equal(tq.nextTurn(), 'fast');
  assert.equal(tq.nextTurn(), 'slow');

  // Rich pointer release, drag, secondary button, and wheel on bot input adapter
  const bot = createBotInputAdapter({ act: { keys: ['Space'] } });
  bot.beginTick();
  bot.setPointer(0, 0, true);
  bot.setSecondaryPointer?.(true);
  bot.setWheel?.(120);
  const s1 = bot.commitTick(1000, 500);
  assert.equal(s1.pointerPressed, true);
  assert.equal(s1.secondaryPressed, true);
  assert.equal(s1.wheelDelta, 120);
  assert.equal(s1.dragStartX, 500);

  bot.beginTick();
  bot.setPointer(0.5, 0, false);
  bot.setSecondaryPointer?.(false);
  const s2 = bot.commitTick(1000, 500);
  assert.equal(s2.pointerReleased, true);
  assert.equal(s2.secondaryReleased, true);
  assert.equal(s2.pointerDeltaX, 250);
  assert.equal(s2.wheelDelta, 0);
});

test('TweenManager and DialogueRunner operate deterministically with SaveStore snapshots', () => {
  // TweenManager: easing, delay, sequence, and cancel-by-tag
  const tweens = createTweenManager();
  let val = 0;
  let seqHits = 0;
  tweens.to(0, 100, 0.5, (v) => { val = v; }, { ease: 'cubicOut', tag: 'move' });
  tweens.sequence([
    { durationSec: 0.25, onComplete: () => { seqHits += 1; } },
    { from: 10, to: 20, durationSec: 0.25, onUpdate: (v) => { if (v >= 20) seqHits += 10; } },
  ], 'seq');
  assert.equal(tweens.activeCount, 3);
  tweens.step(0.25);
  assert.ok(val > 50 && val < 100);
  assert.equal(seqHits, 1);
  tweens.step(0.25);
  assert.equal(val, 100);
  assert.equal(seqHits, 11);
  assert.equal(tweens.activeCount, 0);
  assert.equal(EASINGS.bounceOut(1), 1);
  assert.equal(EASINGS.elasticOut(0), 0);
  tweens.delay(1, () => { seqHits += 99; }, 'cancel-me');
  tweens.cancel('cancel-me');
  tweens.step(2);
  assert.equal(seqHits, 11);

  // DialogueRunner: conditional choices, flag mutations, snapshot/restore
  const dlg = createDialogueRunner({
    start: 'intro',
    nodes: {
      intro: { id: 'intro', speaker: 'Archivist', text: 'Inspect the seal?', next: 'choice' },
      choice: {
        id: 'choice',
        speaker: 'Archivist',
        text: 'Choose your lead.',
        choices: [
          { label: 'Secret Key', next: 'secret', requireFlags: { hasKey: true } },
          { label: 'Inspect Ledger', next: 'ledger', setFlags: { inspected: true } },
        ],
      },
      ledger: { id: 'ledger', text: 'Found a hidden key.', onEnterFlags: { hasKey: true }, next: 'choice' },
      secret: { id: 'secret', text: 'Vault unlocked!', next: null },
    },
  });
  assert.equal(dlg.current()?.id, 'intro');
  dlg.advance();
  assert.equal(dlg.current()?.id, 'choice');
  assert.equal(dlg.availableChoices().length, 1);
  dlg.choose(0);
  assert.equal(dlg.current()?.id, 'ledger');
  assert.equal(dlg.getFlag('hasKey'), true);
  const snap = dlg.snapshot();
  dlg.advance();
  assert.equal(dlg.availableChoices().length, 2);
  dlg.choose(0);
  assert.equal(dlg.current()?.id, 'secret');
  dlg.advance();
  assert.equal(dlg.isEnded, true);
  dlg.restore(snap);
  assert.equal(dlg.current()?.id, 'ledger');
  assert.equal(dlg.isEnded, false);
});
