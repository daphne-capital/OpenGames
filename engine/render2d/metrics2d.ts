import type { VisualMetrics } from '../core/types.ts';
import type { Palette2D } from './palettes.ts';
import type { Material2D } from './renderer2d.ts';

const PROJECTILE_ID_RE = /^(?:proj|projectile|bullet|laser|shot|bolt|missile|beam)(?:$|[_:-]|\d)/i;

interface ActorDrawStat {
  sprites: number;
  styled: number;
  raw: number;
}

/**
 * Mechanical per-frame 2D craft & telemetry accumulator for `Stage2D.getVisualMetrics()`.
 */
export class VisualMetricsTracker2D {
  private readonly drawnTexIds = new Set<string>();
  private readonly actorStats = new Map<string, ActorDrawStat>();
  private pendingLayer = true;
  private activeLayers = 0;
  private litSubparts = 0;
  private hasHeroBox = false;
  private heroMinX = Infinity;
  private heroMaxX = -Infinity;
  private heroMinY = Infinity;
  private heroMaxY = -Infinity;
  private lastSnapshot: Partial<VisualMetrics> | null = null;

  resetFrame(): void {
    this.drawnTexIds.clear();
    this.actorStats.clear();
    this.pendingLayer = true;
    this.activeLayers = 0;
    this.litSubparts = 0;
    this.hasHeroBox = false;
    this.heroMinX = Infinity;
    this.heroMaxX = -Infinity;
    this.heroMinY = Infinity;
    this.heroMaxY = -Infinity;
    this.lastSnapshot = null;
  }

  markLayer(): void {
    this.pendingLayer = true;
  }

  commitDraw(isLitSubpart: boolean, texId?: string): void {
    if (this.pendingLayer) {
      this.activeLayers += 1;
      this.pendingLayer = false;
    }
    if (isLitSubpart) this.litSubparts += 1;
    if (texId !== undefined) this.drawnTexIds.add(texId);
  }

  recordEntity(
    entityId: string | undefined,
    screenX: number,
    screenY: number,
    extX: number,
    extY: number,
    kind: 'sprite' | Material2D,
  ): void {
    if (!entityId) return;
    if (entityId === 'player') {
      this.hasHeroBox = true;
      if (screenX - extX < this.heroMinX) this.heroMinX = screenX - extX;
      if (screenX + extX > this.heroMaxX) this.heroMaxX = screenX + extX;
      if (screenY - extY < this.heroMinY) this.heroMinY = screenY - extY;
      if (screenY + extY > this.heroMaxY) this.heroMaxY = screenY + extY;
    }

    if (PROJECTILE_ID_RE.test(entityId)) return;
    let stat = this.actorStats.get(entityId);
    if (!stat) {
      stat = { sprites: 0, styled: 0, raw: 0 };
      this.actorStats.set(entityId, stat);
    }
    if (kind === 'sprite') stat.sprites += 1;
    else if (kind === 'lit' || kind === 'gouache' || kind === 'gloss') stat.styled += 1;
    else if (kind === 'flat' || kind === 'emissive') stat.raw += 1;
  }

  buildSnapshot(
    registeredTexIds: Iterable<string>,
    totalInstances: number,
    pal: Palette2D,
    bloomStrength: number,
    debugGridActive: boolean,
  ): Partial<VisualMetrics> {
    const heroW = this.hasHeroBox ? Math.max(0, this.heroMaxX - this.heroMinX) : 0;
    const heroH = this.hasHeroBox ? Math.max(0, this.heroMaxY - this.heroMinY) : 0;
    const allTex = new Set<string>(registeredTexIds);
    for (const id of this.drawnTexIds) allTex.add(id);

    let rawPrimitiveActors = 0;
    for (const stat of this.actorStats.values()) {
      if (stat.sprites === 0 && stat.styled === 0 && stat.raw >= 1 && stat.raw <= 2) {
        rawPrimitiveActors += 1;
      }
    }

    return {
      backend: '2d',
      heroScreenWidthPx: +heroW.toFixed(1),
      heroScreenHeightPx: +heroH.toFixed(1),
      heroScreenSizePx: +Math.max(heroW, heroH).toFixed(1),
      boundTextures: allTex.size,
      litMaterialsOrSubparts: this.litSubparts,
      rawPrimitiveActors,
      depthLayers: Math.max(1, this.activeLayers),
      trianglesOrInstances: totalInstances,
      bloomThreshold: pal.bloomThreshold,
      bloomStrength,
      debugGridActive,
    };
  }

  finalizeFrame(snapshot: Partial<VisualMetrics>): void {
    this.lastSnapshot = snapshot;
  }

  getLastSnapshot(): Partial<VisualMetrics> | null {
    return this.lastSnapshot;
  }
}
