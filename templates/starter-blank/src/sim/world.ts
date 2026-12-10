import type { InputSnapshot, SimInitContext, SimTickContext, WorldInspection } from '@engine';

export type BlankAction = 'primary' | 'secondary' | 'left' | 'right' | 'up' | 'down';
export type BlankEvent = { readonly kind: 'act'; readonly score: number };

export interface BlankWorld {
  readonly galleryMode: boolean;
  score: number;
  stage: number;
  elapsed: number;
  focusX: number;
  focusY: number;
  pulse: number;
  actCd: number;
}

export const STAGE_W = 960;
export const STAGE_H = 540;

export function createBlankWorld(ctx: SimInitContext): BlankWorld {
  const galleryMode = Boolean(ctx.scene && (ctx.scene === 'gallery' || ctx.scene.startsWith('gallery:')));
  return {
    galleryMode,
    score: galleryMode ? 100 : 0,
    stage: 1,
    elapsed: 0,
    focusX: STAGE_W * 0.5,
    focusY: STAGE_H * 0.5,
    pulse: 0,
    actCd: 0,
  };
}

export function stepBlankWorld(
  w: BlankWorld,
  input: InputSnapshot<BlankAction>,
  ctx: SimTickContext<BlankEvent>,
): void {
  w.elapsed += ctx.dt;
  if (w.pulse > 0) w.pulse = Math.max(0, w.pulse - ctx.dt * 2.5);
  if (w.actCd > 0) w.actCd = Math.max(0, w.actCd - ctx.dt);
  if (w.galleryMode) return;

  const mx = input.moveX || input.axis('left', 'right');
  const my = input.moveY || input.axis('up', 'down');
  if (mx !== 0 || my !== 0) {
    w.focusX = Math.max(80, Math.min(STAGE_W - 80, w.focusX + mx * 260 * ctx.dt));
    w.focusY = Math.max(80, Math.min(STAGE_H - 80, w.focusY + my * 260 * ctx.dt));
  }
  if (input.pointerPressed || (input.pressed('primary', 2) && w.actCd <= 0)) {
    if (input.pointerPressed) {
      w.focusX = Math.max(80, Math.min(STAGE_W - 80, (input.pointerNormX * 0.5 + 0.5) * STAGE_W));
      w.focusY = Math.max(80, Math.min(STAGE_H - 80, (input.pointerNormY * 0.5 + 0.5) * STAGE_H));
    }
    w.score += 10;
    w.stage = 1 + Math.floor(w.score / 50);
    w.pulse = 1;
    w.actCd = 0.25;
    ctx.emit({ kind: 'act', score: w.score });
  }
}

export function inspectBlankWorld(w: BlankWorld): WorldInspection {
  return {
    score: w.score,
    level: w.stage,
    objective: w.galleryMode ? 'Asset Showcase' : 'Replace BlankWorld with your custom game simulation',
    outcome: 'playing',
    bounds: { minX: 0, maxX: STAGE_W, minY: 0, maxY: STAGE_H, plane: 'xy' },
    hud: { STAGE: w.stage },
    entities: [
      { id: 'focal', tag: 'prop', x: w.focusX, y: w.focusY, w: 80, h: 80 },
    ],
  };
}
