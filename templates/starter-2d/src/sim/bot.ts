import { dist2D, normalizeSafe2D, type MutableBotInput } from '@engine';
import type { Starter2DAction, StarterWorld2D } from './world.ts';

export function runStarterBot2D(
  w: StarterWorld2D,
  out: MutableBotInput<Starter2DAction>,
  skill = 0.85,
): void {
  const s = Math.max(0.15, Math.min(1, skill));
  let tx = w.px;
  let ty = w.py;
  let best = Infinity;
  for (const o of w.orbs) {
    if (!o.active) continue;
    const d = dist2D(w.px, w.py, o.x, o.y);
    if (d < best) {
      best = d;
      tx = o.x;
      ty = o.y;
    }
  }

  let sx = tx - w.px;
  let sy = ty - w.py;

  const avoidRadius = 70 + s * 55;
  const avoidWeight = 110 + s * 175;
  for (const d of w.drones) {
    const dist = dist2D(w.px, w.py, d.x, d.y);
    if (dist < avoidRadius && dist > 0.01) {
      const away = normalizeSafe2D(w.px - d.x, w.py - d.y);
      sx += away.x * avoidWeight;
      sy += away.y * avoidWeight;
    }
  }

  const move = normalizeSafe2D(sx, sy);
  const speedScale = 0.45 + s * 0.55;
  out.setMove(move.x * speedScale, move.y * speedScale);
  if (s >= 0.45 && best > 180 && w.dashCd <= 0) out.tap('dash');
}
