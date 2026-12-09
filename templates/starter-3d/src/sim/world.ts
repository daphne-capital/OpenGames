import {
  clamp,
  dist2D,
  normalizeSafe2D,
  type InputSnapshot,
  type SimInitContext,
  type SimTickContext,
  type WorldInspection,
} from '@engine';

export type StarterAction = 'left' | 'right' | 'up' | 'down' | 'boost';
export type StarterEvent =
  | { readonly kind: 'pickup'; readonly x: number; readonly z: number; readonly points: number }
  | { readonly kind: 'hit'; readonly x: number; readonly z: number }
  | { readonly kind: 'boost' };

export interface Orb3D {
  id: string;
  x: number;
  z: number;
  active: boolean;
}

export interface Hazard3D {
  id: string;
  x: number;
  z: number;
  vx: number;
  vz: number;
  radius: number;
}

export interface StarterWorld3D {
  px: number;
  pz: number;
  vx: number;
  vz: number;
  yaw: number;
  hp: number;
  maxHp: number;
  score: number;
  wave: number;
  boostCooldown: number;
  invuln: number;
  galleryScene: string | null;
  orbs: Orb3D[];
  hazards: Hazard3D[];
}

const ARENA = 22;

export function createStarterWorld3D(ctx: SimInitContext): StarterWorld3D {
  const isGallery =
    ctx.scene !== null && (ctx.scene === 'gallery' || ctx.scene.startsWith('gallery:'));

  if (isGallery) {
    const subject = ctx.scene === 'gallery' ? (ctx.params['subject'] ?? 'all') : ctx.scene.slice(8);
    const orbs: Orb3D[] =
      subject === 'crystal'
        ? [{ id: 'orb_showcase', x: 0, z: 0, active: true }]
        : subject === 'all'
          ? [{ id: 'orb_showcase', x: -3.8, z: -0.4, active: true }]
          : [];
    const hazards: Hazard3D[] =
      subject === 'asteroid'
        ? [{ id: 'rock_showcase', x: 0, z: 0, vx: 0, vz: 0, radius: 1.45 }]
        : subject === 'all'
          ? [{ id: 'rock_showcase', x: 3.9, z: -0.4, vx: 0, vz: 0, radius: 1.45 }]
          : [];

    return {
      px: 0,
      pz: 0,
      vx: 0,
      vz: 0,
      yaw: 0.35,
      hp: 3,
      maxHp: 3,
      score: 0,
      wave: 1,
      boostCooldown: 0,
      invuln: 0,
      galleryScene: ctx.scene,
      orbs,
      hazards,
    };
  }

  const orbs: Orb3D[] = [];
  for (let i = 0; i < 6; i++) {
    orbs.push({
      id: `orb_${i}`,
      x: ctx.rng.range(-ARENA + 4, ARENA - 4),
      z: ctx.rng.range(-ARENA + 4, ARENA - 4),
      active: true,
    });
  }
  const hazards: Hazard3D[] = [];
  for (let i = 0; i < 5; i++) {
    const a = ctx.rng.angle();
    const spd = ctx.rng.range(4, 7.5);
    hazards.push({
      id: `rock_${i}`,
      x: ctx.rng.range(-ARENA + 3, ARENA - 3),
      z: ctx.rng.range(-ARENA + 3, -6),
      vx: Math.cos(a) * spd,
      vz: Math.sin(a) * spd,
      radius: ctx.rng.range(1.1, 1.8),
    });
  }
  return {
    px: 0,
    pz: 8,
    vx: 0,
    vz: 0,
    yaw: 0,
    hp: 3,
    maxHp: 3,
    score: 0,
    wave: 1,
    boostCooldown: 0,
    invuln: 0,
    galleryScene: null,
    orbs,
    hazards,
  };
}

export function stepStarterWorld3D(
  w: StarterWorld3D,
  input: InputSnapshot<StarterAction>,
  ctx: SimTickContext<StarterEvent>
): void {
  if (w.galleryScene !== null) {
    w.yaw = 0.35 + ctx.time * 0.55;
    return;
  }

  const mx = input.moveX || input.axis('left', 'right');
  const mz = input.moveY || input.axis('up', 'down');
  const dir = normalizeSafe2D(mx, mz);

  let speed = 15;
  if (w.boostCooldown > 0) w.boostCooldown = Math.max(0, w.boostCooldown - ctx.dt);
  if (w.invuln > 0) w.invuln = Math.max(0, w.invuln - ctx.dt);

  if (input.pressed('boost', 4) && w.boostCooldown <= 0) {
    speed = 32;
    w.boostCooldown = 1.1;
    w.vx += dir.x * 16;
    w.vz += dir.y * 16;
    ctx.emit({ kind: 'boost' });
  }

  w.vx += (dir.x * speed - w.vx) * Math.min(1, ctx.dt * 9);
  w.vz += (dir.y * speed - w.vz) * Math.min(1, ctx.dt * 9);
  w.px = clamp(w.px + w.vx * ctx.dt, -ARENA, ARENA);
  w.pz = clamp(w.pz + w.vz * ctx.dt, -ARENA, ARENA);
  if (dir.len > 0.05) w.yaw = Math.atan2(dir.x, -dir.y);

  for (const h of w.hazards) {
    h.x += h.vx * ctx.dt;
    h.z += h.vz * ctx.dt;
    if (h.x < -ARENA || h.x > ARENA) {
      h.vx *= -1;
      h.x = clamp(h.x, -ARENA, ARENA);
    }
    if (h.z < -ARENA || h.z > ARENA) {
      h.vz *= -1;
      h.z = clamp(h.z, -ARENA, ARENA);
    }
    if (w.invuln <= 0 && dist2D(w.px, w.pz, h.x, h.z) <= 1.0 + h.radius) {
      if (!ctx.godMode) w.hp = Math.max(0, w.hp - 1);
      w.invuln = 1.0;
      ctx.emit({ kind: 'hit', x: w.px, z: w.pz });
    }
  }

  let activeOrbs = 0;
  for (const o of w.orbs) {
    if (!o.active) continue;
    if (dist2D(w.px, w.pz, o.x, o.z) <= 2.25) {
      o.active = false;
      w.score += 25;
      ctx.emit({ kind: 'pickup', x: o.x, z: o.z, points: 25 });
    } else {
      activeOrbs += 1;
    }
  }

  if (activeOrbs === 0) {
    w.wave += 1;
    for (const o of w.orbs) {
      o.x = ctx.rng.range(-ARENA + 4, ARENA - 4);
      o.z = ctx.rng.range(-ARENA + 4, ARENA - 4);
      o.active = true;
    }
  }
}

export function inspectStarterWorld3D(w: StarterWorld3D): WorldInspection {
  const boostPct = w.boostCooldown <= 0 ? 100 : Math.round((1 - Math.min(1, w.boostCooldown / 1.1)) * 100);
  return {
    score: w.score,
    wave: w.wave,
    objective: w.galleryScene !== null ? 'Asset Showcase — Studio Turntable' : 'Collect flux crystals and dodge meteors',
    outcome: w.hp <= 0 ? 'gameover' : 'playing',
    bounds: { minX: -ARENA, maxX: ARENA, minY: -ARENA, maxY: ARENA, plane: 'xz' },
    hud: {
      HP: `${w.hp}/${w.maxHp}`,
      BOOST: boostPct >= 100 ? 'READY' : `${boostPct}%`,
    },
    entities: [
      { id: 'player', tag: 'player', x: w.px, y: 0, z: w.pz, vx: w.vx, vz: w.vz, radius: 1.8, hp: w.hp, maxHp: w.maxHp },
      ...w.orbs
        .filter((o) => o.active)
        .map((o) => ({ id: o.id, tag: 'pickup' as const, x: o.x, y: 0, z: o.z, radius: 0.9 })),
      ...w.hazards.map((h) => ({
        id: h.id,
        tag: 'hazard' as const,
        x: h.x,
        y: 0,
        z: h.z,
        vx: h.vx,
        vz: h.vz,
        radius: h.radius,
      })),
    ],
  };
}
