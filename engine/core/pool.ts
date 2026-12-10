/**
 * Pre-allocated deterministic Object Pool and double-buffered EventQueue.
 * Zero steady-state per-tick heap allocations.
 */

import { OpenGamesDiagnosticError } from './diagnostics.ts';

export interface PoolOptions<T> {
  readonly capacity: number;
  readonly create: () => T;
  readonly reset?: (item: T) => void;
  readonly autoGrow?: boolean;
}

export class Pool<T> {
  private readonly items: T[] = [];
  private readonly indexMap = new Map<T, number>();
  private readonly iterScratch: T[] = [];
  private readonly createFn: () => T;
  private readonly resetFn: ((item: T) => void) | undefined;
  private readonly autoGrow: boolean;
  private activeLen = 0;

  constructor(options: PoolOptions<T>);
  constructor(capacity: number, create: () => T, reset?: (item: T) => void);
  constructor(create: () => T, capacity?: number, reset?: (item: T) => void);
  constructor(
    arg0: PoolOptions<T> | number | (() => T),
    arg1?: (() => T) | number,
    arg2?: (item: T) => void,
  ) {
    let initialCapacity: number;
    if (typeof arg0 === 'number') {
      initialCapacity = arg0;
      if (typeof arg1 !== 'function') {
        throw new OpenGamesDiagnosticError({
          code: 'POOL_INVALID_FACTORY',
          message: 'Pool requires a factory function as second argument when first argument is capacity.',
          suggestedFix: 'new Pool(64, () => ({ x: 0, y: 0, active: true })) // see docs/API.md',
          docRef: 'docs/API.md#pool',
        });
      }
      this.createFn = arg1;
      this.resetFn = arg2;
      this.autoGrow = true;
    } else if (typeof arg0 === 'function') {
      this.createFn = arg0;
      initialCapacity = typeof arg1 === 'number' ? arg1 : 64;
      this.resetFn = arg2;
      this.autoGrow = true;
    } else {
      initialCapacity = arg0.capacity;
      this.createFn = arg0.create;
      this.resetFn = arg0.reset;
      this.autoGrow = arg0.autoGrow ?? true;
    }

    const cap = Math.max(0, Math.trunc(initialCapacity));
    for (let i = 0; i < cap; i++) {
      const item = this.createFn();
      this.indexMap.set(item, i);
      this.items.push(item);
    }
  }

  get activeCount(): number {
    return this.activeLen;
  }

  get capacity(): number {
    return this.items.length;
  }

  get availableCount(): number {
    return this.items.length - this.activeLen;
  }

  acquire(): T {
    if (this.activeLen >= this.items.length) {
      if (!this.autoGrow) {
        throw new OpenGamesDiagnosticError({
          code: 'POOL_EXHAUSTED',
          message: `Pool capacity (${this.items.length}) exhausted with autoGrow=false.`,
          suggestedFix: 'Increase Pool capacity or enable autoGrow / use tryAcquire() (see docs/API.md).',
          docRef: 'docs/API.md#pool',
        });
      }
      const extra = this.createFn();
      this.indexMap.set(extra, this.items.length);
      this.items.push(extra);
    }
    const item = this.items[this.activeLen]!;
    this.activeLen += 1;
    if (this.resetFn !== undefined) {
      this.resetFn(item);
    }
    return item;
  }

  tryAcquire(): T | null {
    if (this.activeLen >= this.items.length) {
      return null;
    }
    const item = this.items[this.activeLen]!;
    this.activeLen += 1;
    if (this.resetFn !== undefined) {
      this.resetFn(item);
    }
    return item;
  }

  release(item: T): boolean {
    const idx = this.indexMap.get(item);
    if (idx === undefined || idx >= this.activeLen) {
      return false;
    }
    const lastActiveIdx = this.activeLen - 1;
    if (idx !== lastActiveIdx) {
      const lastItem = this.items[lastActiveIdx]!;
      this.items[idx] = lastItem;
      this.items[lastActiveIdx] = item;
      this.indexMap.set(lastItem, idx);
      this.indexMap.set(item, lastActiveIdx);
    }
    this.activeLen = lastActiveIdx;
    return true;
  }

  releaseAll(): void {
    this.activeLen = 0;
  }

  forEachActive(callback: (item: T, index: number) => void): void {
    const snapLen = this.activeLen;
    if (snapLen === 0) return;
    this.iterScratch.length = snapLen;
    for (let i = 0; i < snapLen; i++) {
      this.iterScratch[i] = this.items[i]!;
    }
    let visited = 0;
    for (let i = 0; i < snapLen; i++) {
      const current = this.iterScratch[i]!;
      const curIdx = this.indexMap.get(current);
      if (curIdx !== undefined && curIdx < this.activeLen) {
        callback(current, visited);
        visited += 1;
      }
    }
    this.iterScratch.length = 0;
  }
}

export class EventQueue<T> {
  private writeBuf: T[] = [];
  private readBuf: T[] = [];

  get size(): number {
    return this.writeBuf.length;
  }

  emit(ev: T): void {
    this.writeBuf.push(ev);
  }

  drain(): readonly T[] {
    this.readBuf.length = 0;
    const drained = this.writeBuf;
    this.writeBuf = this.readBuf;
    this.readBuf = drained;
    return drained;
  }

  clear(): void {
    this.writeBuf.length = 0;
    this.readBuf.length = 0;
  }
}
