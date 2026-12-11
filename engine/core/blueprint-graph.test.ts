import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createFlowGraph,
  type FlowBottleneck,
  type FlowEdgeSpec,
  type FlowGraph,
  type FlowGraphSnapshot,
  type FlowMedium,
  type FlowNodeKind,
  type FlowNodeSpec,
} from './blueprint-graph.ts';

function approx(actual: number, expected: number, eps = 1e-9): void {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} to be within ${eps} of ${expected}`);
}

test('1. node/edge validation, medium/resource matching, disconnect, and removeNode cascade', () => {
  const g: FlowGraph = createFlowGraph();

  // Invalid nodes rejected
  assert.equal(g.addNode({ id: '', kind: 'source', capacity: 10 }), false);
  assert.equal(g.addNode({ id: 'badKind', kind: 'invalid' as FlowNodeKind, capacity: 10 }), false);
  assert.equal(g.addNode({ id: 'badMed', kind: 'source', medium: 'plasma' as FlowMedium, capacity: 10 }), false);

  // Valid nodes with clamping & sanitization
  assert.equal(g.addNode({ id: 'src', kind: 'source', medium: 'item', resource: 'iron_ore', capacity: 50, initialStored: 999, produceRate: 10 }), true);
  assert.equal(g.addNode({ id: 'src', kind: 'source', capacity: 50 }), false); // duplicate id
  assert.equal(g.nodeBuffer('src'), 50); // clamped to capacity

  assert.equal(g.addNode({ id: 'store', kind: 'storage', medium: 'item', resource: 'iron_ore', capacity: 40, initialStored: -5 }), true);
  assert.equal(g.nodeBuffer('store'), 0); // negative initialStored sanitized to 0
  assert.equal(g.addNode({ id: 'buf', kind: 'buffer', medium: 'item', resource: 'iron_ore', capacity: 40 }), true);
  assert.equal(g.addNode({ id: 'sink', kind: 'sink', medium: 'item', resource: 'iron_ore', capacity: 30, consumeRate: 10 }), true);
  assert.equal(g.addNode({ id: 'pipe', kind: 'storage', medium: 'fluid', resource: 'water', capacity: 30 }), true);

  // Invalid edges rejected
  assert.equal(g.connect({ id: '', from: 'src', to: 'store', rate: 10 }), false);
  assert.equal(g.connect({ id: 'self', from: 'store', to: 'store', rate: 10 }), false);
  assert.equal(g.connect({ id: 'missing', from: 'src', to: 'nope', rate: 10 }), false);
  assert.equal(g.connect({ id: 'fromSink', from: 'sink', to: 'store', rate: 10 }), false);
  assert.equal(g.connect({ id: 'toSrc', from: 'store', to: 'src', rate: 10 }), false);
  assert.equal(g.connect({ id: 'negRate', from: 'src', to: 'store', rate: -1 }), false);
  assert.equal(g.connect({ id: 'nanRate', from: 'src', to: 'store', rate: Number.NaN }), false);
  assert.equal(g.connect({ id: 'medMismatch', from: 'src', to: 'pipe', medium: 'item', resource: 'iron_ore', rate: 10 }), false);
  assert.equal(g.connect({ id: 'resMismatch', from: 'src', to: 'store', medium: 'item', resource: 'copper_ore', rate: 10 }), false);

  // Valid edges + duplicate id rejection
  const e1: FlowEdgeSpec = { id: 'e1', from: 'src', to: 'store', medium: 'item', resource: 'iron_ore', rate: 10 };
  assert.equal(g.connect(e1), true);
  assert.equal(g.connect(e1), false);
  assert.equal(g.connect({ id: 'e2', from: 'store', to: 'buf', medium: 'item', resource: 'iron_ore', rate: 10 }), true);
  assert.equal(g.connect({ id: 'e3', from: 'buf', to: 'sink', medium: 'item', resource: 'iron_ore', rate: 10 }), true);

  // disconnect and removeNode cascades incident edges cleanly
  assert.equal(g.disconnect('e3'), true);
  assert.equal(g.disconnect('e3'), false);
  assert.equal(g.removeNode('store'), true);
  assert.equal(g.removeNode('store'), false);
  assert.equal(g.nodeBuffer('store'), 0);

  // Re-adding removed node & connecting after cascade works cleanly
  assert.equal(g.addNode({ id: 'store', kind: 'storage', medium: 'item', resource: 'iron_ore', capacity: 40 }), true);
  assert.equal(g.connect(e1), true); // 'e1' was deleted when 'store' was removed
  assert.equal(g.step(1).transferred, 10);
});

test('2. exact mass conservation across source -> storage -> sink and zero-capacity direct sink', () => {
  const nodes: readonly FlowNodeSpec[] = [
    { id: 'mine', kind: 'source', medium: 'item', resource: 'coal', capacity: 100, produceRate: 12 },
    { id: 'silo', kind: 'storage', medium: 'item', resource: 'coal', capacity: 100 },
    { id: 'burner', kind: 'sink', medium: 'item', resource: 'coal', capacity: 100, consumeRate: 12 },
  ];
  const edges: readonly FlowEdgeSpec[] = [
    { id: 'belt1', from: 'mine', to: 'silo', medium: 'item', resource: 'coal', rate: 12 },
    { id: 'belt2', from: 'silo', to: 'burner', medium: 'item', resource: 'coal', rate: 12 },
  ];
  const g = createFlowGraph({ nodes, edges });

  let totalProduced = 0;
  for (let i = 0; i < 20; i += 1) {
    const res = g.step(0.5);
    totalProduced += res.produced;
  }

  const inSystem = g.nodeBuffer('mine') + g.nodeBuffer('silo') + g.nodeBuffer('burner');
  approx(totalProduced, 120);
  approx(inSystem + g.totalDelivered(), totalProduced);
  approx(g.totalDelivered('burner'), g.totalDelivered('coal'));
  approx(g.totalDelivered('coal'), 114); // 1 tick (6 units) remains in-flight in silo
  assert.deepEqual(g.bottlenecks(), []);

  // Zero-capacity direct sink drains every tick without leaking into buffer
  const direct = createFlowGraph({
    nodes: [
      { id: 'src', kind: 'source', capacity: 50, produceRate: 8 },
      { id: 'sink0', kind: 'sink', capacity: 0, consumeRate: 10 },
    ],
    edges: [{ id: 'e', from: 'src', to: 'sink0', rate: 20 }],
  });
  const step1 = direct.step(1);
  approx(step1.delivered, 8);
  approx(direct.nodeBuffer('sink0'), 0);
  approx(direct.totalDelivered('sink0'), 8);
});

test('3. processor conversion ratio, cross-medium fluid->power turbine, and produceRate cap', () => {
  const g = createFlowGraph({
    nodes: [
      { id: 'boiler', kind: 'source', medium: 'fluid', resource: 'steam', capacity: 100, produceRate: 20 },
      {
        id: 'turbine',
        kind: 'processor',
        inputMedium: 'fluid',
        inputResource: 'steam',
        inputCapacity: 100,
        medium: 'power',
        resource: 'mw',
        capacity: 100,
        consumeRate: 10,
        produceRate: 30, // cap: max 30 mw/s -> with ratio 2.5, 10*2.5=25 <= 30
        conversionRatio: 2.5,
      },
      { id: 'grid', kind: 'sink', medium: 'power', resource: 'mw', capacity: 100, consumeRate: 25 },
    ],
    edges: [
      { id: 'pipe', from: 'boiler', to: 'turbine', medium: 'fluid', resource: 'steam', rate: 20 },
      { id: 'wire', from: 'turbine', to: 'grid', medium: 'power', resource: 'mw', rate: 50 },
    ],
  });

  // Tick 1: boiler makes 20 steam -> turbine input receives 20 -> turbine converts 10 steam into 25 mw
  const r1 = g.step(1);
  approx(r1.produced, 20);
  approx(r1.processed, 25);
  approx(g.nodeBuffer('turbine', 'input'), 10);
  approx(g.nodeBuffer('turbine', 'output'), 25);
  approx(r1.delivered, 0);

  // Tick 2: wire delivers 25 mw to grid, turbine converts another 10 steam -> 25 mw
  const r2 = g.step(1);
  approx(r2.delivered, 25);
  approx(g.totalDelivered('mw'), 25);
  approx(g.totalDelivered('grid'), 25);

  // Processor produceRate cap tighter than consumeRate * conversionRatio
  const capped = createFlowGraph({
    nodes: [
      {
        id: 'smelter',
        kind: 'processor',
        capacity: 100,
        inputCapacity: 100,
        initialInputStored: 50,
        consumeRate: 20,
        produceRate: 6, // caps output to 6/s -> consumes only 3/s at ratio 2
        conversionRatio: 2,
      },
    ],
  });
  const rc = capped.step(1);
  approx(rc.processed, 6);
  approx(capped.nodeBuffer('smelter', 'input'), 47);
  approx(capped.nodeBuffer('smelter', 'output'), 6);
});

test('4. priority-ordered splitting, deterministic tie-breaking, and merger contention', () => {
  // Insert edges in reverse order to verify sorting by (priority DESC, id ASC)
  const g = createFlowGraph({
    nodes: [
      { id: 'src', kind: 'source', capacity: 100, produceRate: 10 },
      { id: 'lowSink', kind: 'sink', capacity: 100, consumeRate: 10 },
      { id: 'highSink', kind: 'sink', capacity: 100, consumeRate: 10 },
      { id: 'tieA', kind: 'sink', capacity: 100, consumeRate: 10 },
      { id: 'tieB', kind: 'sink', capacity: 100, consumeRate: 10 },
    ],
    edges: [
      { id: 'e_tie_b', from: 'src', to: 'tieB', rate: 4, priority: 5 },
      { id: 'e_low', from: 'src', to: 'lowSink', rate: 10, priority: 1 },
      { id: 'e_tie_a', from: 'src', to: 'tieA', rate: 4, priority: 5 },
      { id: 'e_high', from: 'src', to: 'highSink', rate: 4, priority: 10 },
    ],
  });

  g.step(1);
  // Allocation order: e_high (4) -> e_tie_a (4) -> e_tie_b (2 left of 10) -> e_low (0)
  approx(g.totalDelivered('highSink'), 4);
  approx(g.totalDelivered('tieA'), 4);
  approx(g.totalDelivered('tieB'), 2);
  approx(g.totalDelivered('lowSink'), 0);

  // Merger contention into limited storage
  const m = createFlowGraph({
    nodes: [
      { id: 's1', kind: 'source', capacity: 20, produceRate: 6 },
      { id: 's2', kind: 'source', capacity: 20, produceRate: 6 },
      { id: 'box', kind: 'storage', capacity: 8 },
    ],
    edges: [
      { id: 'e1', from: 's1', to: 'box', rate: 10, priority: 1 },
      { id: 'e2', from: 's2', to: 'box', rate: 10, priority: 5 },
    ],
  });
  m.step(1);
  approx(m.nodeBuffer('box'), 8);
  approx(m.nodeBuffer('s2'), 0); // higher priority drained completely
  approx(m.nodeBuffer('s1'), 4); // lower priority left 4 backed up
  const bns = m.bottlenecks();
  assert.ok(bns.some((b) => b.kind === 'downstream_full' && b.targetKind === 'node' && b.id === 'box'));
});

test('5. bottleneck detection for edge_capacity, downstream_full, and starved (sorted & immutable)', () => {
  const g = createFlowGraph({
    nodes: [
      { id: 'src', kind: 'source', medium: 'item', resource: 'ore', capacity: 15, produceRate: 10 },
      { id: 'mid', kind: 'buffer', medium: 'item', resource: 'ore', capacity: 100 },
      { id: 'sink', kind: 'sink', medium: 'item', resource: 'ore', capacity: 100, consumeRate: 10 },
    ],
    edges: [
      { id: 'narrow', from: 'src', to: 'mid', medium: 'item', resource: 'ore', rate: 4 },
      { id: 'wide', from: 'mid', to: 'sink', medium: 'item', resource: 'ore', rate: 10 },
    ],
  });

  // Tick 1: src makes 10 -> narrow only carries 4 (edge_capacity!) -> src holds 6, sink starved (0/10)
  const r1 = g.step(1);
  const edgeBn = r1.bottlenecks.find((b) => b.kind === 'edge_capacity');
  assert.ok(edgeBn);
  assert.equal(edgeBn.targetKind, 'edge');
  assert.equal(edgeBn.id, 'narrow');
  approx(edgeBn.demand, 10);
  approx(edgeBn.actual, 4);
  approx(edgeBn.deficit, 6);

  const sinkBn = r1.bottlenecks.find((b) => b.kind === 'starved');
  assert.ok(sinkBn);
  assert.equal(sinkBn.targetKind, 'node');
  assert.equal(sinkBn.id, 'sink');
  approx(sinkBn.deficit, 10);

  // Tick 2: src has 6, wants +10 = 16 > cap 15 -> downstream_full on src (deficit 1)
  const r2 = g.step(1);
  const fullBn = r2.bottlenecks.find((b) => b.kind === 'downstream_full' && b.id === 'src');
  assert.ok(fullBn);
  approx(fullBn.demand, 10);
  approx(fullBn.actual, 9);
  approx(fullBn.deficit, 1);

  // Returned bottlenecks array is a defensive copy
  const copy = g.bottlenecks() as FlowBottleneck[];
  const beforeLen = copy.length;
  copy.pop();
  assert.equal(g.bottlenecks().length, beforeLen);
});

test('6. cyclic graphs conserve mass, node-ID renaming is invariant, and non-positive dt is a no-op', () => {
  // Cycle: A <-> B with initial 10 in A and 4 in B
  const cyc = createFlowGraph({
    nodes: [
      { id: 'a', kind: 'storage', capacity: 20, initialStored: 10 },
      { id: 'b', kind: 'storage', capacity: 20, initialStored: 4 },
    ],
    edges: [
      { id: 'ab', from: 'a', to: 'b', rate: 5 },
      { id: 'ba', from: 'b', to: 'a', rate: 5 },
    ],
  });
  for (let i = 0; i < 15; i += 1) {
    cyc.step(1);
    approx(cyc.nodeBuffer('a') + cyc.nodeBuffer('b'), 14);
  }

  // Node ID ordering invariance: (a -> b -> c) vs (z -> m -> a)
  const makeChain = (s: string, mid: string, k: string): FlowGraph =>
    createFlowGraph({
      nodes: [
        { id: s, kind: 'source', capacity: 50, produceRate: 9 },
        { id: mid, kind: 'storage', capacity: 50 },
        { id: k, kind: 'sink', capacity: 50, consumeRate: 9 },
      ],
      edges: [
        { id: 'e1', from: s, to: mid, rate: 9 },
        { id: 'e2', from: mid, to: k, rate: 9 },
      ],
    });
  const gAsc = makeChain('a', 'b', 'c');
  const gDesc = makeChain('z', 'm', 'a');
  for (let i = 0; i < 12; i += 1) {
    const rA = gAsc.step(0.5);
    const rD = gDesc.step(0.5);
    approx(rA.produced, rD.produced);
    approx(rA.transferred, rD.transferred);
    approx(rA.delivered, rD.delivered);
  }
  approx(gAsc.totalDelivered(), gDesc.totalDelivered());

  // Non-finite and <= 0 dt do not mutate state
  const before = gAsc.snapshot();
  assert.equal(gAsc.step(0).delivered, 0);
  assert.equal(gAsc.step(-2).delivered, 0);
  assert.equal(gAsc.step(Number.NaN).delivered, 0);
  assert.equal(gAsc.step(Number.POSITIVE_INFINITY).delivered, 0);
  assert.deepEqual(gAsc.snapshot(), before);
});

test('7. JSON-safe snapshot/restore replay determinism and atomic invalid-snapshot rejection', () => {
  const g1 = createFlowGraph({
    nodes: [
      { id: 'mine', kind: 'source', medium: 'item', resource: 'ore', capacity: 80, produceRate: 15 },
      { id: 'smelt', kind: 'processor', inputMedium: 'item', inputResource: 'ore', inputCapacity: 60, medium: 'item', resource: 'ingot', capacity: 60, consumeRate: 12, conversionRatio: 0.5 },
      { id: 'vault', kind: 'sink', medium: 'item', resource: 'ingot', capacity: 60, consumeRate: 6 },
    ],
    edges: [
      { id: 'e_ore', from: 'mine', to: 'smelt', medium: 'item', resource: 'ore', rate: 14, priority: 2 },
      { id: 'e_ingot', from: 'smelt', to: 'vault', medium: 'item', resource: 'ingot', rate: 10, priority: 1 },
    ],
  });

  for (let i = 0; i < 10; i += 1) g1.step(0.25);
  const rawJson = JSON.stringify(g1.snapshot());
  const parsed = JSON.parse(rawJson) as FlowGraphSnapshot;

  // Snapshot nodes/edges are sorted lexicographically
  assert.deepEqual(parsed.nodes.map((n) => n.spec.id), ['mine', 'smelt', 'vault']);
  assert.deepEqual(parsed.edges.map((e) => e.id), ['e_ingot', 'e_ore']);

  // Restore into fresh graph and compare 40 future ticks bit-for-bit
  const g2 = createFlowGraph();
  assert.equal(g2.restore(parsed), true);
  for (let i = 0; i < 40; i += 1) {
    const r1 = g1.step(0.25);
    const r2 = g2.step(0.25);
    assert.deepEqual(r2, r1);
  }
  assert.deepEqual(g2.snapshot(), g1.snapshot());

  // Atomic rejection: invalid snapshots return false and preserve existing state
  const untouched = g2.snapshot();
  assert.equal(g2.restore(null as unknown as FlowGraphSnapshot), false);
  assert.equal(g2.restore({ ...parsed, v: 2 as unknown as 1 }), false);
  assert.equal(g2.restore({ ...parsed, edges: [{ id: 'bad', from: 'mine', to: 'vault', medium: 'item', resource: 'ore', rate: 5 }] }), false);
  assert.deepEqual(g2.snapshot(), untouched);
});
