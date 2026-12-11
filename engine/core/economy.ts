/**
 * Pure deterministic commodity market & economy simulation.
 * Safe inside `src/sim/` for tycoons, trading sims, RPGs, and survival economies.
 */
import type { RngInterface } from './types.ts';

const MIN_LEVEL = 0.01, MAX_SPREAD = 0.95;

export interface MarketCommoditySpec {
  readonly id: string;
  readonly basePrice: number;
  readonly minPrice?: number;
  readonly maxPrice?: number;
  readonly initialSupply?: number;
  readonly initialDemand?: number;
  readonly elasticity?: number;
  readonly spread?: number;
  readonly meanReversion?: number;
  readonly volatility?: number;
  readonly drift?: number;
}

export interface MarketEconomyOptions {
  readonly spread?: number;
  readonly historyLimit?: number;
  readonly meanReversion?: number;
  readonly volatility?: number;
}

export interface MarketQuote {
  readonly id: string;
  readonly midPrice: number;
  readonly buyPrice: number;
  readonly sellPrice: number;
  readonly supply: number;
  readonly demand: number;
  readonly spread: number;
}

export interface MarketTradeResult {
  readonly id: string;
  readonly qty: number;
  readonly unitPrice: number;
  readonly total: number;
  readonly realizedProfit: number;
  readonly quote: MarketQuote;
}

export interface MarketCommoditySnapshot {
  readonly supply: number;
  readonly demand: number;
  readonly holding: number;
  readonly costBasis: number;
  readonly realizedProfit: number;
  readonly history: readonly number[];
}

export interface MarketEconomySnapshot {
  readonly tick: number;
  readonly commodities: Readonly<Record<string, MarketCommoditySnapshot>>;
}

export interface MarketEconomy {
  quote(id: string): MarketQuote | null;
  quotes(): ReadonlyArray<MarketQuote>;
  buy(id: string, qty?: number): MarketTradeResult | null;
  sell(id: string, qty?: number): MarketTradeResult | null;
  adjustSupply(id: string, delta: number): MarketQuote | null;
  adjustDemand(id: string, delta: number): MarketQuote | null;
  tick(rng?: RngInterface): ReadonlyArray<MarketQuote>;
  history(id: string): ReadonlyArray<number>;
  holding(id: string): number;
  avgCost(id: string): number;
  netProfit(id?: string): number;
  snapshot(): MarketEconomySnapshot;
  restore(data: MarketEconomySnapshot): void;
}

interface CommodityState {
  readonly id: string;
  readonly cfg: { readonly base: number; readonly min: number; readonly max: number; readonly s0: number; readonly d0: number; readonly el: number; readonly sp: number; readonly rev: number; readonly vol: number; readonly drift: number };
  supply: number; demand: number; holding: number; costBasis: number; realizedProfit: number;
  ring: number[]; head: number; len: number;
}

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const pos = (v: number | undefined, fb: number): number => (v !== undefined && Number.isFinite(v) && v > 0 ? v : fb);
const nonNeg = (v: number | undefined, fb: number): number => (v !== undefined && Number.isFinite(v) && v >= 0 ? v : fb);
const posInt = (q: number): number => (Number.isFinite(q) && q > 0 ? Math.floor(q) : 0);

export function createMarketEconomy(specs: readonly MarketCommoditySpec[], opts?: MarketEconomyOptions): MarketEconomy {
  const cap = Math.max(1, posInt(opts?.historyLimit ?? 64) || 64);
  const defSp = clamp(nonNeg(opts?.spread, 0.05), 0, MAX_SPREAD), defRev = clamp(nonNeg(opts?.meanReversion, 0.15), 0, 1), defVol = clamp(nonNeg(opts?.volatility, 0.1), 0, 0.9);
  const states = new Map<string, CommodityState>();
  let tickCount = 0;

  const pushHist = (st: CommodityState, price: number): void => {
    if (st.len < cap) st.ring[st.len++] = price;
    else { st.ring[st.head] = price; st.head = (st.head + 1) % cap; }
  };
  const readHist = (st: CommodityState): number[] => {
    const out: number[] = [];
    for (let i = 0; i < st.len; i++) { const v = st.ring[(st.head + i) % cap]; if (v !== undefined) out.push(v); }
    return out;
  };
  const computeQuote = (st: CommodityState): MarketQuote => {
    const { base, min, max, el, sp } = st.cfg;
    const midPrice = clamp(base * Math.pow(Math.max(MIN_LEVEL, st.demand) / Math.max(MIN_LEVEL, st.supply), el), min, max);
    const half = sp * 0.5;
    return { id: st.id, midPrice, buyPrice: midPrice * (1 + half), sellPrice: midPrice * (1 - half), supply: st.supply, demand: st.demand, spread: sp };
  };

  for (const s of specs) {
    if (!s.id) continue;
    const base = pos(s.basePrice, 1), rMin = pos(s.minPrice, base * 0.2), rMax = pos(s.maxPrice, base * 5);
    const s0 = Math.max(MIN_LEVEL, pos(s.initialSupply, 100)), d0 = Math.max(MIN_LEVEL, pos(s.initialDemand, 100));
    const st: CommodityState = {
      id: s.id,
      cfg: { base, min: Math.min(rMin, rMax, base), max: Math.max(rMin, rMax, base), s0, d0, el: nonNeg(s.elasticity, 0.7), sp: clamp(nonNeg(s.spread, defSp), 0, MAX_SPREAD), rev: clamp(nonNeg(s.meanReversion, defRev), 0, 1), vol: clamp(nonNeg(s.volatility, defVol), 0, 0.9), drift: s.drift !== undefined && Number.isFinite(s.drift) ? clamp(s.drift, -0.5, 0.5) : 0 },
      supply: s0, demand: d0, holding: 0, costBasis: 0, realizedProfit: 0, ring: [], head: 0, len: 0,
    };
    pushHist(st, computeQuote(st).midPrice);
    states.set(st.id, st);
  }
  const ids = Array.from(states.keys()).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const trade = (id: string, qty: number, side: 'buy' | 'sell'): MarketTradeResult | null => {
    const st = states.get(id), n = posInt(qty);
    if (!st || n <= 0) return null;
    const beforeMid = computeQuote(st).midPrice;
    st.supply = Math.max(MIN_LEVEL, st.supply + (side === 'buy' ? -n : n));
    const after = computeQuote(st);
    const unitPrice = 0.5 * (beforeMid + after.midPrice) * (1 + (side === 'buy' ? 0.5 : -0.5) * st.cfg.sp);
    const total = unitPrice * n;
    let realizedProfit = 0;
    if (side === 'buy') { st.holding += n; st.costBasis += total; }
    else {
      const matched = Math.min(st.holding, n);
      const costRemoved = matched > 0 ? (st.costBasis / st.holding) * matched : 0;
      st.holding -= matched;
      st.costBasis = st.holding === 0 ? 0 : Math.max(0, st.costBasis - costRemoved);
      realizedProfit = total - costRemoved;
      st.realizedProfit += realizedProfit;
    }
    return { id, qty: n, unitPrice, total, realizedProfit, quote: after };
  };
  const adjust = (id: string, field: 'supply' | 'demand', delta: number): MarketQuote | null => {
    const st = states.get(id);
    if (!st || !Number.isFinite(delta)) return null;
    st[field] = Math.max(MIN_LEVEL, st[field] + delta);
    return computeQuote(st);
  };
  return {
    quote: (id) => { const st = states.get(id); return st ? computeQuote(st) : null; },
    quotes: () => ids.map((id) => computeQuote(states.get(id)!)),
    buy: (id, qty = 1) => trade(id, qty, 'buy'),
    sell: (id, qty = 1) => trade(id, qty, 'sell'),
    adjustSupply: (id, delta) => adjust(id, 'supply', delta),
    adjustDemand: (id, delta) => adjust(id, 'demand', delta),
    tick: (rng) => {
      tickCount += 1;
      return ids.map((id) => {
        const st = states.get(id)!, { s0, d0, rev, vol, drift } = st.cfg;
        st.supply += (s0 - st.supply) * rev; st.demand += (d0 - st.demand) * rev;
        if (drift !== 0) st.demand *= Math.max(0.1, 1 + drift);
        if (rng && vol > 0) { st.demand *= Math.max(0.1, 1 + rng.range(-1, 1) * vol); st.supply *= Math.max(0.1, 1 + rng.range(-1, 1) * vol * 0.5); }
        st.supply = Math.max(MIN_LEVEL, st.supply); st.demand = Math.max(MIN_LEVEL, st.demand);
        const q = computeQuote(st); pushHist(st, q.midPrice); return q;
      });
    },
    history: (id) => { const st = states.get(id); return st ? readHist(st) : []; },
    holding: (id) => states.get(id)?.holding ?? 0,
    avgCost: (id) => { const st = states.get(id); return st && st.holding > 0 ? st.costBasis / st.holding : 0; },
    netProfit: (id) => (id !== undefined ? (states.get(id)?.realizedProfit ?? 0) : ids.reduce((a, k) => a + states.get(k)!.realizedProfit, 0)),
    snapshot: () => {
      const commodities: Record<string, MarketCommoditySnapshot> = {};
      for (const id of ids) { const st = states.get(id)!; commodities[id] = { supply: st.supply, demand: st.demand, holding: st.holding, costBasis: st.costBasis, realizedProfit: st.realizedProfit, history: readHist(st) }; }
      return { tick: tickCount, commodities };
    },
    restore: (data) => {
      tickCount = Number.isFinite(data.tick) && data.tick >= 0 ? Math.floor(data.tick) : 0;
      for (const id of ids) {
        const st = states.get(id)!, snap = data.commodities?.[id];
        st.ring = []; st.head = 0; st.len = 0;
        st.supply = Math.max(MIN_LEVEL, pos(snap?.supply, st.cfg.s0)); st.demand = Math.max(MIN_LEVEL, pos(snap?.demand, st.cfg.d0));
        st.holding = snap ? posInt(snap.holding) : 0; st.costBasis = st.holding > 0 ? nonNeg(snap?.costBasis, 0) : 0;
        st.realizedProfit = snap && Number.isFinite(snap.realizedProfit) ? snap.realizedProfit : 0;
        if (Array.isArray(snap?.history)) for (const p of snap.history) if (Number.isFinite(p) && p > 0) pushHist(st, p);
        if (st.len === 0) pushHist(st, computeQuote(st).midPrice);
      }
    },
  };
}
