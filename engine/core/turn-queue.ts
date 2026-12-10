/**
 * Pure deterministic turn / initiative / action-point scheduler.
 * Suitable for tactical RPGs, turn-based strategy, roguelikes, and tabletop games.
 */

export interface TurnActor {
  readonly id: string;
  speed: number;
  energy: number;
  active: boolean;
}

export interface TurnQueue {
  readonly round: number;
  readonly activeId: string | null;
  readonly actors: readonly TurnActor[];
  add(id: string, speed?: number): void;
  remove(id: string): boolean;
  setActive(id: string, active: boolean): void;
  setSpeed(id: string, speed: number): void;
  nextTurn(): string | null;
  peekOrder(count?: number): string[];
  reset(): void;
}

const THRESHOLD = 100;

export function createTurnQueue(initial: readonly { readonly id: string; readonly speed?: number }[] = []): TurnQueue {
  const actors: TurnActor[] = initial.map((a) => ({
    id: a.id,
    speed: Math.max(1, a.speed ?? 10),
    energy: 0,
    active: true,
  }));
  let round = 1;
  let activeId: string | null = null;
  let turnsTaken = 0;

  const pickNextFrom = (list: TurnActor[]): TurnActor | null => {
    const alive = list.filter((a) => a.active);
    if (alive.length === 0) return null;
    for (let guard = 0; guard < 200; guard++) {
      let best: TurnActor | null = null;
      for (const a of alive) {
        if (a.energy >= THRESHOLD) {
          if (!best || a.energy > best.energy || (a.energy === best.energy && a.speed > best.speed)) {
            best = a;
          }
        }
      }
      if (best) {
        best.energy -= THRESHOLD;
        return best;
      }
      for (const a of alive) a.energy += a.speed;
    }
    return alive[0] ?? null;
  };

  return {
    get round() {
      return round;
    },
    get activeId() {
      return activeId;
    },
    get actors() {
      return actors;
    },
    add(id: string, speed = 10): void {
      const existing = actors.find((a) => a.id === id);
      if (existing) {
        existing.speed = Math.max(1, speed);
        existing.active = true;
        return;
      }
      actors.push({ id, speed: Math.max(1, speed), energy: 0, active: true });
    },
    remove(id: string): boolean {
      const idx = actors.findIndex((a) => a.id === id);
      if (idx < 0) return false;
      actors.splice(idx, 1);
      if (activeId === id) activeId = null;
      return true;
    },
    setActive(id: string, active: boolean): void {
      const actor = actors.find((a) => a.id === id);
      if (actor) actor.active = active;
    },
    setSpeed(id: string, speed: number): void {
      const actor = actors.find((a) => a.id === id);
      if (actor) actor.speed = Math.max(1, speed);
    },
    nextTurn(): string | null {
      const aliveCount = actors.filter((a) => a.active).length;
      const chosen = pickNextFrom(actors);
      activeId = chosen?.id ?? null;
      if (chosen && aliveCount > 0) {
        turnsTaken += 1;
        round = Math.floor((turnsTaken - 1) / aliveCount) + 1;
      }
      return activeId;
    },
    peekOrder(count = 6): string[] {
      const clone: TurnActor[] = actors.map((a) => ({ ...a }));
      const order: string[] = [];
      const n = Math.max(0, Math.floor(count));
      for (let i = 0; i < n; i++) {
        const chosen = pickNextFrom(clone);
        if (!chosen) break;
        order.push(chosen.id);
      }
      return order;
    },
    reset(): void {
      round = 1;
      activeId = null;
      turnsTaken = 0;
      for (const a of actors) a.energy = 0;
    },
  };
}
