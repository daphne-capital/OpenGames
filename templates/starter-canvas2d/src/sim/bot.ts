import type { MutableBotInput } from '@engine';
import { BOARD_H, BOARD_W, boardOrigin, TILE_STEP, type PointerAction, type PointerBoardWorld } from './world.ts';

export function runPointerBot(
  w: PointerBoardWorld,
  out: MutableBotInput<PointerAction>,
  tick: number,
): void {
  if (w.galleryMode || tick % 24 !== 6) return;
  const candidate = w.tiles.find((t) => t.kind > 0);
  if (!candidate) return;
  const origin = boardOrigin(w);
  const cx = origin.x + (candidate.col + 0.5) * TILE_STEP;
  const cy = origin.y + (candidate.row + 0.5) * TILE_STEP;
  const nx = (cx / BOARD_W) * 2 - 1;
  const ny = (cy / BOARD_H) * 2 - 1;
  out.setPointer(nx, ny, true);
}
