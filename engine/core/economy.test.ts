import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createMarketEconomy,
  type MarketCommoditySpec,
  type MarketEconomy,
  type MarketEconomySnapshot,
  type MarketQuote,
} from './economy.ts';
import { createRng } from './rng.ts';

function approx(actual: number, expected: number, eps = 1e-9): void {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} to be within ${eps} of ${expected}`);
}

test('1. power-law supply/demand elasticity, price bounds, and sorted quotes', () => {
  const specs: readonly MarketCommoditySpec[] = [
    { id: 'spice', basePrice: 100, minPrice: 25, maxPrice: 400, initialSupply: 100, initialDemand: 100, elasticity: 1, spread: 0.1 },
    { id: 'iron', basePrice: 50, minPrice: 200, maxPrice: 10, initialSupply: 50, initialDemand: 200, elasticity: 0.5, spread: 0.04 },
    { id: '', basePrice: 999 }, // empty id ignored
  ];
  const econ: MarketEconomy = createMarketEconomy(specs);

  // Quotes are sorted lexicographically by id
  const all: ReadonlyArray<MarketQuote> = econ.quotes();
  assert.deepEqual(all.map((q) => q.id), ['iron', 'spice']);
  assert.equal(econ.quote('unknown'), null);

  // At equilibrium (supply == demand), spice midPrice == basePrice
  const spice0 = econ.quote('spice')!;
  approx(spice0.midPrice, 100);
  approx(spice0.buyPrice, 105);
  approx(spice0.sellPrice, 95);
  approx(spice0.spread, 0.1);

  // Iron has demand/supply = 4, elasticity 0.5 -> 50 * sqrt(4) = 100 (swapped min/max normalized to [10, 200])
  const iron0 = econ.quote('iron')!;
  approx(iron0.midPrice, 100);
  approx(iron0.buyPrice, 102);
  approx(iron0.sellPrice, 98);

  // Extreme demand spike clamps to maxPrice; extreme supply glut clamps to minPrice
  const spiked = econ.adjustDemand('spice', 900)!; // ratio = 10 -> raw 1000 -> clamped 400
  approx(spiked.midPrice, 400);
  approx(spiked.buyPrice, 420);
  approx(spiked.sellPrice, 380);

  const glut = econ.adjustSupply('spice', 100_000)!; // ratio tiny -> clamped 25
  approx(glut.midPrice, 25);
  approx(glut.buyPrice, 26.25);
  approx(glut.sellPrice, 23.75);

  // Non-finite adjustments are rejected cleanly
  assert.equal(econ.adjustSupply('spice', Number.NaN), null);
  assert.equal(econ.adjustDemand('spice', Number.POSITIVE_INFINITY), null);
  assert.equal(econ.adjustSupply('missing', 10), null);
});

test('2. buy/sell spread, market impact, and zero round-trip arbitrage', () => {
  const econ = createMarketEconomy([
    { id: 'gold', basePrice: 100, initialSupply: 100, initialDemand: 100, elasticity: 1, spread: 0.06 },
    { id: 'wheat', basePrice: 20, initialSupply: 100, initialDemand: 100, elasticity: 1, spread: 0 },
  ]);

  // Invalid trades return null
  assert.equal(econ.buy('missing', 5), null);
  assert.equal(econ.buy('gold', 0), null);
  assert.equal(econ.buy('gold', -3), null);
  assert.equal(econ.buy('gold', Number.NaN), null);
  assert.equal(econ.sell('gold', 0), null);
  assert.equal(econ.sell('gold', Number.POSITIVE_INFINITY), null);

  // Buying tightens supply and lifts midPrice
  const before = econ.quote('gold')!;
  const bought = econ.buy('gold', 20)!;
  assert.equal(bought.qty, 20);
  assert.equal(bought.realizedProfit, 0);
  assert.ok(bought.quote.supply < before.supply);
  assert.ok(bought.quote.midPrice > before.midPrice);
  assert.ok(bought.unitPrice > before.buyPrice && bought.unitPrice < bought.quote.buyPrice);

  // Immediately selling the same 20 units back MUST lose the spread (never arbitrageable!)
  const sold = econ.sell('gold', 20)!;
  approx(sold.quote.supply, before.supply);
  approx(sold.quote.midPrice, before.midPrice);
  assert.ok(sold.realizedProfit < 0);
  approx(econ.netProfit('gold'), sold.total - bought.total);
  assert.equal(econ.holding('gold'), 0);
  assert.equal(econ.avgCost('gold'), 0);

  // With zero spread, immediate buy-then-sell round-trip is exact conservation (0 profit)
  const wBuy = econ.buy('wheat', 25)!;
  const wSell = econ.sell('wheat', 25)!;
  approx(wSell.realizedProfit, 0);
  approx(wBuy.total, wSell.total);
});

test('3. weighted-average cost-basis ledger across multi-lot trades and external sales', () => {
  const econ = createMarketEconomy([
    { id: 'ore', basePrice: 10, initialSupply: 1000, initialDemand: 1000, elasticity: 0, spread: 0 },
    { id: 'gem', basePrice: 50, initialSupply: 1000, initialDemand: 1000, elasticity: 1, spread: 0 },
  ]);

  // Elasticity 0 keeps ore midPrice fixed at 10; test gem with demand shifts for exact prices
  const buy1 = econ.buy('gem', 10)!; // avg mid ~50.251...
  assert.equal(econ.holding('gem'), 10);
  approx(econ.avgCost('gem'), buy1.unitPrice);

  // Demand doubles -> gem price jumps -> buy 10 more at higher price
  econ.adjustDemand('gem', 1000);
  const buy2 = econ.buy('gem', 10)!;
  assert.equal(econ.holding('gem'), 20);
  const expectedAvg = (buy1.total + buy2.total) / 20;
  approx(econ.avgCost('gem'), expectedAvg);

  // Partial sell of 8 units uses weighted average cost basis
  const sell1 = econ.sell('gem', 8)!;
  assert.equal(econ.holding('gem'), 12);
  approx(econ.avgCost('gem'), expectedAvg);
  approx(sell1.realizedProfit, sell1.total - expectedAvg * 8);

  // Liquidate remaining 12 units -> holding & avgCost return to exact 0
  const sell2 = econ.sell('gem', 12)!;
  assert.equal(econ.holding('gem'), 0);
  assert.equal(econ.avgCost('gem'), 0);
  approx(econ.netProfit('gem'), sell1.total + sell2.total - (buy1.total + buy2.total));

  // Selling externally acquired ore (e.g. mined, 0 held) records full proceeds as realized profit
  const mineSell = econ.sell('ore', 5)!;
  approx(mineSell.total, 50);
  approx(mineSell.realizedProfit, 50);
  assert.equal(econ.holding('ore'), 0);
  approx(econ.netProfit(), econ.netProfit('gem') + econ.netProfit('ore'));
  assert.equal(econ.netProfit('missing'), 0);
});

test('4. deterministic tick(rng?) mean reversion, drift, and seeded shocks', () => {
  // Without rng: mean reversion pulls perturbed supply/demand back toward baseline
  const revEcon = createMarketEconomy([
    { id: 'grain', basePrice: 40, initialSupply: 100, initialDemand: 100, elasticity: 1, meanReversion: 0.5, volatility: 0.2 },
    { id: 'relic', basePrice: 100, initialSupply: 100, initialDemand: 100, elasticity: 1, meanReversion: 0, drift: 0.1 },
  ]);
  revEcon.adjustSupply('grain', -60); // supply = 40 -> price = 100
  approx(revEcon.quote('grain')!.midPrice, 100);
  revEcon.tick(); // supply = 40 + (100 - 40) * 0.5 = 70
  approx(revEcon.quote('grain')!.supply, 70);
  revEcon.tick(); // supply = 70 + (100 - 70) * 0.5 = 85
  approx(revEcon.quote('grain')!.supply, 85);
  // Relic demand drifts +10% per tick deterministically without rng
  approx(revEcon.quote('relic')!.demand, 121);

  // With rng: identical seeds produce bit-for-bit identical multi-tick trajectories
  const makeSpecs = (): MarketCommoditySpec[] => [
    { id: 'silk', basePrice: 80, initialSupply: 100, initialDemand: 100, elasticity: 0.8, volatility: 0.25, meanReversion: 0.2 },
    { id: 'tea', basePrice: 30, initialSupply: 120, initialDemand: 90, elasticity: 0.6, volatility: 0.15, meanReversion: 0.1 },
  ];
  const econA = createMarketEconomy(makeSpecs());
  const econB = createMarketEconomy(makeSpecs());
  const econC = createMarketEconomy(makeSpecs());
  const rngA = createRng(1337);
  const rngB = createRng(1337);
  const rngC = createRng(4242);

  for (let i = 0; i < 20; i++) {
    assert.deepEqual(econA.tick(rngA), econB.tick(rngB));
    econC.tick(rngC);
  }
  assert.deepEqual(econA.snapshot(), econB.snapshot());
  assert.notDeepEqual(econA.history('silk'), econC.history('silk'));
});

test('5. fixed-capacity per-commodity price history ring buffer', () => {
  const econ = createMarketEconomy(
    [{ id: 'fuel', basePrice: 10, initialSupply: 100, initialDemand: 100, elasticity: 1, meanReversion: 0, drift: 0.1 }],
    { historyLimit: 4 },
  );

  // Initial price is recorded at creation
  assert.deepEqual(econ.history('fuel'), [10]);
  assert.deepEqual(econ.history('unknown'), []);

  // Collect 6 ticks -> ring buffer retains exact last 4 midPrices oldest-to-newest
  const seen: number[] = [10];
  for (let i = 0; i < 6; i++) {
    const [q] = econ.tick();
    seen.push(q!.midPrice);
  }
  const hist = econ.history('fuel');
  assert.equal(hist.length, 4);
  assert.deepEqual(hist, seen.slice(-4));

  // Defensive copy check
  (hist as number[]).push(9999);
  assert.equal(econ.history('fuel').length, 4);

  // historyLimit = 1 edge case always holds only the latest price
  const single = createMarketEconomy(
    [{ id: 'salt', basePrice: 5, initialSupply: 100, initialDemand: 100, elasticity: 1, drift: 0.2, meanReversion: 0 }],
    { historyLimit: 1 },
  );
  const [q1] = single.tick();
  const [q2] = single.tick();
  assert.notEqual(q1!.midPrice, q2!.midPrice);
  assert.deepEqual(single.history('salt'), [q2!.midPrice]);
});

test('6. JSON-safe snapshot/restore and deterministic post-restore continuation', () => {
  const specs: readonly MarketCommoditySpec[] = [
    { id: 'copper', basePrice: 25, initialSupply: 150, initialDemand: 120, elasticity: 0.75, spread: 0.08, volatility: 0.2 },
    { id: 'amber', basePrice: 120, initialSupply: 60, initialDemand: 80, elasticity: 0.9, spread: 0.05, volatility: 0.18 },
  ];
  const econA = createMarketEconomy(specs, { historyLimit: 6 });
  const rngA = createRng(9001);

  econA.buy('copper', 15);
  econA.buy('amber', 8);
  for (let i = 0; i < 8; i++) econA.tick(rngA);
  econA.sell('copper', 6);
  econA.tick(rngA);

  const snap: MarketEconomySnapshot = econA.snapshot();
  const roundTripped = JSON.parse(JSON.stringify(snap)) as MarketEconomySnapshot;
  assert.deepEqual(roundTripped, snap);
  assert.equal(roundTripped.tick, 9);
  assert.equal(roundTripped.commodities.copper?.history.length, 6);

  const econB = createMarketEconomy(specs, { historyLimit: 6 });
  econB.restore(roundTripped);
  assert.deepEqual(econB.snapshot(), snap);
  assert.equal(econB.holding('copper'), econA.holding('copper'));
  approx(econB.avgCost('copper'), econA.avgCost('copper'));
  approx(econB.netProfit(), econA.netProfit());

  // Stepping both forward with synchronized RNGs produces identical state
  const rngNextA = createRng(777);
  const rngNextB = createRng(777);
  for (let i = 0; i < 10; i++) {
    assert.deepEqual(econA.tick(rngNextA), econB.tick(rngNextB));
  }
  assert.deepEqual(econA.sell('copper', 9), econB.sell('copper', 9));
  assert.deepEqual(econA.snapshot(), econB.snapshot());

  // Restore gracefully sanitizes missing/invalid entries
  econB.restore({
    tick: -5,
    commodities: {
      copper: { supply: -10, demand: Number.NaN, holding: -2, costBasis: 50, realizedProfit: Number.NaN, history: [] },
    },
  });
  assert.equal(econB.snapshot().tick, 0);
  approx(econB.quote('copper')!.supply, 150);
  approx(econB.quote('copper')!.demand, 120);
  assert.equal(econB.holding('copper'), 0);
  assert.equal(econB.netProfit('copper'), 0);
  assert.equal(econB.history('copper').length, 1);
  approx(econB.quote('amber')!.supply, 60);
});
