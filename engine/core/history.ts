/**
 * Pure deterministic immutable-snapshot undo/redo history stack.
 * Ideal for puzzle games, tactical turn rewinds, level editors, and builders.
 */

export interface HistoryStackOptions<T> {
  readonly maxDepth?: number;
  readonly clone?: (value: T) => T;
}

export interface HistoryStack<T> {
  current(): T;
  push(state: T): void;
  undo(): T | null;
  redo(): T | null;
  canUndo(): boolean;
  canRedo(): boolean;
  depth(): number;
  clear(nextInitial?: T): void;
}

function defaultClone<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

export function createHistoryStack<T>(
  initialState: T,
  opts?: HistoryStackOptions<T>,
): HistoryStack<T> {
  const clone = opts?.clone ?? defaultClone<T>;
  const rawMax = opts?.maxDepth ?? 100;
  const maxDepth = Number.isFinite(rawMax) ? Math.max(1, Math.floor(rawMax)) : 100;

  let stack: T[] = [clone(initialState)];
  let cursor = 0;

  return {
    current(): T {
      return clone(stack[cursor]!);
    },

    push(state: T): void {
      if (cursor < stack.length - 1) {
        stack.length = cursor + 1;
      }
      stack.push(clone(state));
      cursor = stack.length - 1;
      if (stack.length > maxDepth) {
        const overflow = stack.length - maxDepth;
        stack.splice(0, overflow);
        cursor = Math.max(0, cursor - overflow);
      }
    },

    undo(): T | null {
      if (cursor <= 0) return null;
      cursor -= 1;
      return clone(stack[cursor]!);
    },

    redo(): T | null {
      if (cursor >= stack.length - 1) return null;
      cursor += 1;
      return clone(stack[cursor]!);
    },

    canUndo(): boolean {
      return cursor > 0;
    },

    canRedo(): boolean {
      return cursor < stack.length - 1;
    },

    depth(): number {
      return stack.length;
    },

    clear(nextInitial?: T): void {
      const seed = nextInitial !== undefined ? nextInitial : stack[cursor]!;
      stack = [clone(seed)];
      cursor = 0;
    },
  };
}
