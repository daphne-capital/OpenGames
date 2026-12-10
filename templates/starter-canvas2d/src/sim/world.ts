import {
  clamp,
  type InputSnapshot,
  type InspectedEntity,
  type SimInitContext,
  type SimTickContext,
  type WorldInspection,
} from '@engine';

export type PointerAction = 'select' | 'undo' | 'left' | 'right' | 'up' | 'down';
export type PointerEvent =
  | { readonly kind: 'pick'; readonly col: number; readonly row: number; readonly points: number }
  | { readonly kind: 'clear'; readonly level: number; readonly bonus: number };

export interface BoardTile {
  readonly col: number;
  readonly row: number;
  kind: 0 | 1 | 2 | 3; // 0 = empty, 1 = amber, 2 = sage, 3 = cobalt
  pulse: number;
}

export interface PointerBoardWorld {
  readonly cols: number;
  readonly rows: number;
  readonly galleryMode: boolean;
  readonly tiles: BoardTile[];
  cursorCol: number;
  cursorRow: number;
  score: number;
  level: number;
  moves: number;
  combo: number;
  moveCd: number;
  lastPointerDown: boolean;
}

export const BOARD_W = 960;
export const BOARD_H = 540;
export const TILE_STEP = 78;

function fillBoard(tiles: BoardTile[], rng: SimInitContext['rng'], level: number): void {
  const paletteCount = level >= 2 ? 3 : 2;
  for (const t of tiles) {
    t.kind = (1 + rng.int(0, paletteCount - 1)) as 1 | 2 | 3;
    t.pulse = 0.25;
  }
}

export function createPointerWorld(ctx: SimInitContext): PointerBoardWorld {
  const galleryMode = Boolean(ctx.scene && (ctx.scene === 'gallery' || ctx.scene.startsWith('gallery:')));
  const cols = 5;
  const rows = 5;
  const tiles: BoardTile[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tiles.push({ col: c, row: r, kind: ((c + r) % 3 + 1) as 1 | 2 | 3, pulse: 0 });
    }
  }
  if (!galleryMode) fillBoard(tiles, ctx.rng, 1);
  return {
    cols,
    rows,
    galleryMode,
    tiles,
    cursorCol: 2,
    cursorRow: 2,
    score: galleryMode ? 240 : 0,
    level: 1,
    moves: 0,
    combo: 0,
    moveCd: 0,
    lastPointerDown: false,
  };
}

export function tileAt(w: PointerBoardWorld, col: number, row: number): BoardTile | undefined {
  if (col < 0 || col >= w.cols || row < 0 || row >= w.rows) return undefined;
  return w.tiles[row * w.cols + col];
}

export function boardOrigin(w: PointerBoardWorld): { readonly x: number; readonly y: number } {
  return {
    x: BOARD_W * 0.5 - (w.cols * TILE_STEP) * 0.5,
    y: BOARD_H * 0.52 - (w.rows * TILE_STEP) * 0.5,
  };
}

function harvestCluster(w: PointerBoardWorld, col: number, row: number, ctx: SimTickContext<PointerEvent>): void {
  const start = tileAt(w, col, row);
  if (!start || start.kind === 0) return;
  const targetKind = start.kind;
  const stack: BoardTile[] = [start];
  const group: BoardTile[] = [];
  const seen = new Set<number>();

  while (stack.length > 0) {
    const cur = stack.pop()!;
    const idx = cur.row * w.cols + cur.col;
    if (seen.has(idx) || cur.kind !== targetKind) continue;
    seen.add(idx);
    group.push(cur);
    const neighbors = [
      tileAt(w, cur.col + 1, cur.row),
      tileAt(w, cur.col - 1, cur.row),
      tileAt(w, cur.col, cur.row + 1),
      tileAt(w, cur.col, cur.row - 1),
    ];
    for (const n of neighbors) {
      if (n && n.kind === targetKind) stack.push(n);
    }
  }

  for (const t of group) {
    t.kind = 0;
    t.pulse = 1;
  }

  // Gravity settle columns
  for (let c = 0; c < w.cols; c++) {
    let writeR = w.rows - 1;
    for (let r = w.rows - 1; r >= 0; r--) {
      const t = tileAt(w, c, r)!;
      if (t.kind !== 0) {
        if (writeR !== r) {
          const dst = tileAt(w, c, writeR)!;
          dst.kind = t.kind;
          dst.pulse = 0.5;
          t.kind = 0;
        }
        writeR -= 1;
      }
    }
  }

  w.moves += 1;
  w.combo = group.length >= 2 ? w.combo + 1 : 0;
  const pts = group.length * (15 + w.level * 5) + w.combo * 10;
  w.score += pts;
  ctx.emit({ kind: 'pick', col, row, points: pts });

  const remaining = w.tiles.reduce((acc, t) => acc + (t.kind > 0 ? 1 : 0), 0);
  if (remaining === 0) {
    w.level += 1;
    const bonus = 100 * w.level;
    w.score += bonus;
    fillBoard(w.tiles, ctx.rng, w.level);
    ctx.emit({ kind: 'clear', level: w.level, bonus });
  }
}

export function stepPointerWorld(
  w: PointerBoardWorld,
  input: InputSnapshot<PointerAction>,
  ctx: SimTickContext<PointerEvent>,
): void {
  for (const t of w.tiles) {
    if (t.pulse > 0) t.pulse = Math.max(0, t.pulse - ctx.dt * 2.8);
  }
  if (w.galleryMode) return;

  if (w.moveCd > 0) w.moveCd = Math.max(0, w.moveCd - ctx.dt);

  const origin = boardOrigin(w);
  const wx = (input.pointerNormX * 0.5 + 0.5) * BOARD_W;
  const wy = (input.pointerNormY * 0.5 + 0.5) * BOARD_H;
  const ptrCol = Math.floor((wx - origin.x) / TILE_STEP);
  const ptrRow = Math.floor((wy - origin.y) / TILE_STEP);
  const ptrOnBoard = ptrCol >= 0 && ptrCol < w.cols && ptrRow >= 0 && ptrRow < w.rows;

  if (ptrOnBoard && (input.activeDevice === 'mouse' || input.activeDevice === 'touch' || input.pointerPressed)) {
    w.cursorCol = ptrCol;
    w.cursorRow = ptrRow;
  }

  if (w.moveCd <= 0) {
    const mx = input.axis('left', 'right') || Math.round(input.moveX);
    const my = input.axis('up', 'down') || Math.round(input.moveY);
    if (mx !== 0 || my !== 0) {
      w.cursorCol = clamp(w.cursorCol + Math.sign(mx), 0, w.cols - 1);
      w.cursorRow = clamp(w.cursorRow + Math.sign(my), 0, w.rows - 1);
      w.moveCd = 0.14;
    }
  }

  const clicked = input.pointerPressed || (input.pointerDown && !w.lastPointerDown);
  w.lastPointerDown = input.pointerDown;

  if ((clicked && ptrOnBoard) || input.pressed('select', 2)) {
    harvestCluster(w, w.cursorCol, w.cursorRow, ctx);
  }
}

export function inspectPointerWorld(w: PointerBoardWorld): WorldInspection {
  const origin = boardOrigin(w);
  const entities: InspectedEntity[] = [];
  for (const t of w.tiles) {
    if (t.kind === 0) continue;
    entities.push({
      id: `tile_${t.col}_${t.row}`,
      tag: 'prop',
      x: origin.x + (t.col + 0.5) * TILE_STEP,
      y: origin.y + (t.row + 0.5) * TILE_STEP,
      w: TILE_STEP - 10,
      h: TILE_STEP - 10,
    });
  }
  return {
    score: w.score,
    level: w.level,
    objective: w.galleryMode ? 'Tile Craft Gallery' : 'Click or tap matching tile clusters to clear the board',
    outcome: 'playing',
    bounds: { minX: 0, maxX: BOARD_W, minY: 0, maxY: BOARD_H, plane: 'xy' },
    hud: { LEVEL: w.level, MOVES: w.moves },
    entities,
  };
}
