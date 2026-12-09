import {
  clamp,
  dist2D,
  normalizeSafe2D,
  type InputSnapshot,
  type InspectedEntity,
  type SimInitContext,
  type SimTickContext,
  type WorldInspection,
} from '@engine';

export type Starter2DAction = 'left' | 'right' | 'up' | 'down' | 'dash';
export type Starter2DEvent =
  | { readonly kind: 'pickup'; readonly x: number; readonly y: number; readonly points: number }
  | { readonly kind: 'hit'; readonly x: number; readonly y: number }
  | { readonly kind: 'dash'; readonly x: number; readonly y: number };

export interface SparkOrb2D { id: string; x: number; y: number; active: boolean; phase: number; }
export interface DroneHazard2D {
  id: string; x: number; y: number; vx: number; vy: number; radius: number; rotorAngle: number;
}
export type GalleryFocus2D = 'all' | 'hero' | 'enemy' | 'pickup' | null;

export interface StarterWorld2D {
  scene: string | null;
  galleryFocus: GalleryFocus2D;
  px: number; py: number;
  vx: number; vy: number;
  angle: number;
  stridePhase: number;
  hp: number; maxHp: number;
  score: number; wave: number;
  dashCd: number; dashTimer: number; invuln: number;
  orbs: SparkOrb2D[];
  drones: DroneHazard2D[];
}

export const WORLD_W = 960;
export const WORLD_H = 540;
export const DASH_COOLDOWN = 0.9;

function resolveGalleryFocus(scene: string | null, params: Readonly<Record<string, string>>): GalleryFocus2D {
  if (!scene) return null;
  if (scene === 'gallery:hero') return 'hero';
  if (scene === 'gallery:enemy') return 'enemy';
  if (scene === 'gallery:pickup') return 'pickup';
  if (scene === 'gallery' || scene.startsWith('gallery:')) {
    const sub = params['id'] ?? params['entry'] ?? scene.slice(8);
    if (sub === 'hero' || sub === 'enemy' || sub === 'pickup') return sub;
    return 'all';
  }
  return null;
}

export function createStarterWorld2D(ctx: SimInitContext): StarterWorld2D {
  const galleryFocus = resolveGalleryFocus(ctx.scene, ctx.params);
  if (galleryFocus !== null) {
    const cy = WORLD_H * 0.52;
    const heroX = galleryFocus === 'all' ? WORLD_W * 0.28 : WORLD_W * 0.5;
    const orbs: SparkOrb2D[] = galleryFocus === 'all' || galleryFocus === 'pickup'
      ? [{ id: 'orb_0', x: WORLD_W * 0.5, y: cy, active: true, phase: 0 }]
      : [];
    const drones: DroneHazard2D[] = galleryFocus === 'all' || galleryFocus === 'enemy'
      ? [{
          id: 'drone_0',
          x: galleryFocus === 'all' ? WORLD_W * 0.72 : WORLD_W * 0.5,
          y: cy, vx: 90, vy: 24, radius: 20, rotorAngle: 0.4,
        }]
      : [];
    return {
      scene: ctx.scene, galleryFocus, px: heroX, py: cy, vx: 0, vy: 0,
      angle: Math.PI * 0.5, stridePhase: 0, hp: 3, maxHp: 3, score: 140, wave: 2,
      dashCd: 0, dashTimer: 0, invuln: 0, orbs, drones,
    };
  }

  const orbs: SparkOrb2D[] = [];
  for (let i = 0; i < 7; i += 1) {
    orbs.push({
      id: `orb_${i}`,
      x: ctx.rng.range(92, WORLD_W - 92),
      y: ctx.rng.range(84, WORLD_H - 84),
      active: true,
      phase: ctx.rng.range(0, Math.PI * 2),
    });
  }
  const drones: DroneHazard2D[] = [];
  for (let i = 0; i < 4; i += 1) {
    const a = ctx.rng.angle(), spd = ctx.rng.range(112, 172);
    drones.push({
      id: `drone_${i}`,
      x: ctx.rng.range(104, WORLD_W - 104),
      y: ctx.rng.range(82, 184),
      vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
      radius: 20, rotorAngle: ctx.rng.angle(),
    });
  }
  return {
    scene: ctx.scene, galleryFocus: null,
    px: WORLD_W * 0.5, py: WORLD_H * 0.72, vx: 0, vy: 0, angle: -Math.PI * 0.5,
    stridePhase: 0, hp: 3, maxHp: 3, score: 0, wave: 1,
    dashCd: 0, dashTimer: 0, invuln: 0, orbs, drones,
  };
}

export function stepStarterWorld2D(
  w: StarterWorld2D,
  input: InputSnapshot<Starter2DAction>,
  ctx: SimTickContext<Starter2DEvent>,
): void {
  if (w.galleryFocus !== null) {
    w.angle = Math.PI * 0.5 + Math.sin(ctx.time * 1.15) * 0.42;
    w.stridePhase = ctx.time * 2.6;
    for (const d of w.drones) {
      d.rotorAngle += ctx.dt * 4.2;
      d.vx = Math.cos(ctx.time * 0.9) * 90;
      d.vy = Math.sin(ctx.time * 0.9) * 55;
    }
    return;
  }

  const mx = input.moveX || input.axis('left', 'right');
  const my = input.moveY || input.axis('up', 'down');
  const dir = normalizeSafe2D(mx, my);

  if (w.dashCd > 0) w.dashCd = Math.max(0, w.dashCd - ctx.dt);
  if (w.dashTimer > 0) w.dashTimer = Math.max(0, w.dashTimer - ctx.dt);
  if (w.invuln > 0) w.invuln = Math.max(0, w.invuln - ctx.dt);

  let speed = 285;
  if (input.pressed('dash', 4) && w.dashCd <= 0) {
    speed = 620;
    w.dashCd = DASH_COOLDOWN;
    w.dashTimer = 0.2;
    w.vx += (dir.len > 0.05 ? dir.x : Math.cos(w.angle)) * 340;
    w.vy += (dir.len > 0.05 ? dir.y : Math.sin(w.angle)) * 340;
    ctx.emit({ kind: 'dash', x: w.px, y: w.py });
  }

  w.vx += (dir.x * speed - w.vx) * Math.min(1, ctx.dt * 11);
  w.vy += (dir.y * speed - w.vy) * Math.min(1, ctx.dt * 11);
  w.px = clamp(w.px + w.vx * ctx.dt, 34, WORLD_W - 34);
  w.py = clamp(w.py + w.vy * ctx.dt, 38, WORLD_H - 38);
  if (dir.len > 0.05) w.angle = Math.atan2(dir.y, dir.x);
  w.stridePhase += Math.hypot(w.vx, w.vy) * ctx.dt * 0.075;

  for (const d of w.drones) {
    d.x += d.vx * ctx.dt;
    d.y += d.vy * ctx.dt;
    d.rotorAngle += ctx.dt * 7.2;
    if (d.x < 34 || d.x > WORLD_W - 34) { d.vx *= -1; d.x = clamp(d.x, 34, WORLD_W - 34); }
    if (d.y < 34 || d.y > WORLD_H - 34) { d.vy *= -1; d.y = clamp(d.y, 34, WORLD_H - 34); }
    if (w.invuln <= 0 && dist2D(w.px, w.py, d.x, d.y) <= 17 + d.radius) {
      if (!ctx.godMode) w.hp = Math.max(0, w.hp - 1);
      w.invuln = 1.0;
      ctx.emit({ kind: 'hit', x: w.px, y: w.py });
    }
  }

  let remaining = 0;
  for (const o of w.orbs) {
    if (!o.active) continue;
    if (dist2D(w.px, w.py, o.x, o.y) <= 22 + 15) {
      o.active = false;
      w.score += 20;
      ctx.emit({ kind: 'pickup', x: o.x, y: o.y, points: 20 });
    } else remaining += 1;
  }

  if (remaining === 0) {
    w.wave += 1;
    for (const o of w.orbs) {
      o.x = ctx.rng.range(92, WORLD_W - 92);
      o.y = ctx.rng.range(84, WORLD_H - 84);
      o.active = true;
    }
  }
}

export function inspectStarterWorld2D(w: StarterWorld2D): WorldInspection {
  const showHero = w.galleryFocus === null || w.galleryFocus === 'all' || w.galleryFocus === 'hero';
  const entities: InspectedEntity[] = [];
  if (showHero) {
    entities.push({
      id: 'player', tag: 'player', x: w.px, y: w.py, vx: w.vx, vy: w.vy,
      w: 38, h: 46, radius: 17, hp: w.hp, maxHp: w.maxHp,
    });
  }
  for (const o of w.orbs) {
    if (o.active) entities.push({ id: o.id, tag: 'pickup', x: o.x, y: o.y, w: 34, h: 34, radius: 15 });
  }
  for (const d of w.drones) {
    entities.push({ id: d.id, tag: 'hazard', x: d.x, y: d.y, vx: d.vx, vy: d.vy, radius: d.radius });
  }
  return {
    score: w.score,
    wave: w.wave,
    objective: 'Gather prismatic energy cores and evade patrol hunter drones',
    outcome: w.hp <= 0 ? 'gameover' : 'playing',
    bounds: { minX: 0, maxX: WORLD_W, minY: 0, maxY: WORLD_H, plane: 'xy' },
    hud: { HP: `${w.hp}/${w.maxHp}`, DASH: w.dashCd <= 0 ? 'READY' : `${w.dashCd.toFixed(1)}s` },
    entities,
  };
}
