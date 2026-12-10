/**
 * Pure deterministic deck, hand, discard, exhaust, and weighted draft utilities.
 * Designed for deckbuilders, card battlers, tabletop games, and roguelike upgrade drafts.
 */

import type { RngInterface } from './types.ts';

export interface DeckController<TCard> {
  readonly drawPile: readonly TCard[];
  readonly hand: readonly TCard[];
  readonly discardPile: readonly TCard[];
  readonly exhaustPile: readonly TCard[];
  shuffleDraw(rng: RngInterface): void;
  draw(count: number, rng: RngInterface): TCard[];
  peek(count?: number): TCard[];
  discardFromHand(index: number): TCard | null;
  discardHand(): TCard[];
  exhaustFromHand(index: number): TCard | null;
  addToDiscard(card: TCard): void;
  addToDrawTop(card: TCard): void;
  addToDrawBottom(card: TCard): void;
  reshuffleDiscardIntoDraw(rng: RngInterface): number;
  totalCount(): number;
}

export function createDeck<TCard>(initialCards: readonly TCard[], rng?: RngInterface): DeckController<TCard> {
  const drawPile: TCard[] = [...initialCards];
  const hand: TCard[] = [];
  const discardPile: TCard[] = [];
  const exhaustPile: TCard[] = [];

  const shuffleDraw = (r: RngInterface): void => {
    r.shuffle(drawPile);
  };

  if (rng) shuffleDraw(rng);

  const reshuffleDiscardIntoDraw = (r: RngInterface): number => {
    const moved = discardPile.length;
    if (moved === 0) return 0;
    while (discardPile.length > 0) {
      const c = discardPile.pop();
      if (c !== undefined) drawPile.push(c);
    }
    r.shuffle(drawPile);
    return moved;
  };

  return {
    get drawPile() {
      return drawPile;
    },
    get hand() {
      return hand;
    },
    get discardPile() {
      return discardPile;
    },
    get exhaustPile() {
      return exhaustPile;
    },
    shuffleDraw,
    draw(count: number, r: RngInterface): TCard[] {
      const drawn: TCard[] = [];
      const n = Math.max(0, Math.floor(count));
      for (let i = 0; i < n; i++) {
        if (drawPile.length === 0) {
          if (discardPile.length === 0) break;
          reshuffleDiscardIntoDraw(r);
        }
        const card = drawPile.pop();
        if (card === undefined) break;
        hand.push(card);
        drawn.push(card);
      }
      return drawn;
    },
    peek(count = 1): TCard[] {
      const n = Math.max(0, Math.floor(count));
      const start = Math.max(0, drawPile.length - n);
      return drawPile.slice(start).reverse();
    },
    discardFromHand(index: number): TCard | null {
      if (index < 0 || index >= hand.length) return null;
      const [card] = hand.splice(index, 1);
      if (card === undefined) return null;
      discardPile.push(card);
      return card;
    },
    discardHand(): TCard[] {
      const moved = hand.splice(0, hand.length);
      for (const card of moved) discardPile.push(card);
      return moved;
    },
    exhaustFromHand(index: number): TCard | null {
      if (index < 0 || index >= hand.length) return null;
      const [card] = hand.splice(index, 1);
      if (card === undefined) return null;
      exhaustPile.push(card);
      return card;
    },
    addToDiscard(card: TCard): void {
      discardPile.push(card);
    },
    addToDrawTop(card: TCard): void {
      drawPile.push(card);
    },
    addToDrawBottom(card: TCard): void {
      drawPile.unshift(card);
    },
    reshuffleDiscardIntoDraw,
    totalCount(): number {
      return drawPile.length + hand.length + discardPile.length + exhaustPile.length;
    },
  };
}

/** Deterministically draft `count` unique weighted items without replacement (e.g. roguelike relics/upgrades). */
export function draftWeightedUnique<TItem>(
  pool: readonly { readonly item: TItem; readonly weight: number }[],
  count: number,
  rng: RngInterface,
): TItem[] {
  const remaining = pool.filter((p) => p.weight > 0);
  const picks: TItem[] = [];
  const limit = Math.min(Math.max(0, Math.floor(count)), remaining.length);
  for (let i = 0; i < limit; i++) {
    const chosen = rng.weighted(remaining);
    picks.push(chosen);
    const idx = remaining.findIndex((p) => p.item === chosen);
    if (idx >= 0) remaining.splice(idx, 1);
  }
  return picks;
}
