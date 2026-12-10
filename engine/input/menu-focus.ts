export interface MenuFocusOptions {
  readonly root: HTMLElement;
  readonly getActiveScope?: () => HTMLElement | null;
  readonly onEscape?: () => void;
  readonly onStartButton?: () => void;
  readonly onPrimaryFallback?: () => void;
  readonly onMoveFocus?: () => void;
}

export interface MenuFocusController {
  focusFirst(scope?: HTMLElement | null): void;
  refresh(): void;
  dispose(): void;
}

const FOCUS_SELECTOR = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]';

function getVisibleItems(scope: HTMLElement): HTMLElement[] {
  const nodes = Array.from(scope.querySelectorAll<HTMLElement>(FOCUS_SELECTOR));
  return nodes.filter((el) => !el.hidden && el.closest('[hidden]') === null && !el.classList.contains('og-hidden'));
}

function stepControl(el: HTMLElement, dir: -1 | 1): boolean {
  if (el instanceof HTMLInputElement && el.type === 'range') {
    const min = Number(el.min || 0);
    const max = Number(el.max || 100);
    const step = Number(el.step || (max - min) * 0.05 || 1);
    const next = Math.min(max, Math.max(min, Number(el.value) + dir * step));
    el.value = String(next);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  if (el instanceof HTMLSelectElement && el.options.length > 0) {
    const len = el.options.length;
    el.selectedIndex = (el.selectedIndex + dir + len) % len;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  return false;
}

export function createMenuFocus(opts: MenuFocusOptions): MenuFocusController {
  let currentEl: HTMLElement | null = null;
  let gpTimer: ReturnType<typeof setInterval> | null = null;
  let prevA = false;
  let prevB = false;
  let prevStart = false;
  let prevDirX = 0;
  let prevDirY = 0;

  const setFocused = (el: HTMLElement | null, notify = false): void => {
    if (currentEl && currentEl !== el) currentEl.classList.remove('og-focused');
    currentEl = el;
    if (el) {
      el.classList.add('og-focused');
      el.focus({ preventScroll: true });
      if (notify) opts.onMoveFocus?.();
    }
  };

  const resolveScope = (): HTMLElement | null => (opts.getActiveScope ? opts.getActiveScope() : opts.root);

  const moveFocus = (delta: -1 | 1): void => {
    const scope = resolveScope();
    if (!scope) return;
    const items = getVisibleItems(scope);
    if (items.length === 0) return;
    const active = typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement : currentEl;
    const idx = active ? items.indexOf(active) : -1;
    const nextIdx = idx < 0 ? 0 : (idx + delta + items.length) % items.length;
    setFocused(items[nextIdx] ?? items[0] ?? null, true);
  };

  const activateCurrent = (fromGamepad: boolean): boolean => {
    const scope = resolveScope();
    if (!scope) return false;
    const items = getVisibleItems(scope);
    const active = typeof document !== 'undefined' && document.activeElement instanceof HTMLElement && scope.contains(document.activeElement)
      ? document.activeElement
      : currentEl && scope.contains(currentEl) ? currentEl : null;
    const target = active ?? scope.querySelector<HTMLElement>('[data-og-primary="true"]') ?? items[0] ?? null;
    if (!target) {
      opts.onPrimaryFallback?.();
      return true;
    }
    if (target instanceof HTMLSelectElement) {
      if (fromGamepad) stepControl(target, 1);
      return fromGamepad;
    }
    if (target instanceof HTMLInputElement && target.type === 'range') {
      return false;
    }
    target.click();
    return true;
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat) {
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        const scope = resolveScope();
        const active = typeof document !== 'undefined' && document.activeElement instanceof HTMLElement ? document.activeElement : currentEl;
        if (scope && active && scope.contains(active) && stepControl(active, e.code === 'ArrowRight' ? 1 : -1)) {
          e.preventDefault();
        }
      }
      return;
    }
    if (e.code === 'Escape') {
      e.preventDefault();
      opts.onEscape?.();
      return;
    }
    const scope = resolveScope();
    if (!scope) return;

    if (e.code === 'Tab') {
      const items = getVisibleItems(scope);
      if (items.length > 0) {
        e.preventDefault();
        moveFocus(e.shiftKey ? -1 : 1);
      }
      return;
    }

    if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
      e.preventDefault();
      moveFocus(e.code === 'ArrowDown' ? 1 : -1);
      return;
    }
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      const dir: -1 | 1 = e.code === 'ArrowRight' ? 1 : -1;
      const active = typeof document !== 'undefined' && document.activeElement instanceof HTMLElement ? document.activeElement : currentEl;
      if (active && scope.contains(active) && stepControl(active, dir)) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      moveFocus(dir);
      return;
    }
    if (e.code === 'Enter' || e.code === 'Space') {
      const active = typeof document !== 'undefined' ? document.activeElement : null;
      if (active instanceof HTMLSelectElement) return;
      if (activateCurrent(false)) {
        e.preventDefault();
      }
    }
  };

  const stopGpPoll = (): void => {
    if (gpTimer !== null) {
      clearInterval(gpTimer);
      gpTimer = null;
    }
  };

  const pollGamepad = (): void => {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      stopGpPoll();
      return;
    }
    const pad = navigator.getGamepads().find((p): p is Gamepad => p !== null && p.connected);
    if (!pad) {
      stopGpPoll();
      return;
    }

    const btnA = Boolean(pad.buttons[0]?.pressed);
    const btnB = Boolean(pad.buttons[1]?.pressed);
    const btnStart = Boolean(pad.buttons[9]?.pressed);
    const dirY = (pad.buttons[13]?.pressed || (pad.axes[1] ?? 0) > 0.55 ? 1 : 0) -
                 (pad.buttons[12]?.pressed || (pad.axes[1] ?? 0) < -0.55 ? 1 : 0);
    const dirX = (pad.buttons[15]?.pressed || (pad.axes[0] ?? 0) > 0.55 ? 1 : 0) -
                 (pad.buttons[14]?.pressed || (pad.axes[0] ?? 0) < -0.55 ? 1 : 0);

    if (btnStart && !prevStart) opts.onStartButton?.();
    const scope = resolveScope();
    if (scope) {
      if (dirY !== 0 && dirY !== prevDirY) moveFocus(dirY > 0 ? 1 : -1);
      if (dirX !== 0 && dirX !== prevDirX) {
        const d: -1 | 1 = dirX > 0 ? 1 : -1;
        if (!(currentEl && scope.contains(currentEl) && stepControl(currentEl, d))) moveFocus(d);
      }
      if (btnA && !prevA) activateCurrent(true);
      if (btnB && !prevB) opts.onEscape?.();
    }

    prevA = btnA;
    prevB = btnB;
    prevStart = btnStart;
    prevDirX = dirX;
    prevDirY = dirY;
  };

  const startGpPoll = (): void => {
    if (gpTimer === null) gpTimer = setInterval(pollGamepad, 50);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('gamepadconnected', startGpPoll);
    if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
      if (navigator.getGamepads().some((p) => p !== null && p.connected)) startGpPoll();
    }
  }

  return {
    focusFirst(scope?: HTMLElement | null): void {
      const s = scope ?? resolveScope();
      if (!s) {
        setFocused(null);
        return;
      }
      const items = getVisibleItems(s);
      const primary = s.querySelector<HTMLElement>('[data-og-primary="true"]');
      setFocused(primary && items.includes(primary) ? primary : items[0] ?? null);
    },
    refresh(): void {
      const s = resolveScope();
      if (!s) {
        setFocused(null);
        return;
      }
      if (!currentEl || !s.contains(currentEl)) {
        const items = getVisibleItems(s);
        const primary = s.querySelector<HTMLElement>('[data-og-primary="true"]');
        setFocused(primary && items.includes(primary) ? primary : items[0] ?? null);
      }
    },
    dispose(): void {
      if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('gamepadconnected', startGpPoll);
      }
      stopGpPoll();
      setFocused(null);
    },
  };
}
