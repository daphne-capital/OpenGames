/**
 * Deterministic 2D Sprite-Sheet Animation Controller (`createSpriteAnimator2D`).
 * Mirrors `createAnimationController3D` for multi-frame / multi-row 2D atlases
 * (including sheets baked via `node tools/blender.mjs sheet`). Pure & Node-testable.
 */

export interface SpriteClip2D {
  /** Frame indices in row-major order across the sprite sheet (e.g. [0, 1, 2, 3]). */
  readonly frames: readonly number[];
  readonly fps: number;
  readonly loop?: boolean;
  readonly pingPong?: boolean;
  /** Optional named cue fired once when entering a specific frame index in `frames`. */
  readonly events?: Readonly<Record<number, string>>;
}

export interface SpriteFrameRect2D {
  readonly clip: string;
  readonly frameIndex: number;
  readonly col: number;
  readonly row: number;
  readonly u0: number;
  readonly v0: number;
  readonly u1: number;
  readonly v1: number;
}

export interface SpriteAnimator2DOptions<TClip extends string = string> {
  readonly cols: number;
  readonly rows: number;
  readonly clips: Readonly<Record<TClip, SpriteClip2D>>;
  readonly initial: NoInfer<TClip>;
  readonly onEvent?: (eventName: string, clip: NoInfer<TClip>, frameIndex: number) => void;
}

export interface SpriteAnimator2D<TClip extends string = string> {
  play(clip: TClip, opts?: { readonly restart?: boolean; readonly speed?: number }): void;
  step(dtSec: number): void;
  frame(): SpriteFrameRect2D;
  readonly clip: TClip;
  readonly finished: boolean;
}

export function createSpriteAnimator2D<TClip extends string = string>(
  opts: SpriteAnimator2DOptions<TClip>,
): SpriteAnimator2D<TClip> {
  const cols = Math.max(1, opts.cols | 0);
  const rows = Math.max(1, opts.rows | 0);
  let activeClip: TClip = opts.initial;
  let elapsed = 0;
  let speed = 1;
  let finished = false;
  let lastLocalIdx = -1;

  const resolveLocalIndex = (clip: SpriteClip2D, t: number): { readonly idx: number; readonly done: boolean } => {
    const n = clip.frames.length;
    if (n <= 1) return { idx: 0, done: clip.loop === false };
    const fps = clip.fps > 0 ? clip.fps : 8;
    const rawStep = Math.floor(Math.max(0, t) * fps);
    if (clip.pingPong) {
      const cycle = (n - 1) * 2;
      const pos = clip.loop === false ? Math.min(rawStep, cycle) : rawStep % cycle;
      const idx = pos < n ? pos : cycle - pos;
      return { idx, done: clip.loop === false && rawStep >= cycle };
    }
    if (clip.loop === false) {
      return { idx: Math.min(rawStep, n - 1), done: rawStep >= n - 1 };
    }
    return { idx: rawStep % n, done: false };
  };

  const fireEventIfNew = (clipName: TClip, clip: SpriteClip2D, localIdx: number): void => {
    if (localIdx === lastLocalIdx) return;
    lastLocalIdx = localIdx;
    const ev = clip.events?.[localIdx];
    if (ev && opts.onEvent) {
      opts.onEvent(ev, clipName, clip.frames[localIdx] ?? 0);
    }
  };

  const initialClip = opts.clips[activeClip];
  if (initialClip) fireEventIfNew(activeClip, initialClip, 0);

  return {
    play(clipName, playOpts) {
      if (!(clipName in opts.clips)) return;
      const changed = clipName !== activeClip;
      if (playOpts?.speed !== undefined && Number.isFinite(playOpts.speed) && playOpts.speed > 0) {
        speed = playOpts.speed;
      }
      if (changed || playOpts?.restart) {
        activeClip = clipName;
        elapsed = 0;
        finished = false;
        lastLocalIdx = -1;
        const c = opts.clips[activeClip];
        if (c) fireEventIfNew(activeClip, c, 0);
      }
    },
    step(dtSec) {
      if (!Number.isFinite(dtSec) || dtSec <= 0) return;
      const c = opts.clips[activeClip];
      if (!c) return;
      elapsed += dtSec * speed;
      const { idx, done } = resolveLocalIndex(c, elapsed);
      finished = done;
      fireEventIfNew(activeClip, c, idx);
    },
    frame() {
      const c = opts.clips[activeClip];
      const { idx } = c ? resolveLocalIndex(c, elapsed) : { idx: 0 };
      const frameIndex = c?.frames[idx] ?? 0;
      const col = frameIndex % cols;
      const row = Math.floor(frameIndex / cols) % rows;
      return {
        clip: activeClip,
        frameIndex,
        col,
        row,
        u0: col / cols,
        v0: row / rows,
        u1: (col + 1) / cols,
        v1: (row + 1) / rows,
      };
    },
    get clip() {
      return activeClip;
    },
    get finished() {
      return finished;
    },
  };
}
