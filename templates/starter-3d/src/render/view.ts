import { getArtStyleRecipe, type GameMeta, type RenderFrameContext } from '@engine';
import {
  createStage3D,
  createTrailRibbon3D,
  hasEmbeddedAsset,
  loadNormalizedGlb,
  THREE,
  type Stage3D,
  type TrailRibbon3D,
} from '@engine/3d';
import type { StarterEvent, StarterWorld3D } from '../sim/world.ts';
import {
  createBasaltMeteorActor3D,
  createFluxCrystalActor3D,
  createInterceptorCraft3D,
  type InterceptorCraftRig,
} from './actors.ts';

export interface StarterRenderer3D {
  readonly stage: Stage3D;
  readonly craft: InterceptorCraftRig;
  readonly portTrail: TrailRibbon3D;
  readonly starboardTrail: TrailRibbon3D;
  readonly orbMeshes: Map<string, THREE.Group>;
  readonly hazardMeshes: Map<string, THREE.Mesh>;
  lastFrameTime: number;
}

const nozzleWorld = new THREE.Vector3();

export function setupStarterRenderer3D(
  canvas: HTMLCanvasElement,
  overlay: HTMLCanvasElement,
  meta: GameMeta
): StarterRenderer3D | null {
  const stage = createStage3D(canvas, overlay, meta);
  if (!stage) return null;

  const craft = createInterceptorCraft3D();
  stage.scene.add(craft.group);
  stage.setHeroObject(craft.group);

  // Progressive .glb / .glb.gz upgrade hook when an embedded craft asset is bundled
  if (hasEmbeddedAsset('models/craft.glb')) {
    void loadNormalizedGlb('models/craft.glb', { targetSize: 3.6, pivot: 'center' })
      .then((asset) => {
        const glbGroup = asset.instantiate();
        craft.group.clear();
        craft.group.add(glbGroup);
      })
      .catch(() => {
        /* fallback to articulated procedural craft */
      });
  }

  const art = getArtStyleRecipe(meta.artStyle);
  const trailHex = meta.artStyle ? art.palette2d.player : 0x38bdf8;
  const portTrail = createTrailRibbon3D({ width: 0.28, colorHex: trailHex, coreHex: 0xe0f2fe, maxPoints: 26 });
  const starboardTrail = createTrailRibbon3D({ width: 0.28, colorHex: trailHex, coreHex: 0xe0f2fe, maxPoints: 26 });
  stage.scene.add(portTrail.object);
  stage.scene.add(starboardTrail.object);

  stage.warmup();
  return {
    stage,
    craft,
    portTrail,
    starboardTrail,
    orbMeshes: new Map(),
    hazardMeshes: new Map(),
    lastFrameTime: 0,
  };
}

export function renderStarter3D(
  w: StarterWorld3D,
  frame: RenderFrameContext,
  r: StarterRenderer3D,
  events: readonly StarterEvent[]
): void {
  const { stage } = r;
  const isGallery = w.galleryScene !== null;

  if (isGallery) {
    const singleSubject = w.galleryScene !== 'gallery';
    const dist = singleSubject ? 5.6 : 9.2;
    const height = singleSubject ? 2.7 : 4.2;
    stage.setCameraLookAt(
      { x: Math.sin(frame.time * 0.2) * 1.4, y: height, z: dist },
      { x: 0, y: 0.55, z: 0 }
    );
  } else {
    stage.setCameraLookAt(
      { x: w.px * 0.72, y: 13.2, z: w.pz * 0.72 + 12.2 },
      { x: w.px * 0.66, y: 0.4, z: w.pz * 0.66 - 0.8 }
    );
  }

  stage.beginFrame(frame);

  for (const ev of events) {
    if (ev.kind === 'pickup') {
      stage.particles.burst(ev.x, 0.8, ev.z, 0x38bdf8, 18, 9);
      stage.overlay.spawnPopup({ x: ev.x, y: 1.5, z: ev.z }, `+${ev.points}`, '#38bdf8');
      frame.juice.squash('player', 1.16, 0.88, 130);
      frame.juice.flash('player', 0x7dd3fc, 110);
    } else if (ev.kind === 'hit') {
      stage.particles.burst(ev.x, 0.8, ev.z, 0xf43f5e, 28, 13);
      frame.juice.shake(0.45);
      frame.juice.hitstop(55);
      frame.juice.flash('player', 0xf43f5e, 180);
      frame.juice.screenFlash(0xf43f5e, 0.25, 150);
    }
  }

  const showHero =
    !isGallery || w.galleryScene === 'gallery' || w.galleryScene === 'gallery:hero';
  r.craft.group.visible = showHero;

  if (showHero) {
    const mod = frame.juice.getEntityModifier('player');
    const speedMag = Math.hypot(w.vx, w.vz);
    r.craft.group.position.set(w.px, 0.65, w.pz);
    r.craft.group.rotation.set(0, -w.yaw, isGallery ? 0.08 : -w.vx * 0.024);
    r.craft.group.scale.set(mod.scaleX, 1, mod.scaleY);
    r.craft.flash.setHitFlash(mod.flashMix, mod.flashColor);
    r.craft.setBurnerGain(isGallery ? 1.05 : 0.85 + Math.min(1.1, speedMag / 22));

    if (!isGallery && frame.mode === 'playing') {
      r.craft.group.updateMatrixWorld(true);
      const boostScale = w.boostCooldown > 0.65 ? 1.5 : 1.0;
      r.craft.portNozzle.getWorldPosition(nozzleWorld);
      r.portTrail.pushPoint(nozzleWorld.x, nozzleWorld.y, nozzleWorld.z, boostScale);
      r.craft.starboardNozzle.getWorldPosition(nozzleWorld);
      r.starboardTrail.pushPoint(nozzleWorld.x, nozzleWorld.y, nozzleWorld.z, boostScale);
    }
  }

  if (isGallery) {
    r.portTrail.clear();
    r.starboardTrail.clear();
    r.lastFrameTime = frame.time;
  } else {
    const rawDt = frame.time >= r.lastFrameTime ? frame.time - r.lastFrameTime : 1 / 60;
    r.lastFrameTime = frame.time;
    const trailDt = Math.min(0.05, Math.max(1 / 120, rawDt || 1 / 60));
    r.portTrail.step(trailDt, stage.camera.position);
    r.starboardTrail.step(trailDt, stage.camera.position);
  }

  const seenOrbs = new Set<string>();
  for (const o of w.orbs) {
    seenOrbs.add(o.id);
    let mesh = r.orbMeshes.get(o.id);
    if (!mesh) {
      mesh = createFluxCrystalActor3D();
      stage.scene.add(mesh);
      r.orbMeshes.set(o.id, mesh);
    }
    mesh.visible = o.active;
    if (o.active) {
      mesh.position.set(o.x, 0.9 + Math.sin(frame.time * 3 + o.x) * 0.16, o.z);
      mesh.rotation.y = frame.time * 1.8;
      if (!isGallery) {
        stage.overlay.drawBracket({ x: o.x, y: 0.9, z: o.z }, { size: 22, color: '#38bdf8', reticle: false });
      }
    }
  }
  for (const [id, mesh] of r.orbMeshes) {
    if (!seenOrbs.has(id)) mesh.visible = false;
  }

  const seenHazards = new Set<string>();
  for (let i = 0; i < w.hazards.length; i++) {
    const h = w.hazards[i];
    if (!h) continue;
    seenHazards.add(h.id);
    let mesh = r.hazardMeshes.get(h.id);
    if (!mesh) {
      mesh = createBasaltMeteorActor3D(i + 11, h.radius);
      stage.scene.add(mesh);
      r.hazardMeshes.set(h.id, mesh);
    }
    mesh.visible = true;
    mesh.position.set(h.x, 0.85, h.z);
    mesh.rotation.x = frame.time * 0.65 + i;
    mesh.rotation.y = frame.time * 0.85 + i * 0.5;
  }
  for (const [id, mesh] of r.hazardMeshes) {
    if (!seenHazards.has(id)) mesh.visible = false;
  }

  if (!isGallery) {
    stage.overlay.drawHealthBar({ x: w.px, y: 2.2, z: w.pz }, w.hp, w.maxHp);
  }
  stage.endFrame(frame);
}
