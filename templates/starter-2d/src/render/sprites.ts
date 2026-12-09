import {
  hexToCss,
  lerpColorHex,
  type Palette2D,
  type Stage2D,
  type Texture2DHandle,
} from '@engine/2d';
import type { DroneHazard2D, StarterWorld2D } from '../sim/world.ts';

/**
 * Bakes a 4-frame (256x64, 64x64 per cell) painterly prismatic energy-core sprite sheet
 * with dark ink silhouette, rotating gyroscopic brass ring, bevel facets, and specular glint.
 */
export function bakeEnergyCoreAtlas(stage: Stage2D): Texture2DHandle {
  const frames = 4;
  const cell = 64;
  return stage.bakeAtlas('starter-energy-core', cell * frames, cell, (ctx) => {
    for (let f = 0; f < frames; f += 1) {
      const cx = f * cell + cell * 0.5;
      const cy = cell * 0.5;
      const ringRot = (f / frames) * Math.PI;

      ctx.save();
      ctx.translate(cx, cy);

      // Rotating outer brass/gold gyroscopic containment ring with dark ink outline
      ctx.save();
      ctx.rotate(ringRot);
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 12.5, 0.35, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 12.5, 0.35, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-0.8, -0.8, 23.5, 12, 0.35, Math.PI * 0.85, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();

      // Faceted octagonal prismatic crystal gem
      const rOuter = 17.5;
      const pts: [number, number][] = [
        [0, -rOuter],
        [rOuter * 0.68, -rOuter * 0.62],
        [rOuter * 0.86, 0],
        [rOuter * 0.64, rOuter * 0.66],
        [0, rOuter],
        [-rOuter * 0.64, rOuter * 0.66],
        [-rOuter * 0.86, 0],
        [-rOuter * 0.68, -rOuter * 0.62],
      ];

      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 1) {
        const pt = pts[i] ?? [0, 0];
        if (i === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      }
      ctx.closePath();

      const grad = ctx.createLinearGradient(-14, -16, 15, 16);
      grad.addColorStop(0, '#a5f3fc');
      grad.addColorStop(0.42, '#06b6d4');
      grad.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#070b14';
      ctx.stroke();

      // Inner sunlit crown facet + specular glass slash
      ctx.fillStyle = 'rgba(224, 249, 255, 0.58)';
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(8.5, -5.5);
      ctx.lineTo(0, 2);
      ctx.lineTo(-9.5, -5.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.ellipse(-4.8, -6.5, 4.2, 1.8, -0.55, 0, Math.PI * 2);
      ctx.fill();

      // Bottom-right shadowed facet for deep 3D volume
      ctx.fillStyle = 'rgba(8, 22, 58, 0.42)';
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(9.5, -3);
      ctx.lineTo(11, 8);
      ctx.lineTo(0, 14.5);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  });
}

/**
 * Multi-part articulated patrol hunter drone (gouache hull + lit rotor pods + glossy ruby optic).
 */
export function drawArticulatedDrone(stage: Stage2D, d: DroneHazard2D, pal: Palette2D): void {
  const id = d.id;
  const r = d.radius;
  const hullDark = lerpColorHex(pal.enemy, 0x1a1426, 0.58);
  const podSteel = 0x334155;

  // Crossed rotor struts & 4 turbine pods
  for (let axis = 0; axis < 2; axis += 1) {
    const a = d.rotorAngle + axis * Math.PI * 0.5;
    stage.drawCapsule(d.x, d.y, r * 2.35, 3.4, a, podSteel, { mat: 'lit', entityId: id });
  }
  for (let k = 0; k < 4; k += 1) {
    const a = d.rotorAngle + k * Math.PI * 0.5;
    const px = d.x + Math.cos(a) * (r * 0.96);
    const py = d.y + Math.sin(a) * (r * 0.96);
    stage.drawCircle(px, py, 5.6, hullDark, { mat: 'gouache', entityId: id });
    stage.drawCircle(px, py, 2.4, pal.enemyGlow, { mat: 'lit', entityId: id });
  }

  // Main armored octagonal chassis with crisp gouache ink outline
  stage.drawPoly(d.x, d.y, r * 0.84, 8, Math.PI * 0.125, hullDark, { mat: 'gouache', entityId: id });
  stage.drawCircle(d.x, d.y, r * 0.56, pal.enemy, { mat: 'gouache', entityId: id });

  // Directional hunter optic tracking movement direction
  const spd = Math.hypot(d.vx, d.vy);
  const lx = spd > 1 ? (d.vx / spd) * 3.2 : 0;
  const ly = spd > 1 ? (d.vy / spd) * 3.2 : 1.5;
  stage.drawCircle(d.x + lx, d.y + ly, r * 0.34, 0x111827, { mat: 'lit', entityId: id });
  stage.drawCircle(d.x + lx, d.y + ly, r * 0.25, pal.enemyGlow, { mat: 'gloss', entityId: id });
  stage.drawCircle(d.x + lx * 1.15, d.y + ly * 1.15, r * 0.11, 0xfff1f2, {
    mat: 'emissive',
    glow: 0.55,
    entityId: id,
  });
}

/**
 * Multi-part 3/4 top-down Exo-Runner Hero (~38x46 world units -> ~76x92 px at 1280x720).
 * Uses gouache armor plates with ink outlines, lit thruster pack, and glossy panoramic visor.
 */
export function drawArticulatedHero(stage: Stage2D, w: StarterWorld2D, pal: Palette2D, time: number): void {
  if (w.invuln > 0 && Math.floor(time * 20) % 2 === 1) {
    // Subtle damage blink while keeping hero silhouette visible
  }
  const fx = Math.cos(w.angle);
  const fy = Math.sin(w.angle);
  const moveMag = Math.min(1, Math.hypot(w.vx, w.vy) / 260);
  const swing = Math.sin(w.stridePhase) * moveMag;
  const bob = Math.abs(Math.cos(w.stridePhase)) * moveMag * -2.2;
  const px = w.px;
  const py = w.py + bob;

  const armorPrimary = pal.player;
  const armorDeep = lerpColorHex(pal.player, 0x132038, 0.56);
  const suitDark = 0x1e293b;
  const trimGold = pal.pickupGold;
  const alpha = w.invuln > 0 && Math.floor(time * 18) % 2 === 1 ? 0.68 : 1;

  // 1. Twin rear jump-jet thruster pack (shifts opposite facing vector for 2.5D parallax)
  const packX = px - fx * 5.5;
  const packY = py - 1 - fy * 3.2;
  stage.drawRect(packX - 6.5, packY, 7.5, 15, suitDark, { radius: 3, mat: 'lit', alpha, entityId: 'player' });
  stage.drawRect(packX + 6.5, packY, 7.5, 15, suitDark, { radius: 3, mat: 'lit', alpha, entityId: 'player' });
  if (w.dashTimer > 0 || moveMag > 0.35) {
    const jetGlow = w.dashTimer > 0 ? 1.1 : 0.35;
    stage.drawCircle(packX - 6.5, packY + 8.5, w.dashTimer > 0 ? 4.2 : 2.6, pal.playerGlow, {
      mat: 'emissive',
      glow: jetGlow,
      alpha,
      entityId: 'player',
    });
    stage.drawCircle(packX + 6.5, packY + 8.5, w.dashTimer > 0 ? 4.2 : 2.6, pal.playerGlow, {
      mat: 'emissive',
      glow: jetGlow,
      alpha,
      entityId: 'player',
    });
  }

  // 2. Articulated armored boots / greaves
  stage.drawCapsule(px - 7.5, py + 15.5 + swing * 4.2, 11, 4.4, Math.PI * 0.5, armorDeep, {
    mat: 'gouache',
    alpha,
    entityId: 'player',
  });
  stage.drawCapsule(px + 7.5, py + 15.5 - swing * 4.2, 11, 4.4, Math.PI * 0.5, armorDeep, {
    mat: 'gouache',
    alpha,
    entityId: 'player',
  });

  // 3. Sculpted torso chestplate & glossy core reactor emblem
  stage.drawRect(px, py + 2.5, 22, 19, armorDeep, { radius: 7, mat: 'gouache', alpha, entityId: 'player' });
  stage.drawRect(px + fx * 1.6, py + 1.5, 15, 11, armorPrimary, {
    radius: 4.5,
    mat: 'gouache',
    alpha,
    entityId: 'player',
  });
  stage.drawCircle(px + fx * 2.4, py + 1.8, 3.6, trimGold, { mat: 'gloss', alpha, entityId: 'player' });

  // 4. Counter-swinging shoulder pauldrons & gauntlets
  stage.drawCapsule(px - 14, py + 3 - swing * 3.6, 12, 4.5, Math.PI * 0.45, armorPrimary, {
    mat: 'gouache',
    alpha,
    entityId: 'player',
  });
  stage.drawCapsule(px + 14, py + 3 + swing * 3.6, 12, 4.5, -Math.PI * 0.45, armorPrimary, {
    mat: 'gouache',
    alpha,
    entityId: 'player',
  });

  // 5. Helmet dome, crest fins, and panoramic glossy visor
  const headX = px + fx * 1.4;
  const headY = py - 11.5 + fy * 1.1;
  stage.drawPoly(headX - 8.5, headY - 6.5, 5.5, 3, -Math.PI * 0.68, trimGold, {
    chevron: false,
    mat: 'lit',
    alpha,
    entityId: 'player',
  });
  stage.drawPoly(headX + 8.5, headY - 6.5, 5.5, 3, -Math.PI * 0.32, trimGold, {
    chevron: false,
    mat: 'lit',
    alpha,
    entityId: 'player',
  });
  stage.drawCircle(headX, headY, 10.8, armorPrimary, { mat: 'gouache', alpha, entityId: 'player' });

  const visorX = headX + fx * 3.4;
  const visorY = headY + 0.8 + fy * 2.4;
  stage.drawCapsule(visorX, visorY, 13.5, 3.6, fx * 0.14, 0x0b1324, {
    mat: 'lit',
    alpha,
    entityId: 'player',
  });
  stage.drawCapsule(visorX, visorY - 0.3, 11.2, 2.5, fx * 0.14, pal.playerGlow, {
    mat: 'gloss',
    alpha,
    entityId: 'player',
  });
}

export function accentCss(pal: Palette2D): string {
  return hexToCss(pal.pickupGold);
}
