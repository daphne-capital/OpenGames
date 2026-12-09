/**
 * Deterministic 24x12 ASCII minimap & structured TextRenderSnapshot builder
 * for AI coding harnesses and automated inspection.
 */

import { clamp, dist2D, dist3D } from './math.ts';
import type {
  EntityTag,
  GameMode,
  InspectedEntity,
  TextEntitySummary,
  TextRenderSnapshot,
  WorldBounds,
  WorldInspection,
} from './types.ts';

export const MINIMAP_COLS = 24;
export const MINIMAP_ROWS = 12;
export const MAX_RECENT_EVENTS = 16;

const TAG_TOKEN: Readonly<Record<EntityTag, string>> = {
  player: 'P',
  goal: 'G',
  enemy: 'E',
  hazard: '!',
  pickup: 'o',
  projectile: '*',
  solid: '#',
  prop: '.',
};

const TAG_PRIORITY: Readonly<Record<EntityTag, number>> = {
  player: 7,
  goal: 6,
  enemy: 5,
  hazard: 4,
  pickup: 3,
  projectile: 2,
  solid: 1,
  prop: 0,
};

export interface BuildTextSnapshotParams {
  readonly gameId: string;
  readonly mode?: GameMode;
  readonly tick: number;
  readonly time: number;
  readonly seed: number;
  readonly lang?: string;
  readonly inspection: WorldInspection;
  readonly recentEvents?: readonly unknown[];
  readonly stuckTicks?: number;
  readonly extraWarnings?: readonly string[];
}

function hasNonFiniteEntityField(e: InspectedEntity): boolean {
  if (!Number.isFinite(e.x) || !Number.isFinite(e.y)) return true;
  if (e.z !== undefined && !Number.isFinite(e.z)) return true;
  if (e.vx !== undefined && !Number.isFinite(e.vx)) return true;
  if (e.vy !== undefined && !Number.isFinite(e.vy)) return true;
  if (e.vz !== undefined && !Number.isFinite(e.vz)) return true;
  return false;
}

function projectAxisPair(e: InspectedEntity, bounds: WorldBounds): { readonly px: number; readonly py: number } {
  const py = bounds.plane === 'xz' ? (e.z ?? e.y) : e.y;
  return { px: e.x, py };
}

function formatEventItem(ev: unknown): string {
  if (typeof ev === 'string') return ev;
  try {
    return JSON.stringify(ev);
  } catch {
    return String(ev);
  }
}

export function buildTextSnapshot(params: BuildTextSnapshotParams): TextRenderSnapshot {
  const { inspection } = params;
  const bounds = inspection.bounds;
  const isXZ = bounds.plane === 'xz';

  const chars: string[] = new Array<string>(MINIMAP_COLS * MINIMAP_ROWS).fill('.');
  const prios: number[] = new Array<number>(MINIMAP_COLS * MINIMAP_ROWS).fill(0);

  let primaryPlayer: InspectedEntity | undefined;
  let activeCount = 0;
  let foundNaN = false;

  for (let i = 0; i < inspection.entities.length; i++) {
    const ent = inspection.entities[i]!;
    if (hasNonFiniteEntityField(ent)) {
      foundNaN = true;
    }
    if (ent.active !== false) {
      activeCount += 1;
      if (primaryPlayer === undefined && ent.tag === 'player') {
        primaryPlayer = ent;
      }
    }
  }

  const playerFinite =
    primaryPlayer !== undefined &&
    Number.isFinite(primaryPlayer.x) &&
    Number.isFinite(primaryPlayer.y) &&
    (primaryPlayer.z === undefined || Number.isFinite(primaryPlayer.z));

  const spanX = bounds.maxX - bounds.minX;
  const spanY = bounds.maxY - bounds.minY;
  const summaries: TextEntitySummary[] = [];
  let playerOffscreen = false;

  for (let i = 0; i < inspection.entities.length; i++) {
    const ent = inspection.entities[i]!;
    const active = ent.active !== false;
    const { px, py } = projectAxisPair(ent, bounds);
    const coordsFinite = Number.isFinite(px) && Number.isFinite(py);
    const inFrustum =
      coordsFinite &&
      px >= bounds.minX &&
      px <= bounds.maxX &&
      py >= bounds.minY &&
      py <= bounds.maxY;

    if (active && ent === primaryPlayer && !inFrustum) {
      playerOffscreen = true;
    }

    let distToPlayer: number | null = null;
    if (playerFinite && primaryPlayer !== undefined && Number.isFinite(ent.x) && Number.isFinite(ent.y)) {
      if (ent === primaryPlayer) {
        distToPlayer = 0;
      } else if (isXZ || ent.z !== undefined || primaryPlayer.z !== undefined) {
        const ez = ent.z ?? 0;
        const pz = primaryPlayer.z ?? 0;
        if (Number.isFinite(ez)) {
          distToPlayer = Math.round(dist3D(ent.x, ent.y, ez, primaryPlayer.x, primaryPlayer.y, pz) * 1000) / 1000;
        }
      } else {
        distToPlayer = Math.round(dist2D(ent.x, ent.y, primaryPlayer.x, primaryPlayer.y) * 1000) / 1000;
      }
    }

    summaries.push({ ...ent, inFrustum, distToPlayer });

    if (active && inFrustum) {
      const normX = spanX > 1e-9 ? (px - bounds.minX) / spanX : 0.5;
      const normY = spanY > 1e-9 ? (py - bounds.minY) / spanY : 0.5;
      const col = clamp(Math.floor(normX * MINIMAP_COLS), 0, MINIMAP_COLS - 1);
      const row = clamp(Math.floor(normY * MINIMAP_ROWS), 0, MINIMAP_ROWS - 1);
      const cellIdx = row * MINIMAP_COLS + col;
      const prio = TAG_PRIORITY[ent.tag] ?? 0;
      if (prio > (prios[cellIdx] ?? 0)) {
        prios[cellIdx] = prio;
        chars[cellIdx] = TAG_TOKEN[ent.tag] ?? '.';
      }
    }
  }

  const asciiMinimap: string[] = [];
  for (let r = 0; r < MINIMAP_ROWS; r++) {
    const start = r * MINIMAP_COLS;
    asciiMinimap.push(chars.slice(start, start + MINIMAP_COLS).join(''));
  }

  const warningSet = new Set<string>();
  if (foundNaN) warningSet.add('NAN_COORDINATE');
  if (activeCount === 0) warningSet.add('NO_ACTIVE_ENTITIES');
  if (playerOffscreen) warningSet.add('PLAYER_OFFSCREEN');
  if ((params.stuckTicks ?? 0) >= 180) warningSet.add('PLAYER_STUCK_180_TICKS');
  if (params.extraWarnings !== undefined) {
    for (let i = 0; i < params.extraWarnings.length; i++) {
      warningSet.add(params.extraWarnings[i]!);
    }
  }

  const rawEvents = params.recentEvents ?? [];
  const startEv = rawEvents.length > MAX_RECENT_EVENTS ? rawEvents.length - MAX_RECENT_EVENTS : 0;
  const recentEvents: string[] = [];
  for (let i = startEv; i < rawEvents.length; i++) {
    recentEvents.push(formatEventItem(rawEvents[i]));
  }

  const mode: GameMode = params.mode ?? inspection.outcome ?? 'playing';
  return {
    gameId: params.gameId,
    mode,
    tick: params.tick,
    time: Math.round(params.time * 1e6) / 1e6,
    seed: params.seed,
    lang: params.lang ?? 'en',
    score: inspection.score,
    ...(inspection.wave !== undefined ? { wave: inspection.wave } : {}),
    ...(inspection.level !== undefined ? { level: inspection.level } : {}),
    ...(inspection.objective !== undefined ? { objective: inspection.objective } : {}),
    hud: inspection.hud ?? {},
    bounds,
    entities: summaries,
    asciiMinimap,
    recentEvents,
    warnings: Array.from(warningSet),
  };
}
