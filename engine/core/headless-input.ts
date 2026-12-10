/**
 * Deterministic headless InputSnapshot, MutableBotInput, fuzz driver, and stuck-player tracker.
 * Internal helper for harness-bridge.ts — zero DOM globals.
 */

import { clamp, dist2D, dist3D } from './math.ts';
import type {
  ActionBinding,
  ActiveDevice,
  InputSnapshot,
  InspectedEntity,
  MutableBotInput,
  RngInterface,
} from './types.ts';

export class HeadlessInputDriver<TAction extends string = string>
  implements InputSnapshot<TAction>, MutableBotInput<TAction>
{
  private readonly bindings: Readonly<Record<string, ActionBinding>>;
  private readonly actionNames: readonly TAction[];
  private prevHeld = new Set<string>();
  private currHeld = new Set<string>();
  private nextHeld = new Set<string>();
  private nextTapped = new Set<string>();
  private readonly pressedAtTick = new Map<string, number>();

  private currentTick = 0;
  private explicitMoveSet = false;
  private nextMoveX = 0;
  private nextMoveY = 0;
  private currMoveX = 0;
  private currMoveY = 0;

  private currPointerNormX = 0;
  private currPointerNormY = 0;
  private prevPointerX = 0;
  private prevPointerY = 0;
  private hasPrevPointer = false;
  private currPointerDeltaX = 0;
  private currPointerDeltaY = 0;
  private currDragStartX = 0;
  private currDragStartY = 0;
  private nextPointerNormX = 0;
  private nextPointerNormY = 0;
  private prevPointerDown = false;
  private currPointerDown = false;
  private nextPointerDown = false;
  private prevSecondaryDown = false;
  private currSecondaryDown = false;
  private nextSecondaryDown = false;
  private currWheelDelta = 0;
  private nextWheelDelta = 0;
  private readonly viewportW: number;
  private readonly viewportH: number;

  constructor(
    bindings: Readonly<Record<TAction, ActionBinding>>,
    viewportW = 960,
    viewportH = 540,
  ) {
    this.bindings = bindings;
    this.actionNames = Object.keys(bindings) as TAction[];
    this.viewportW = viewportW;
    this.viewportH = viewportH;
  }

  get actions(): readonly TAction[] {
    return this.actionNames;
  }

  hold(action: TAction): void {
    this.nextHeld.add(action);
  }

  tap(action: TAction): void {
    this.nextHeld.add(action);
    this.nextTapped.add(action);
  }

  setMove(x: number, y: number): void {
    this.explicitMoveSet = true;
    this.nextMoveX = clamp(Number.isFinite(x) ? x : 0, -1, 1);
    this.nextMoveY = clamp(Number.isFinite(y) ? y : 0, -1, 1);
  }

  setPointer(normX: number, normY: number, down = false): void {
    this.nextPointerNormX = clamp(Number.isFinite(normX) ? normX : 0, -1, 1);
    this.nextPointerNormY = clamp(Number.isFinite(normY) ? normY : 0, -1, 1);
    this.nextPointerDown = down;
  }

  setSecondaryPointer(down: boolean): void {
    this.nextSecondaryDown = Boolean(down);
  }

  setWheel(delta: number): void {
    if (Number.isFinite(delta)) this.nextWheelDelta += delta;
  }

  applyFuzz(rng: RngInterface): void {
    if (rng.chance(0.35)) {
      this.setMove(rng.range(-1, 1), rng.range(-1, 1));
    }
    for (let i = 0; i < this.actionNames.length; i++) {
      const act = this.actionNames[i]!;
      const roll = rng.next();
      if (roll < 0.12) {
        this.tap(act);
      } else if (roll < 0.3) {
        this.hold(act);
      }
    }
    if (rng.chance(0.2)) {
      this.setPointer(rng.range(-1, 1), rng.range(-1, 1), rng.chance(0.4));
    }
  }

  commitTick(tick: number): void {
    this.currentTick = tick;
    const recycled = this.prevHeld;
    recycled.clear();
    this.prevHeld = this.currHeld;
    this.currHeld = this.nextHeld;
    this.nextHeld = recycled;

    for (const act of this.currHeld) {
      if (!this.prevHeld.has(act) || this.nextTapped.has(act)) {
        this.pressedAtTick.set(act, tick);
      }
    }
    this.nextTapped.clear();

    if (this.explicitMoveSet) {
      this.currMoveX = this.nextMoveX;
      this.currMoveY = this.nextMoveY;
    } else {
      let mx = 0;
      let my = 0;
      for (const act of this.currHeld) {
        const axis = this.bindings[act]?.moveAxis;
        if (axis === 'left') mx -= 1;
        else if (axis === 'right') mx += 1;
        else if (axis === 'up') my -= 1;
        else if (axis === 'down') my += 1;
      }
      this.currMoveX = clamp(mx, -1, 1);
      this.currMoveY = clamp(my, -1, 1);
    }
    this.explicitMoveSet = false;
    this.nextMoveX = 0;
    this.nextMoveY = 0;

    this.prevPointerDown = this.currPointerDown;
    this.currPointerDown = this.nextPointerDown;
    this.currPointerNormX = this.nextPointerNormX;
    this.currPointerNormY = this.nextPointerNormY;
    const px = (this.currPointerNormX + 1) * 0.5 * this.viewportW;
    const py = (this.currPointerNormY + 1) * 0.5 * this.viewportH;
    this.currPointerDeltaX = this.hasPrevPointer ? px - this.prevPointerX : 0;
    this.currPointerDeltaY = this.hasPrevPointer ? py - this.prevPointerY : 0;
    this.prevPointerX = px;
    this.prevPointerY = py;
    this.hasPrevPointer = true;
    if (this.currPointerDown && !this.prevPointerDown) {
      this.currDragStartX = px;
      this.currDragStartY = py;
    }
    this.nextPointerDown = false;

    this.prevSecondaryDown = this.currSecondaryDown;
    this.currSecondaryDown = this.nextSecondaryDown;
    this.nextSecondaryDown = false;

    this.currWheelDelta = this.nextWheelDelta;
    this.nextWheelDelta = 0;
  }

  held(action: TAction): boolean {
    return this.currHeld.has(action);
  }

  pressed(action: TAction, bufferTicks = 0): boolean {
    const at = this.pressedAtTick.get(action);
    if (at === undefined) return false;
    const windowTicks = bufferTicks > 0 ? Math.trunc(bufferTicks) : 0;
    return this.currentTick - at <= windowTicks;
  }

  released(action: TAction): boolean {
    return !this.currHeld.has(action) && this.prevHeld.has(action);
  }

  axis(negative: TAction, positive: TAction): number {
    return (this.held(positive) ? 1 : 0) - (this.held(negative) ? 1 : 0);
  }

  get moveX(): number {
    return this.currMoveX;
  }
  get moveY(): number {
    return this.currMoveY;
  }
  get pointerNormX(): number {
    return this.currPointerNormX;
  }
  get pointerNormY(): number {
    return this.currPointerNormY;
  }
  get pointerX(): number {
    return (this.currPointerNormX + 1) * 0.5 * this.viewportW;
  }
  get pointerY(): number {
    return (this.currPointerNormY + 1) * 0.5 * this.viewportH;
  }
  get pointerDown(): boolean {
    return this.currPointerDown;
  }
  get pointerPressed(): boolean {
    return this.currPointerDown && !this.prevPointerDown;
  }
  get pointerReleased(): boolean {
    return !this.currPointerDown && this.prevPointerDown;
  }
  get pointerDeltaX(): number {
    return this.currPointerDeltaX;
  }
  get pointerDeltaY(): number {
    return this.currPointerDeltaY;
  }
  get dragStartX(): number {
    return this.currDragStartX;
  }
  get dragStartY(): number {
    return this.currDragStartY;
  }
  get secondaryDown(): boolean {
    return this.currSecondaryDown;
  }
  get secondaryPressed(): boolean {
    return this.currSecondaryDown && !this.prevSecondaryDown;
  }
  get secondaryReleased(): boolean {
    return !this.currSecondaryDown && this.prevSecondaryDown;
  }
  get wheelDelta(): number {
    return this.currWheelDelta;
  }
  get pointerLocked(): boolean {
    return false;
  }
  get activeDevice(): ActiveDevice {
    return 'keyboard';
  }
}

export class PlayerStuckTracker {
  private lastX: number | null = null;
  private lastY: number | null = null;
  private lastZ: number | null = null;
  private unchangedTicks = 0;

  get stuckTicks(): number {
    return this.unchangedTicks;
  }

  observe(entities: readonly InspectedEntity[], isPlaying: boolean): number {
    if (!isPlaying) {
      return this.unchangedTicks;
    }
    let player: InspectedEntity | undefined;
    for (let i = 0; i < entities.length; i++) {
      const e = entities[i]!;
      if (e.tag === 'player' && e.active !== false) {
        player = e;
        break;
      }
    }
    if (player === undefined || !Number.isFinite(player.x) || !Number.isFinite(player.y)) {
      return this.unchangedTicks;
    }
    const pz = player.z ?? 0;
    if (this.lastX !== null && this.lastY !== null && this.lastZ !== null) {
      const moved =
        player.z !== undefined
          ? dist3D(this.lastX, this.lastY, this.lastZ, player.x, player.y, pz)
          : dist2D(this.lastX, this.lastY, player.x, player.y);
      if (moved < 1e-4) {
        this.unchangedTicks += 1;
      } else {
        this.unchangedTicks = 0;
      }
    }
    this.lastX = player.x;
    this.lastY = player.y;
    this.lastZ = pz;
    return this.unchangedTicks;
  }

  reset(): void {
    this.lastX = null;
    this.lastY = null;
    this.lastZ = null;
    this.unchangedTicks = 0;
  }
}
