/**
 * Pure deterministic resource/fluid/power blueprint flow graph (`engine/core/blueprint-graph.ts`).
 * Models multi-medium ('item' | 'fluid' | 'power') networks with priority-ordered edges,
 * processors with conversion ratios, exact conservation, bottleneck detection, and JSON-safe
 * `snapshot()` / `restore()`. Zero DOM, wall-clock, or `Math.random()` — safe inside `src/sim/`.
 */

export type FlowMedium = 'item' | 'fluid' | 'power';
export type FlowNodeKind = 'source' | 'processor' | 'storage' | 'sink' | 'buffer';
export type FlowBottleneckKind = 'edge_capacity' | 'downstream_full' | 'starved';

export interface FlowNodeSpec {
  readonly id: string; readonly kind: FlowNodeKind; readonly medium?: FlowMedium; readonly resource?: string;
  readonly capacity: number; readonly initialStored?: number; readonly produceRate?: number; readonly consumeRate?: number;
  readonly inputMedium?: FlowMedium; readonly inputResource?: string; readonly inputCapacity?: number;
  readonly initialInputStored?: number; readonly conversionRatio?: number;
}
export interface FlowEdgeSpec {
  readonly id: string; readonly from: string; readonly to: string;
  readonly medium?: FlowMedium; readonly resource?: string; readonly rate: number; readonly priority?: number;
}
export interface FlowBottleneck {
  readonly kind: FlowBottleneckKind; readonly targetKind: 'node' | 'edge'; readonly id: string;
  readonly medium: FlowMedium; readonly resource: string; readonly demand: number; readonly actual: number; readonly deficit: number;
}
export interface FlowStepResult {
  readonly produced: number; readonly transferred: number; readonly processed: number; readonly delivered: number;
  readonly bottlenecks: ReadonlyArray<FlowBottleneck>;
}
export interface FlowNodeSnapshot { readonly spec: FlowNodeSpec; readonly stored: number; readonly inputStored: number; readonly delivered: number; }
export interface FlowGraphSnapshot {
  readonly v: 1; readonly nodes: ReadonlyArray<FlowNodeSnapshot>; readonly edges: ReadonlyArray<FlowEdgeSpec>;
  readonly totalDelivered: Readonly<Record<string, number>>;
}
export interface FlowGraphInit { readonly nodes?: ReadonlyArray<FlowNodeSpec>; readonly edges?: ReadonlyArray<FlowEdgeSpec>; }
export interface FlowGraph {
  addNode(spec: FlowNodeSpec): boolean;
  removeNode(id: string): boolean;
  connect(spec: FlowEdgeSpec): boolean;
  disconnect(edgeId: string): boolean;
  step(dt: number): FlowStepResult;
  nodeBuffer(id: string, side?: 'output' | 'input'): number;
  totalDelivered(filter?: string): number;
  bottlenecks(): ReadonlyArray<FlowBottleneck>;
  snapshot(): FlowGraphSnapshot;
  restore(snap: FlowGraphSnapshot): boolean;
}

type NodeState = Required<Omit<FlowNodeSpec, 'initialStored' | 'initialInputStored'>> & { stored: number; inputStored: number; delivered: number };
type EdgeState = Required<FlowEdgeSpec>;

const EPS = 1e-9;
const cmpStr = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const nonNeg = (v: number | undefined, fb = 0): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fb);
const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const isMedium = (m: unknown): m is FlowMedium => m === 'item' || m === 'fluid' || m === 'power';
const isKind = (k: unknown): k is FlowNodeKind => k === 'source' || k === 'processor' || k === 'storage' || k === 'buffer' || k === 'sink';

function buildNode(spec: FlowNodeSpec): NodeState | null {
  if (!spec || typeof spec.id !== 'string' || !spec.id || !isKind(spec.kind)) return null;
  if ((spec.medium !== undefined && !isMedium(spec.medium)) || (spec.inputMedium !== undefined && !isMedium(spec.inputMedium))) return null;
  const medium: FlowMedium = spec.medium ?? 'item';
  const resource = typeof spec.resource === 'string' && spec.resource.length > 0 ? spec.resource : medium;
  const capacity = nonNeg(spec.capacity);
  const inputMedium: FlowMedium = spec.inputMedium ?? medium;
  const inputResource = typeof spec.inputResource === 'string' && spec.inputResource.length > 0 ? spec.inputResource : inputMedium;
  const inputCapacity = spec.inputCapacity !== undefined ? nonNeg(spec.inputCapacity) : capacity;
  return {
    id: spec.id, kind: spec.kind, medium, resource, capacity,
    produceRate: nonNeg(spec.produceRate), consumeRate: nonNeg(spec.consumeRate), inputMedium, inputResource, inputCapacity,
    conversionRatio: spec.conversionRatio !== undefined ? nonNeg(spec.conversionRatio) : 1,
    stored: clamp(nonNeg(spec.initialStored), 0, capacity), inputStored: clamp(nonNeg(spec.initialInputStored), 0, inputCapacity), delivered: 0,
  };
}

function buildEdge(spec: FlowEdgeSpec, from: NodeState | undefined, to: NodeState | undefined): EdgeState | null {
  if (!spec || typeof spec.id !== 'string' || !spec.id || !from || !to || spec.from === spec.to) return null;
  if (from.kind === 'sink' || to.kind === 'source' || typeof spec.rate !== 'number' || !Number.isFinite(spec.rate) || spec.rate < 0) return null;
  if (spec.medium !== undefined && !isMedium(spec.medium)) return null;
  const medium: FlowMedium = spec.medium ?? from.medium;
  const resource = typeof spec.resource === 'string' && spec.resource.length > 0 ? spec.resource : medium;
  const toMed = to.kind === 'processor' ? to.inputMedium : to.medium, toRes = to.kind === 'processor' ? to.inputResource : to.resource;
  if (from.medium !== medium || from.resource !== resource || toMed !== medium || toRes !== resource) return null;
  return { id: spec.id, from: spec.from, to: spec.to, medium, resource, rate: spec.rate, priority: typeof spec.priority === 'number' && Number.isFinite(spec.priority) ? spec.priority : 0 };
}

export function createFlowGraph(init?: FlowGraphInit): FlowGraph {
  const nodes = new Map<string, NodeState>(), edges = new Map<string, EdgeState>(), deliveredByRes = new Map<string, number>();
  let totalDeliveredAll = 0, lastBottlenecks: FlowBottleneck[] = [];

  const addNode = (spec: FlowNodeSpec): boolean => { const n = spec && !nodes.has(spec.id) ? buildNode(spec) : null; if (!n) return false; nodes.set(n.id, n); return true; };
  const removeNode = (id: string): boolean => { if (!nodes.delete(id)) return false; for (const [eid, e] of edges) if (e.from === id || e.to === id) edges.delete(eid); return true; };
  const connect = (spec: FlowEdgeSpec): boolean => { const e = spec && !edges.has(spec.id) ? buildEdge(spec, nodes.get(spec.from), nodes.get(spec.to)) : null; if (!e) return false; edges.set(e.id, e); return true; };

  const step = (dt: number): FlowStepResult => {
    if (!Number.isFinite(dt) || dt <= 0) return { produced: 0, transferred: 0, processed: 0, delivered: 0, bottlenecks: lastBottlenecks.slice() };
    const bnMap = new Map<string, { kind: FlowBottleneckKind; targetKind: 'node' | 'edge'; id: string; medium: FlowMedium; resource: string; demand: number; actual: number }>();
    const addBn = (kind: FlowBottleneckKind, targetKind: 'node' | 'edge', id: string, medium: FlowMedium, resource: string, demand: number, actual: number): void => {
      if (demand - actual <= EPS) return;
      const key = `${kind}:${targetKind}:${id}`, prev = bnMap.get(key);
      if (prev) { prev.demand += demand; prev.actual += actual; } else bnMap.set(key, { kind, targetKind, id, medium, resource, demand, actual });
    };
    const sortedNodes = Array.from(nodes.values()).sort((a, b) => cmpStr(a.id, b.id));
    let produced = 0, transferred = 0, processed = 0, delivered = 0;

    for (const n of sortedNodes) {
      if (n.kind !== 'source' || n.produceRate <= 0) continue;
      const want = n.produceRate * dt, made = Math.min(want, Math.max(0, n.capacity - n.stored));
      n.stored += made; produced += made;
      if (made + EPS < want) addBn('downstream_full', 'node', n.id, n.medium, n.resource, want, made);
    }
    const sendable = new Map<string, number>(), receivable = new Map<string, number>();
    for (const n of sortedNodes) {
      sendable.set(n.id, n.kind === 'sink' ? 0 : n.stored);
      receivable.set(n.id, n.kind === 'source' ? 0 : n.kind === 'processor' ? Math.max(0, n.inputCapacity - n.inputStored)
        : n.kind === 'sink' && n.capacity <= 0 ? n.consumeRate * dt : Math.max(0, n.capacity - n.stored));
    }
    for (const e of Array.from(edges.values()).sort((a, b) => (b.priority !== a.priority ? b.priority - a.priority : cmpStr(a.id, b.id)))) {
      const from = nodes.get(e.from)!, to = nodes.get(e.to)!;
      const availSrc = sendable.get(e.from) ?? 0, availDst = receivable.get(e.to) ?? 0, maxEdge = e.rate * dt, moved = Math.min(availSrc, availDst, maxEdge);
      if (moved > 0) {
        from.stored = Math.max(0, from.stored - moved); sendable.set(e.from, Math.max(0, availSrc - moved));
        if (to.kind === 'processor') to.inputStored = Math.min(to.inputCapacity, to.inputStored + moved);
        else to.stored = to.kind === 'sink' && to.capacity <= 0 ? to.stored + moved : Math.min(to.capacity, to.stored + moved);
        receivable.set(e.to, Math.max(0, availDst - moved)); transferred += moved;
      }
      if (Math.min(availSrc, availDst) > maxEdge + EPS) addBn('edge_capacity', 'edge', e.id, e.medium, e.resource, Math.min(availSrc, availDst), moved);
      if (Math.min(availSrc, maxEdge) > availDst + EPS) addBn('downstream_full', 'node', to.id, e.medium, e.resource, Math.min(availSrc, maxEdge), moved);
    }
    for (const n of sortedNodes) {
      if (n.kind === 'processor') {
        const r = n.conversionRatio, maxIn = n.consumeRate > 0 ? n.consumeRate * dt : (n.produceRate > 0 && r > 0 ? (n.produceRate * dt) / r : 0);
        const targetIn = n.produceRate > 0 && r > 0 ? Math.min(maxIn, (n.produceRate * dt) / r) : maxIn;
        if (targetIn <= EPS) continue;
        const availIn = n.inputStored, usedIn = Math.min(targetIn, availIn, r > 0 ? Math.max(0, n.capacity - n.stored) / r : Number.POSITIVE_INFINITY), madeOut = usedIn * r;
        n.inputStored = Math.max(0, n.inputStored - usedIn); n.stored = Math.min(n.capacity, n.stored + madeOut); processed += madeOut;
        if (availIn + EPS < targetIn) addBn('starved', 'node', n.id, n.inputMedium, n.inputResource, targetIn, Math.min(targetIn, availIn));
        if (r > 0 && madeOut + EPS < Math.min(targetIn, availIn) * r) addBn('downstream_full', 'node', n.id, n.medium, n.resource, Math.min(targetIn, availIn) * r, madeOut);
      } else if (n.kind === 'sink' && n.consumeRate > 0) {
        const want = n.consumeRate * dt, used = Math.min(want, n.stored);
        n.stored = Math.max(0, n.stored - used); n.delivered += used; delivered += used; totalDeliveredAll += used;
        deliveredByRes.set(n.resource, (deliveredByRes.get(n.resource) ?? 0) + used);
        if (used + EPS < want) addBn('starved', 'node', n.id, n.medium, n.resource, want, used);
      }
    }
    lastBottlenecks = Array.from(bnMap.values())
      .sort((a, b) => cmpStr(a.kind, b.kind) || cmpStr(a.targetKind, b.targetKind) || cmpStr(a.id, b.id))
      .map((b) => ({ ...b, deficit: Math.max(0, b.demand - b.actual) }));
    return { produced, transferred, processed, delivered, bottlenecks: lastBottlenecks.slice() };
  };

  if (init?.nodes) for (const n of init.nodes) addNode(n);
  if (init?.edges) for (const e of init.edges) connect(e);

  return {
    addNode, removeNode, connect, disconnect: (edgeId) => edges.delete(edgeId), step,
    nodeBuffer: (id, side = 'output') => { const n = nodes.get(id); return !n ? 0 : side === 'input' ? n.inputStored : n.stored; },
    totalDelivered: (filter) => (!filter ? totalDeliveredAll : nodes.has(filter) ? nodes.get(filter)!.delivered : (deliveredByRes.get(filter) ?? 0)),
    bottlenecks: () => lastBottlenecks.slice(),
    snapshot(): FlowGraphSnapshot {
      const totals: Record<string, number> = {};
      for (const [res, amt] of Array.from(deliveredByRes.entries()).sort(([a], [b]) => cmpStr(a, b))) totals[res] = amt;
      return {
        v: 1, totalDelivered: totals,
        nodes: Array.from(nodes.values()).sort((a, b) => cmpStr(a.id, b.id)).map((n) => ({
          spec: { id: n.id, kind: n.kind, medium: n.medium, resource: n.resource, capacity: n.capacity, produceRate: n.produceRate, consumeRate: n.consumeRate, inputMedium: n.inputMedium, inputResource: n.inputResource, inputCapacity: n.inputCapacity, conversionRatio: n.conversionRatio },
          stored: n.stored, inputStored: n.inputStored, delivered: n.delivered,
        })),
        edges: Array.from(edges.values()).sort((a, b) => cmpStr(a.id, b.id)).map((e) => ({ id: e.id, from: e.from, to: e.to, medium: e.medium, resource: e.resource, rate: e.rate, priority: e.priority })),
      };
    },
    restore(snap: FlowGraphSnapshot): boolean {
      if (!snap || typeof snap !== 'object' || snap.v !== 1 || !Array.isArray(snap.nodes) || !Array.isArray(snap.edges)) return false;
      const nextNodes = new Map<string, NodeState>(), nextEdges = new Map<string, EdgeState>(), nextRes = new Map<string, number>();
      for (const entry of snap.nodes) {
        const node = entry && typeof entry === 'object' && entry.spec && !nextNodes.has(entry.spec.id) ? buildNode(entry.spec) : null;
        if (!node) return false;
        node.stored = clamp(nonNeg(entry.stored), 0, node.capacity);
        node.inputStored = clamp(nonNeg(entry.inputStored), 0, node.inputCapacity);
        node.delivered = nonNeg(entry.delivered);
        nextNodes.set(node.id, node);
      }
      for (const eSpec of snap.edges) {
        const edge = eSpec && !nextEdges.has(eSpec.id) ? buildEdge(eSpec, nextNodes.get(eSpec.from), nextNodes.get(eSpec.to)) : null;
        if (!edge) return false;
        nextEdges.set(edge.id, edge);
      }
      let nextAll = 0;
      if (snap.totalDelivered && typeof snap.totalDelivered === 'object') {
        for (const [res, val] of Object.entries(snap.totalDelivered)) { const amt = nonNeg(val); if (res && amt > 0) { nextRes.set(res, amt); nextAll += amt; } }
      }
      nodes.clear(); edges.clear(); deliveredByRes.clear();
      nextNodes.forEach((v, k) => nodes.set(k, v)); nextEdges.forEach((v, k) => edges.set(k, v)); nextRes.forEach((v, k) => deliveredByRes.set(k, v));
      totalDeliveredAll = nextAll; lastBottlenecks = [];
      return true;
    },
  };
}
