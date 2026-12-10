import assert from 'node:assert/strict';
import test from 'node:test';
import { runHeadlessSimulation } from '@engine';
import { cartridge } from '../src/cartridge.ts';

test('starter-canvas2d simulation is deterministic and bot clears tiles cleanly', () => {
  const a = runHeadlessSimulation(cartridge, { steps: 300, seed: 11, useBot: true });
  const b = runHeadlessSimulation(cartridge, { steps: 300, seed: 11, useBot: true });
  assert.deepEqual(a.finalSnapshot, b.finalSnapshot);
  assert.ok(a.finalSnapshot.score > 0, 'Expected bot to harvest tiles and score points');
  assert.equal(a.warnings.length, 0);
});
