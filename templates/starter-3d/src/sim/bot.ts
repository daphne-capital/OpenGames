import { dist2D, normalizeSafe2D, type MutableBotInput } from '@engine';
import type { StarterAction, StarterWorld3D } from './world.ts';

export function runStarterBot3D(
  w: StarterWorld3D,
  out: MutableBotInput<StarterAction>,
  skill = 0.85,
): void {
  if (w.galleryScene !== null) {
    return;
  }

  const s = Math.max(0.15, Math.min(1, skill));
  let bestX = 0;
  let bestZ = 0;
  let bestDist = Infinity;
  for (const o of w.orbs) {
    if (!o.active) continue;
    const d = dist2D(w.px, w.pz, o.x, o.z);
    if (d < bestDist) {
      bestDist = d;
      bestX = o.x;
      bestZ = o.z;
    }
  }

  let steerX = bestX - w.px;
  let steerZ = bestZ - w.pz;

  const avoidPad = 2.2 + s * 2.8;
  const avoidWeight = 6 + s * 9.5;
  for (const h of w.hazards) {
    const d = dist2D(w.px, w.pz, h.x, h.z);
    if (d < h.radius + avoidPad && d > 0.001) {
      const away = normalizeSafe2D(w.px - h.x, w.pz - h.z);
      steerX += away.x * avoidWeight;
      steerZ += away.y * avoidWeight;
    }
  }

  const move = normalizeSafe2D(steerX, steerZ);
  const speedScale = 0.45 + s * 0.55;
  out.setMove(move.x * speedScale, move.y * speedScale);
  if (s >= 0.45 && bestDist > 10 && w.boostCooldown <= 0) {
    out.tap('boost');
  }
}
