import { dist2D, normalizeSafe2D, type MutableBotInput } from '@engine';
import type { Starter2DAction, StarterWorld2D } from './world.ts';

export function runStarterBot2D(w: StarterWorld2D, out: MutableBotInput<Starter2DAction>): void {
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

  for (const d of w.drones) {
    const dist = dist2D(w.px, w.py, d.x, d.y);
    if (dist < 115 && dist > 0.01) {
      const away = normalizeSafe2D(w.px - d.x, w.py - d.y);
      sx += away.x * 260;
      sy += away.y * 260;
    }
  }

  const move = normalizeSafe2D(sx, sy);
  out.setMove(move.x, move.y);
  if (best > 180 && w.dashCd <= 0) out.tap('dash');
}
