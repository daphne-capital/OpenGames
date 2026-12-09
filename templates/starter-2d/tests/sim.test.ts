import assert from 'node:assert/strict';
import test from 'node:test';
import { runHeadlessSimulation } from '@engine';
import { cartridge } from '../src/cartridge.ts';

test('starter-2d deterministic simulation and bot progress', () => {
  const runA = runHeadlessSimulation(cartridge, { steps: 600, seed: 42, useBot: true });
  const runB = runHeadlessSimulation(cartridge, { steps: 600, seed: 42, useBot: true });
  assert.equal(runA.finalSnapshot.score, runB.finalSnapshot.score);
  assert.ok(runA.finalSnapshot.score > 0, 'bot should score points within 10s');
  assert.equal(runA.warnings.length, 0);
});

test('starter-2d gallery scene showcases hero, enemy, and pickup cleanly', () => {
  const galleryRun = runHeadlessSimulation(cartridge, { steps: 120, seed: 7, scene: 'gallery' });
  const tags = new Set(galleryRun.finalSnapshot.entities.map((e) => e.tag));
  assert.ok(tags.has('player'), 'gallery scene includes isolated hero');
  assert.ok(tags.has('hazard'), 'gallery scene includes isolated enemy drone');
  assert.ok(tags.has('pickup'), 'gallery scene includes isolated pickup core');
  assert.equal(galleryRun.finalSnapshot.mode, 'playing');
});
