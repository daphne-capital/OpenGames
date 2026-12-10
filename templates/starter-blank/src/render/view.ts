import type { GameMeta, RenderFrameContext } from '@engine';
import { createStageCanvas2D, type StageCanvas2D } from '@engine/2d';
import { STAGE_H, STAGE_W, type BlankEvent, type BlankWorld } from '../sim/world.ts';

export interface BlankRenderer {
  readonly stage: StageCanvas2D;
}

export function setupBlankRenderer(
  canvas: HTMLCanvasElement,
  overlay: HTMLCanvasElement,
  meta: GameMeta,
): BlankRenderer | null {
  const stage = createStageCanvas2D(canvas, overlay, meta, {
    viewWidth: STAGE_W,
    viewHeight: STAGE_H,
    clearColor: '#141a24',
  });
  return stage ? { stage } : null;
}

export function renderBlankWorld(
  w: BlankWorld,
  frame: RenderFrameContext,
  r: BlankRenderer,
  _events: readonly BlankEvent[],
): void {
  const stage = r.stage;
  stage.fitBounds({ minX: 0, maxX: STAGE_W, minY: 0, maxY: STAGE_H });
  const c = stage.beginFrame(frame);

  // Layer 1: Clean atmospheric studio backdrop
  stage.markLayer();
  const bg = c.createLinearGradient(0, 0, 0, stage.height);
  bg.addColorStop(0, '#1e293b');
  bg.addColorStop(1, '#0f172a');
  c.fillStyle = bg;
  c.fillRect(0, 0, stage.width, stage.height);
  stage.recordCraftedDraw(2, true);

  stage.beginWorldSpace();

  // Layer 2: Framed playfield mat
  stage.markLayer();
  const pad = 42;
  const mat = c.createLinearGradient(pad, pad, STAGE_W - pad, STAGE_H - pad);
  mat.addColorStop(0, '#273449');
  mat.addColorStop(1, '#1b2434');
  c.fillStyle = mat;
  c.fillRect(pad, pad, STAGE_W - pad * 2, STAGE_H - pad * 2);
  c.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  c.lineWidth = 2;
  c.strokeRect(pad, pad, STAGE_W - pad * 2, STAGE_H - pad * 2);
  stage.recordCraftedDraw(2, true);

  // Layer 3: Focal subject / gallery showcase piece
  stage.markLayer();
  const cx = w.galleryMode ? STAGE_W * 0.5 : w.focusX;
  const cy = w.galleryMode ? STAGE_H * 0.5 : w.focusY;
  const radius = 44 + w.pulse * 8;
  const grad = c.createRadialGradient(cx - 12, cy - 12, 6, cx, cy, radius);
  grad.addColorStop(0, '#e0f2fe');
  grad.addColorStop(0.45, '#38bdf8');
  grad.addColorStop(1, '#0369a1');
  c.fillStyle = grad;
  c.beginPath();
  c.arc(cx, cy, radius, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#bae6fd';
  c.lineWidth = 2.5;
  c.stroke();
  stage.recordFocalSubject(radius * 2, radius * 2, true);
  stage.recordCraftedDraw(4, true);

  if (w.galleryMode) {
    c.fillStyle = '#e2e8f0';
    c.font = '700 16px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
    c.textAlign = 'center';
    c.fillText('CUSTOM ASSET SHOWCASE', cx, cy + radius + 30);
  }

  stage.endFrame(frame);
}
