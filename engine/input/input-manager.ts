import type { ActionBinding, ActiveDevice, InputSnapshot, MutableBotInput } from '../core/types.ts';

export interface InputManagerOptions<TAction extends string> {
  readonly target: HTMLElement;
  readonly uiRoot: HTMLElement;
  readonly actions: Readonly<Record<TAction, ActionBinding>>;
  readonly touchLayout?: 'stick-buttons' | 'dual-stick' | 'tap-only' | 'none';
  readonly pointerLock?: boolean;
}

export interface InputManager<TAction extends string> {
  readonly snapshot: InputSnapshot<TAction>;
  poll(): InputSnapshot<TAction>;
  injectSyntheticAction(action: TAction | string, durationTicks?: number): void;
  reset(): void;
  dispose(): void;
}

export interface BotInputAdapter<TAction extends string> extends MutableBotInput<TAction> {
  readonly mutable: MutableBotInput<TAction>;
  readonly snapshot: InputSnapshot<TAction>;
  beginTick(): void;
  commitTick(viewportWidth?: number, viewportHeight?: number): InputSnapshot<TAction>;
  reset(): void;
}

const DEADZONE = 0.18;
const MOVE_NAMES = new Set(['left', 'right', 'up', 'down', 'moveleft', 'moveright', 'moveup', 'movedown']);
const clamp = (v: number, min: number, max: number): number => (v < min ? min : v > max ? max : v);
const normVec = (x: number, y: number): readonly [number, number] => {
  const m = Math.hypot(x, y);
  return m > 1 ? [x / m, y / m] : [x, y];
};

function applyMoveAxes<TAction extends string>(entries: readonly [TAction, ActionBinding][], held: Set<TAction>, mx: number, my: number): void {
  for (const [act, b] of entries) {
    if ((b.moveAxis === 'left' && mx < -0.35) || (b.moveAxis === 'right' && mx > 0.35) ||
        (b.moveAxis === 'up' && my < -0.35) || (b.moveAxis === 'down' && my > 0.35)) held.add(act);
  }
}

function createTracker<TAction extends string>(keys: readonly TAction[]) {
  let tick = 0;
  let curr = new Set<TAction>();
  let prev = new Set<TAction>();
  let prevPtr = false;
  let prevSec = false;
  let prevPtrX = 0;
  let prevPtrY = 0;
  let hasPrevPtrPos = false;
  const pressedAt = new Map<TAction, number>();
  const st = {
    moveX: 0, moveY: 0, pointerX: 0, pointerY: 0, pointerNormX: 0, pointerNormY: 0,
    pointerDeltaX: 0, pointerDeltaY: 0, dragStartX: 0, dragStartY: 0,
    pointerDown: false, pointerPressed: false, pointerReleased: false,
    secondaryDown: false, secondaryPressed: false, secondaryReleased: false,
    wheelDelta: 0, pointerLocked: false, activeDevice: 'keyboard' as ActiveDevice,
  };
  let pendingLockDx = 0;
  let pendingLockDy = 0;
  let pendingWheel = 0;
  const snapshot: InputSnapshot<TAction> = {
    held: (a) => curr.has(a),
    pressed: (a, buf = 0) => { const t = pressedAt.get(a); return t !== undefined && tick - t <= Math.max(0, buf); },
    released: (a) => !curr.has(a) && prev.has(a),
    axis: (neg, pos) => (curr.has(pos) ? 1 : 0) - (curr.has(neg) ? 1 : 0),
    get moveX() { return st.moveX; }, get moveY() { return st.moveY; },
    get pointerX() { return st.pointerX; }, get pointerY() { return st.pointerY; },
    get pointerNormX() { return st.pointerNormX; }, get pointerNormY() { return st.pointerNormY; },
    get pointerDeltaX() { return st.pointerDeltaX; }, get pointerDeltaY() { return st.pointerDeltaY; },
    get dragStartX() { return st.dragStartX; }, get dragStartY() { return st.dragStartY; },
    get pointerDown() { return st.pointerDown; }, get pointerPressed() { return st.pointerPressed; },
    get pointerReleased() { return st.pointerReleased; },
    get secondaryDown() { return st.secondaryDown; }, get secondaryPressed() { return st.secondaryPressed; },
    get secondaryReleased() { return st.secondaryReleased; },
    get wheelDelta() { return st.wheelDelta; }, get pointerLocked() { return st.pointerLocked; },
    get activeDevice() { return st.activeDevice; },
  };
  return {
    st, snapshot,
    addLockDelta(dx: number, dy: number): void { pendingLockDx += dx; pendingLockDy += dy; },
    addWheel(delta: number): void { pendingWheel += delta; },
    commit(next: Set<TAction>, ptrDown: boolean, tapped?: ReadonlySet<TAction>, secDown = false): InputSnapshot<TAction> {
      tick += 1; prev = curr; curr = next;
      for (const a of keys) if (curr.has(a) && (!prev.has(a) || tapped?.has(a))) pressedAt.set(a, tick);
      const ptrPressed = ptrDown && !prevPtr;
      const ptrReleased = !ptrDown && prevPtr;
      if (ptrPressed) { st.dragStartX = st.pointerX; st.dragStartY = st.pointerY; }
      st.pointerDown = ptrDown; st.pointerPressed = ptrPressed; st.pointerReleased = ptrReleased; prevPtr = ptrDown;
      st.secondaryDown = secDown; st.secondaryPressed = secDown && !prevSec; st.secondaryReleased = !secDown && prevSec; prevSec = secDown;
      if (st.pointerLocked) {
        st.pointerDeltaX = pendingLockDx; st.pointerDeltaY = pendingLockDy;
      } else {
        st.pointerDeltaX = hasPrevPtrPos ? st.pointerX - prevPtrX : 0;
        st.pointerDeltaY = hasPrevPtrPos ? st.pointerY - prevPtrY : 0;
      }
      prevPtrX = st.pointerX; prevPtrY = st.pointerY; hasPrevPtrPos = true;
      pendingLockDx = 0; pendingLockDy = 0;
      st.wheelDelta = pendingWheel; pendingWheel = 0;
      return snapshot;
    },
    reset(): void {
      curr.clear(); prev.clear(); pressedAt.clear(); prevPtr = false; prevSec = false; hasPrevPtrPos = false;
      pendingLockDx = 0; pendingLockDy = 0; pendingWheel = 0;
      st.moveX = 0; st.moveY = 0; st.pointerDeltaX = 0; st.pointerDeltaY = 0; st.dragStartX = 0; st.dragStartY = 0;
      st.pointerDown = false; st.pointerPressed = false; st.pointerReleased = false;
      st.secondaryDown = false; st.secondaryPressed = false; st.secondaryReleased = false;
      st.wheelDelta = 0; st.pointerLocked = false;
    },
  };
}

export function createBotInputAdapter<TAction extends string>(actions: Readonly<Record<TAction, ActionBinding>>): BotInputAdapter<TAction> {
  const entries = Object.entries(actions) as [TAction, ActionBinding][];
  const tr = createTracker<TAction>(entries.map(([k]) => k));
  const holds = new Set<TAction>();
  const taps = new Set<TAction>();
  let move: readonly [number, number] | null = null;
  let ptrDown = false;
  let secDown = false;
  const mutable: MutableBotInput<TAction> = {
    hold: (a) => { holds.add(a); },
    tap: (a) => { taps.add(a); },
    setMove: (x, y) => { move = normVec(clamp(x, -1, 1), clamp(y, -1, 1)); },
    setPointer: (nx, ny, down) => { tr.st.pointerNormX = clamp(nx, -1, 1); tr.st.pointerNormY = clamp(ny, -1, 1); ptrDown = Boolean(down); },
    setSecondaryPointer: (down) => { secDown = Boolean(down); },
    setWheel: (delta) => { tr.addWheel(delta); },
  };
  return {
    ...mutable, mutable, snapshot: tr.snapshot,
    beginTick(): void { holds.clear(); taps.clear(); move = null; ptrDown = false; secDown = false; },
    commitTick(w = 1280, h = 720): InputSnapshot<TAction> {
      const next = new Set<TAction>(holds);
      for (const a of taps) next.add(a);
      let mx = move ? move[0] : 0;
      let my = move ? move[1] : 0;
      if (!move) for (const [act, b] of entries) if (next.has(act) && b.moveAxis) {
        mx += b.moveAxis === 'right' ? 1 : b.moveAxis === 'left' ? -1 : 0;
        my += b.moveAxis === 'down' ? 1 : b.moveAxis === 'up' ? -1 : 0;
      }
      const [nx, ny] = normVec(mx, my);
      tr.st.moveX = nx; tr.st.moveY = ny;
      tr.st.pointerX = (tr.st.pointerNormX + 1) * 0.5 * w; tr.st.pointerY = (tr.st.pointerNormY + 1) * 0.5 * h;
      applyMoveAxes(entries, next, nx, ny);
      return tr.commit(next, ptrDown, taps, secDown);
    },
    reset(): void { holds.clear(); taps.clear(); secDown = false; tr.reset(); },
  };
}

export function createInputManager<TAction extends string>(opts: InputManagerOptions<TAction>): InputManager<TAction> {
  const entries = Object.entries(opts.actions) as [TAction, ActionBinding][];
  const tr = createTracker<TAction>(entries.map(([k]) => k));
  const keysDown = new Set<string>();
  const mouseDown = new Set<number>();
  const touchBtns = new Map<TAction, Set<number>>();
  const synthetic = new Map<string, number>();
  const touchLayout = opts.touchLayout ?? 'stick-buttons';
  let touchX = 0; let touchY = 0; let touchLayer: HTMLElement | null = null; let ptrActive = false;
  const activeTouchPtrs = new Set<number>();

  const mountTouch = (): void => {
    if (touchLayer || typeof document === 'undefined' || touchLayout === 'none' || touchLayout === 'tap-only') return;
    const layer = document.createElement('div');
    layer.className = 'og-touch-layer'; layer.style.touchAction = 'none';
    const stick = document.createElement('div');
    stick.className = 'og-touch-stick'; stick.style.touchAction = 'none';
    const knob = document.createElement('div');
    knob.className = 'og-touch-knob'; stick.appendChild(knob);

    let stickPid: number | null = null;
    const moveStick = (e: PointerEvent): void => {
      const r = stick.getBoundingClientRect();
      const maxR = Math.max(24, r.width * 0.38);
      const dx = e.clientX - (r.left + r.width * 0.5); const dy = e.clientY - (r.top + r.height * 0.5);
      const d = Math.hypot(dx, dy); const c = Math.min(maxR, d);
      const ux = d > 0.001 ? dx / d : 0; const uy = d > 0.001 ? dy / d : 0;
      knob.style.transform = `translate(${(ux * c).toFixed(1)}px, ${(uy * c).toFixed(1)}px)`;
      const n = c / maxR; touchX = n > 0.12 ? ux * n : 0; touchY = n > 0.12 ? uy * n : 0;
    };
    const endStick = (e: PointerEvent): void => {
      if (e.pointerId === stickPid) { stickPid = null; touchX = 0; touchY = 0; knob.style.transform = 'translate(0px,0px)'; }
    };
    stick.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation(); tr.st.activeDevice = 'touch';
      stickPid = e.pointerId; stick.setPointerCapture?.(e.pointerId); moveStick(e);
    });
    stick.addEventListener('pointermove', (e) => { if (e.pointerId === stickPid) moveStick(e); });
    stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);

    const wrap = document.createElement('div');
    wrap.className = 'og-touch-buttons';
    let specs = entries.filter(([, b]) => b.touchButton !== undefined)
      .sort((a, b) => (a[1].touchButton?.slot ?? 99) - (b[1].touchButton?.slot ?? 99))
      .map(([act, b]) => ({ act, label: b.touchButton?.label ?? act.slice(0, 5).toUpperCase() }));
    if (specs.length === 0) {
      specs = entries.filter(([act, b]) => !b.moveAxis && !MOVE_NAMES.has(act.toLowerCase()))
        .slice(0, 3).map(([act]) => ({ act, label: act.slice(0, 5).toUpperCase() }));
    }
    for (const s of specs) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'og-touch-btn'; btn.style.touchAction = 'none'; btn.textContent = s.label;
      const pids = new Set<number>(); touchBtns.set(s.act, pids);
      const rel = (e: PointerEvent): void => { pids.delete(e.pointerId); btn.classList.toggle('og-active', pids.size > 0); };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation(); tr.st.activeDevice = 'touch';
        pids.add(e.pointerId); btn.classList.add('og-active'); btn.setPointerCapture?.(e.pointerId);
      });
      btn.addEventListener('pointerup', rel); btn.addEventListener('pointercancel', rel);
      wrap.appendChild(btn);
    }
    layer.append(stick, wrap); opts.uiRoot.appendChild(layer); touchLayer = layer;
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    const tag = typeof document !== 'undefined' ? document.activeElement?.tagName : undefined;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    keysDown.add(e.code); tr.st.activeDevice = 'keyboard';
    if (tag !== 'BUTTON' && tag !== 'A' && (e.code.startsWith('Arrow') || e.code === 'Space')) e.preventDefault();
  };
  const onKeyUp = (e: KeyboardEvent): void => { keysDown.delete(e.code); };
  const onBlur = (): void => {
    keysDown.clear(); mouseDown.clear(); activeTouchPtrs.clear();
    for (const pids of touchBtns.values()) pids.clear();
    touchX = 0; touchY = 0; ptrActive = false;
  };
  const syncPtr = (e: PointerEvent): void => {
    const r = opts.target.getBoundingClientRect();
    const w = Math.max(1, r.width); const h = Math.max(1, r.height);
    const px = clamp(e.clientX - r.left, 0, w); const py = clamp(e.clientY - r.top, 0, h);
    tr.st.pointerX = px; tr.st.pointerY = py;
    tr.st.pointerNormX = clamp((px / w) * 2 - 1, -1, 1); tr.st.pointerNormY = clamp((py / h) * 2 - 1, -1, 1);
  };
  const onPtrDown = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') { tr.st.activeDevice = 'touch'; activeTouchPtrs.add(e.pointerId); mountTouch(); }
    else {
      tr.st.activeDevice = 'mouse'; mouseDown.add(e.button);
      if (opts.pointerLock && e.button === 0 && typeof document !== 'undefined' && document.pointerLockElement !== opts.target) {
        try { opts.target.requestPointerLock?.(); } catch { /* ignore headless/sandbox */ }
      }
    }
    if (e.pointerType === 'touch' || e.button === 0) ptrActive = true;
    syncPtr(e);
  };
  const onPtrMove = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse') tr.st.activeDevice = 'mouse';
    if (tr.st.pointerLocked) tr.addLockDelta(e.movementX || 0, e.movementY || 0);
    syncPtr(e);
  };
  const onPtrUp = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') activeTouchPtrs.delete(e.pointerId);
    else mouseDown.delete(e.button);
    if (!mouseDown.has(0) && activeTouchPtrs.size === 0) ptrActive = false;
  };
  const onPtrCancel = (e: PointerEvent): void => {
    activeTouchPtrs.delete(e.pointerId);
    mouseDown.delete(e.button);
    if (!mouseDown.has(0) && activeTouchPtrs.size === 0) ptrActive = false;
  };
  const onWheel = (e: WheelEvent): void => {
    tr.addWheel(clamp(e.deltaY, -300, 300));
  };
  const onPtrLockChange = (): void => {
    tr.st.pointerLocked = typeof document !== 'undefined' && document.pointerLockElement === opts.target;
  };
  const onTouch = (): void => { tr.st.activeDevice = 'touch'; mountTouch(); };

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur); window.addEventListener('pointerup', onPtrUp);
    window.addEventListener('pointercancel', onPtrCancel);
    window.addEventListener('touchstart', onTouch, { passive: true });
    opts.target.addEventListener('pointerdown', onPtrDown); opts.target.addEventListener('pointermove', onPtrMove);
    opts.target.addEventListener('wheel', onWheel, { passive: true });
    if (typeof document !== 'undefined') document.addEventListener('pointerlockchange', onPtrLockChange);
    if (window.matchMedia?.('(pointer: coarse)').matches) mountTouch();
  }

  return {
    snapshot: tr.snapshot,
    injectSyntheticAction(action: TAction | string, durationTicks = 1): void {
      synthetic.set(action, Math.max(1, Math.round(durationTicks)));
    },
    poll(): InputSnapshot<TAction> {
      const next = new Set<TAction>();
      let hasRight = keysDown.has('KeyD') || keysDown.has('ArrowRight') || synthetic.has('right');
      let hasLeft = keysDown.has('KeyA') || keysDown.has('ArrowLeft') || synthetic.has('left');
      let hasDown = keysDown.has('KeyS') || keysDown.has('ArrowDown') || synthetic.has('down');
      let hasUp = keysDown.has('KeyW') || keysDown.has('ArrowUp') || synthetic.has('up');
      let gx = 0; let gy = 0;
      const pad = typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
        ? navigator.getGamepads().find((p): p is Gamepad => p !== null && p.connected) : undefined;
      if (pad) {
        const ax = pad.axes[0] ?? 0; const ay = pad.axes[1] ?? 0; const mag = Math.hypot(ax, ay);
        if (mag > DEADZONE) {
          const s = Math.min(1, (mag - DEADZONE) / (1 - DEADZONE));
          gx = (ax / mag) * s; gy = (ay / mag) * s; tr.st.activeDevice = 'gamepad';
        }
        if (pad.buttons[12]?.pressed) gy -= 1;
        if (pad.buttons[13]?.pressed) gy += 1;
        if (pad.buttons[14]?.pressed) gx -= 1;
        if (pad.buttons[15]?.pressed) gx += 1;
        if (pad.buttons.some((b) => b.pressed)) tr.st.activeDevice = 'gamepad';
      }
      for (const [act, b] of entries) {
        const hit = (b.keys?.some((k) => keysDown.has(k)) ?? false) ||
          (b.mouseButtons?.some((m) => mouseDown.has(m)) ?? false) ||
          (pad ? (b.gamepadButtons?.some((g) => pad.buttons[g]?.pressed) ?? false) : false) ||
          (pad && b.gamepadAxis ? (pad.axes[b.gamepadAxis.index] ?? 0) * b.gamepadAxis.dir >= (b.gamepadAxis.threshold ?? 0.4) : false) ||
          (touchBtns.get(act)?.size ?? 0) > 0 || (synthetic.get(act) ?? 0) > 0;
        if (hit) {
          next.add(act);
          if (b.moveAxis === 'right') hasRight = true;
          else if (b.moveAxis === 'left') hasLeft = true;
          else if (b.moveAxis === 'down') hasDown = true;
          else if (b.moveAxis === 'up') hasUp = true;
        }
      }
      const kx = (hasRight ? 1 : 0) - (hasLeft ? 1 : 0);
      const ky = (hasDown ? 1 : 0) - (hasUp ? 1 : 0);
      for (const [k, rem] of synthetic) if (rem <= 1) synthetic.delete(k); else synthetic.set(k, rem - 1);
      const [mx, my] = normVec(kx + gx + touchX, ky + gy + touchY);
      tr.st.moveX = mx; tr.st.moveY = my;
      applyMoveAxes(entries, next, mx, my);
      return tr.commit(next, ptrActive, undefined, mouseDown.has(2));
    },
    reset(): void {
      keysDown.clear(); mouseDown.clear(); activeTouchPtrs.clear(); synthetic.clear();
      for (const pids of touchBtns.values()) pids.clear();
      touchX = 0; touchY = 0; ptrActive = false; tr.reset();
    },
    dispose(): void {
      if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', onBlur); window.removeEventListener('pointerup', onPtrUp);
        window.removeEventListener('pointercancel', onPtrCancel);
        window.removeEventListener('touchstart', onTouch);
        opts.target.removeEventListener('pointerdown', onPtrDown); opts.target.removeEventListener('pointermove', onPtrMove);
        opts.target.removeEventListener('wheel', onWheel);
        if (typeof document !== 'undefined') document.removeEventListener('pointerlockchange', onPtrLockChange);
      }
      touchLayer?.remove(); touchLayer = null;
    },
  };
}
