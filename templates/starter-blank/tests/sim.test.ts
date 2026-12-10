import assert from 'node:assert/strict';
import test from 'node:test';
import { runHeadlessSimulation } from '@engine';
import { cartridge } from '../src/cartridge.ts';

test('starter-blank simulation is deterministic and advances cleanly with bot', () => {
  const a = runHeadlessSimulation(cartridge, { steps: 180, seed: 7, useBot: true });
  const b = runHeadlessSimulation(cartridge, { steps: 180, seed: 7, useBot: true });
  assert.deepEqual(a.finalSnapshot, b.finalSnapshot);
  assert.ok(a.finalSnapshot.score > 0);
  assert.equal(a.warnings.length, 0);
});
