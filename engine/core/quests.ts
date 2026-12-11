/**
 * Pure deterministic quest & multi-step objective tracker (`engine/core/quests.ts`).
 * Parallel/sequential objectives, clamped integer counters, event broadcasting,
 * prerequisite auto-unlocking, deterministic timers, and JSON snapshots.
 * Zero DOM, wall-clock, or `Math.random()` dependencies — safe inside `src/sim/`.
 */

export type QuestStatus = 'locked' | 'available' | 'active' | 'completed' | 'failed';
export type QuestEventKind = 'unlocked' | 'activated' | 'progress' | 'objectiveCompleted' | 'completed' | 'failed' | 'abandoned';

export interface QuestObjectiveSpec {
  readonly id: string; readonly description: string; readonly target?: number; readonly eventKey?: string; readonly optional?: boolean;
}
export interface QuestSpec<TReward = unknown> {
  readonly id: string; readonly title: string; readonly description?: string;
  readonly prerequisites?: readonly string[]; readonly objectives: readonly QuestObjectiveSpec[];
  readonly sequential?: boolean; readonly timeLimitSec?: number; readonly autoActivate?: boolean;
  readonly reward?: TReward; readonly tags?: readonly string[];
}
export interface QuestObjectiveState extends QuestObjectiveSpec {
  readonly progress: number; readonly target: number; readonly completed: boolean; readonly optional: boolean;
}
export interface QuestState<TReward = unknown> {
  readonly id: string; readonly title: string; readonly description?: string;
  readonly status: QuestStatus; readonly sequential: boolean; readonly prerequisites: readonly string[];
  readonly objectives: readonly QuestObjectiveState[]; readonly timeLimitSec: number | null;
  readonly remainingSec: number | null; readonly reward?: TReward; readonly tags: readonly string[]; readonly failReason?: string;
}
export interface QuestEvent<TReward = unknown> {
  readonly kind: QuestEventKind; readonly questId: string; readonly objectiveId?: string;
  readonly progress?: number; readonly target?: number; readonly reward?: TReward; readonly reason?: string;
}
export interface QuestTrackerOptions<TReward = unknown> {
  readonly onComplete?: (state: QuestState<TReward>, reward: TReward | undefined) => void;
  readonly onFail?: (state: QuestState<TReward>, reason?: string) => void;
  readonly onEvent?: (event: QuestEvent<TReward>, state: QuestState<TReward>) => void;
}
export interface QuestEntrySnapshot {
  readonly id: string; readonly status: QuestStatus; readonly progress: readonly number[];
  readonly remainingSec: number | null; readonly failReason?: string;
}
export interface QuestSnapshot { readonly quests: readonly QuestEntrySnapshot[]; }

export interface QuestTracker<TReward = unknown> {
  get(questId: string): QuestState<TReward> | null;
  getStatus(questId: string): QuestStatus | null;
  list(): readonly QuestState<TReward>[];
  listByStatus(status: QuestStatus): readonly QuestState<TReward>[];
  canActivate(questId: string): boolean;
  activate(questId: string): boolean;
  advanceObjective(questId: string, objectiveId: string, delta?: number): boolean;
  recordEvent(eventKey: string, amount?: number): readonly QuestEvent<TReward>[];
  fail(questId: string, reason?: string): boolean;
  abandon(questId: string): boolean;
  step(dt: number): readonly QuestEvent<TReward>[];
  snapshot(): QuestSnapshot;
  restore(snap: QuestSnapshot): void;
  reset(): void;
}

interface NormObj { readonly id: string; readonly description: string; readonly target: number; readonly optional: boolean; readonly eventKey?: string; }
interface Entry<TReward> {
  readonly spec: QuestSpec<TReward>; readonly prereqs: readonly string[]; readonly objs: readonly NormObj[];
  readonly sequential: boolean; readonly timeLimitSec: number | null; readonly tags: readonly string[];
  status: QuestStatus; progress: number[]; remainingSec: number | null; failReason?: string;
}

const EPS = 1e-9;
const STATUS_SET = new Set<QuestStatus>(['locked', 'available', 'active', 'completed', 'failed']);
const normList = (items?: readonly string[]): string[] => Array.from(new Set((items ?? []).filter((s) => s.length > 0)));
const normTarget = (v?: number): number => (typeof v === 'number' && Number.isFinite(v) && v >= 1 ? Math.floor(v) : 1);
const normLimit = (v?: number): number | null => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);

export function createQuestTracker<TReward = unknown>(
  specs: readonly QuestSpec<TReward>[],
  options: QuestTrackerOptions<TReward> = {},
): QuestTracker<TReward> {
  const entries = new Map<string, Entry<TReward>>();
  const order: string[] = [];
  for (const spec of specs) {
    if (!spec.id || entries.has(spec.id)) continue;
    const objs: NormObj[] = spec.objectives.filter((o) => o.id.length > 0).map((o) => ({
      id: o.id, description: o.description, target: normTarget(o.target), optional: Boolean(o.optional), ...(o.eventKey ? { eventKey: o.eventKey } : {}),
    }));
    const timeLimitSec = normLimit(spec.timeLimitSec);
    entries.set(spec.id, {
      spec, prereqs: normList(spec.prerequisites), objs, sequential: Boolean(spec.sequential),
      timeLimitSec, tags: normList(spec.tags), status: 'locked', progress: objs.map(() => 0), remainingSec: timeLimitSec,
    });
    order.push(spec.id);
  }

  const toState = (q: Entry<TReward>): QuestState<TReward> => ({
    id: q.spec.id, title: q.spec.title, ...(q.spec.description !== undefined ? { description: q.spec.description } : {}),
    status: q.status, sequential: q.sequential, prerequisites: [...q.prereqs],
    objectives: q.objs.map((o, i) => { const p = q.progress[i] ?? 0; return { ...o, progress: p, completed: p >= o.target }; }),
    timeLimitSec: q.timeLimitSec, remainingSec: q.remainingSec, ...(q.spec.reward !== undefined ? { reward: q.spec.reward } : {}),
    tags: [...q.tags], ...(q.failReason !== undefined ? { failReason: q.failReason } : {}),
  });
  const emit = (q: Entry<TReward>, ev: QuestEvent<TReward>, out?: QuestEvent<TReward>[]): void => { out?.push(ev); options.onEvent?.(ev, toState(q)); };
  const isObjOpen = (q: Entry<TReward>, idx: number): boolean => !q.sequential || q.objs.slice(0, idx).every((o, j) => o.optional || (q.progress[j] ?? 0) >= o.target);
  const isDone = (q: Entry<TReward>): boolean => {
    if (q.objs.length === 0) return false;
    const all = q.objs.map((o, i) => ({ o, i })), req = all.filter(({ o }) => !o.optional);
    return (req.length > 0 ? req : all).every(({ o, i }) => (q.progress[i] ?? 0) >= o.target);
  };
  const setFresh = (q: Entry<TReward>, status: QuestStatus): void => { q.status = status; q.progress = q.objs.map(() => 0); q.remainingSec = q.timeLimitSec; delete q.failReason; };
  const unlockDeps = (out?: QuestEvent<TReward>[]): void => {
    for (const id of order) {
      const q = entries.get(id)!;
      if (q.status !== 'locked' || !q.prereqs.every((p) => entries.get(p)?.status === 'completed')) continue;
      q.status = 'available'; emit(q, { kind: 'unlocked', questId: id }, out);
      if (q.spec.autoActivate && q.status === 'available') { setFresh(q, 'active'); emit(q, { kind: 'activated', questId: id }, out); }
    }
  };
  const failOne = (q: Entry<TReward>, reason?: string, out?: QuestEvent<TReward>[]): boolean => {
    if (q.status !== 'active') return false;
    q.status = 'failed'; q.failReason = reason;
    const st = toState(q);
    emit(q, { kind: 'failed', questId: q.spec.id, ...(reason !== undefined ? { reason } : {}) }, out);
    options.onFail?.(st, reason);
    return true;
  };
  const advanceOne = (q: Entry<TReward>, idx: number, delta: number, out?: QuestEvent<TReward>[]): boolean => {
    const o = q.objs[idx];
    if (q.status !== 'active' || !o || !Number.isFinite(delta) || !isObjOpen(q, idx)) return false;
    const amt = Math.trunc(delta), prev = q.progress[idx] ?? 0, next = Math.max(0, Math.min(o.target, prev + amt));
    if (amt === 0 || next === prev) return false;
    q.progress[idx] = next;
    emit(q, { kind: 'progress', questId: q.spec.id, objectiveId: o.id, progress: next, target: o.target }, out);
    if (prev < o.target && next >= o.target) emit(q, { kind: 'objectiveCompleted', questId: q.spec.id, objectiveId: o.id, progress: next, target: o.target }, out);
    if (q.status === 'active' && isDone(q)) {
      q.status = 'completed'; const st = toState(q);
      emit(q, { kind: 'completed', questId: q.spec.id, ...(q.spec.reward !== undefined ? { reward: q.spec.reward } : {}) }, out);
      options.onComplete?.(st, q.spec.reward); unlockDeps(out);
    }
    return true;
  };
  const initAll = (): void => { for (const id of order) { const q = entries.get(id)!; setFresh(q, q.prereqs.length === 0 ? (q.spec.autoActivate ? 'active' : 'available') : 'locked'); } };
  initAll();

  return {
    get: (id) => { const q = entries.get(id); return q ? toState(q) : null; },
    getStatus: (id) => entries.get(id)?.status ?? null,
    list: () => order.map((id) => toState(entries.get(id)!)),
    listByStatus: (status) => order.map((id) => entries.get(id)!).filter((q) => q.status === status).map(toState),
    canActivate: (id) => entries.get(id)?.status === 'available',
    activate: (id) => { const q = entries.get(id); if (!q || q.status !== 'available') return false; setFresh(q, 'active'); emit(q, { kind: 'activated', questId: id }); return true; },
    advanceObjective: (id, objId, delta = 1) => { const q = entries.get(id); const idx = q ? q.objs.findIndex((o) => o.id === objId) : -1; return q && idx >= 0 ? advanceOne(q, idx, delta) : false; },
    recordEvent(eventKey, amount = 1) {
      if (!eventKey || !Number.isFinite(amount)) return [];
      const out: QuestEvent<TReward>[] = [], activeIds = order.filter((id) => entries.get(id)!.status === 'active');
      for (const id of activeIds) {
        const q = entries.get(id)!; if (q.status !== 'active') continue;
        const hits = q.objs.map((o, i) => ({ o, i })).filter(({ o, i }) => o.eventKey === eventKey && isObjOpen(q, i));
        for (const { i } of hits) { if (q.status !== 'active') break; advanceOne(q, i, amount, out); }
      }
      return out;
    },
    fail: (id, reason) => { const q = entries.get(id); return q ? failOne(q, reason) : false; },
    abandon: (id) => { const q = entries.get(id); if (!q || q.status !== 'active') return false; setFresh(q, 'available'); emit(q, { kind: 'abandoned', questId: id }); return true; },
    step(dt) {
      if (!Number.isFinite(dt) || dt <= 0) return [];
      const out: QuestEvent<TReward>[] = [], timedIds = order.filter((id) => { const q = entries.get(id)!; return q.status === 'active' && q.remainingSec !== null; });
      for (const id of timedIds) {
        const q = entries.get(id)!; if (q.status !== 'active' || q.remainingSec === null) continue;
        q.remainingSec = Math.max(0, q.remainingSec - dt);
        if (q.remainingSec <= EPS) { q.remainingSec = 0; failOne(q, 'timeout', out); }
      }
      return out;
    },
    snapshot: () => ({ quests: order.map((id) => { const q = entries.get(id)!; return { id, status: q.status, progress: [...q.progress], remainingSec: q.remainingSec, ...(q.failReason !== undefined ? { failReason: q.failReason } : {}) }; }) }),
    restore(snap) {
      initAll();
      for (const item of snap.quests) {
        const q = entries.get(item.id); if (!q || !STATUS_SET.has(item.status)) continue;
        q.status = item.status;
        q.progress = q.objs.map((o, i) => { const v = item.progress[i]; return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(o.target, Math.trunc(v))) : 0; });
        q.remainingSec = q.timeLimitSec === null ? null : typeof item.remainingSec === 'number' && Number.isFinite(item.remainingSec) ? Math.max(0, Math.min(q.timeLimitSec, item.remainingSec)) : q.timeLimitSec;
        if (typeof item.failReason === 'string') q.failReason = item.failReason; else delete q.failReason;
      }
    },
    reset: initAll,
  };
}
