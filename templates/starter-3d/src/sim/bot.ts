import { dist2D, normalizeSafe2D, type MutableBotInput } from '@engine';
import type { StarterAction, StarterWorld3D } from './world.ts';

export function runStarterBot3D(w: StarterWorld3D, out: MutableBotInput<StarterAction>): void {
  if (w.galleryScene !== null) {
    return;
  }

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

  for (const h of w.hazards) {
    const d = dist2D(w.px, w.pz, h.x, h.z);
    if (d < h.radius + 4.5 && d > 0.001) {
      const away = normalizeSafe2D(w.px - h.x, w.pz - h.z);
      steerX += away.x * 14;
      steerZ += away.y * 14;
    }
  }

  const move = normalizeSafe2D(steerX, steerZ);
  out.setMove(move.x, move.y);
  if (bestDist > 10 && w.boostCooldown <= 0) {
    out.tap('boost');
  }
}
