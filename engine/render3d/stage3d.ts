import * as THREE from 'three';
import type { GameMeta, QualityTier, RenderFrameContext, VisualMetrics, VisualPresetId } from '../core/types.ts';
import { applyPreset3D } from './presets3d.ts';
import { createPostPipeline3D, type PostPipeline3D } from './post3d.ts';
import { createBurstParticles3D, disposeObject3D, warmupStage3D, type BurstParticles3D } from './kit3d.ts';
import { computeSceneVisualMetrics3D, type SceneMetricsOptions3D } from './metrics3d.ts';
import { TacticalOverlay3D, type WorldPoint3D } from './overlay2d.ts';
import { minQualityTier, QualityGovernor } from './quality-governor.ts';

export { computeSceneVisualMetrics3D, type SceneMetricsOptions3D };

export interface Stage3D {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly post: PostPipeline3D;
  readonly overlay: TacticalOverlay3D;
  readonly particles: BurstParticles3D;
  readonly governor: QualityGovernor;
  usePreset(preset: VisualPresetId): void;
  setCameraLookAt(pos: WorldPoint3D, target: WorldPoint3D): void;
  setHeroObject(obj: THREE.Object3D | null): void;
  getVisualMetrics(): Partial<VisualMetrics>;
  warmup(): void;
  beginFrame(frame: RenderFrameContext): void;
  endFrame(frame: RenderFrameContext): void;
  dispose(): void;
}

const ZERO_SHAKE = { x: 0, y: 0, angle: 0 } as const;
const SHAKE_WORLD_SCALE = 0.045;

export function createStage3D(
  canvas: HTMLCanvasElement,
  overlayCanvas: HTMLCanvasElement,
  meta?: Partial<GameMeta>
): Stage3D | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
    });
  } catch {
    return null;
  }

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.info.autoReset = false;

  const initW = Math.max(1, meta?.viewport?.width ?? (canvas.clientWidth || canvas.width || 960));
  const initH = Math.max(1, meta?.viewport?.height ?? (canvas.clientHeight || canvas.height || 540));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, initW / initH, 0.2, 1000);
  camera.position.set(0, 18, 26);
  camera.lookAt(0, 0, 0);

  let currentPreset: VisualPresetId = meta?.preset ?? 'orbital-hdr';
  let lastFramePreset: VisualPresetId | null = meta?.preset ?? null;
  applyPreset3D(scene, currentPreset);

  const rawParticles = createBurstParticles3D(512);
  scene.add(rawParticles.object);
  let particlesSteppedThisFrame = false;

  const particles: BurstParticles3D = {
    object: rawParticles.object,
    burst(x, y, z, colorHex, count, speed) {
      rawParticles.burst(x, y, z, colorHex, count, speed);
    },
    step(dt) {
      particlesSteppedThisFrame = true;
      rawParticles.step(dt);
    },
    clear() {
      rawParticles.clear();
    },
    dispose() {
      rawParticles.dispose();
    },
  };

  const governor = new QualityGovernor({ initialTier: 'high' });
  const post = createPostPipeline3D(renderer, scene, camera, currentPreset, 'high');
  const overlay = new TacticalOverlay3D(overlayCanvas);

  let curW = initW;
  let curH = initH;
  let curDpr = 1;
  renderer.setPixelRatio(curDpr);
  renderer.setSize(curW, curH, false);
  post.setSize(curW, curH, curDpr);

  let heroObject: THREE.Object3D | null = null;
  let lastMetrics: Partial<VisualMetrics> | null = null;
  let lastRealTime = -1;
  let frameDtSec = 1 / 60;
  let inFrame = false;
  let shakeApplied = false;
  let currentShake: { readonly x: number; readonly y: number; readonly angle: number } = ZERO_SHAKE;
  const savedPos = new THREE.Vector3();
  const savedQuat = new THREE.Quaternion();
  const shakeVec = new THREE.Vector3();

  function applyShake(): void {
    if (shakeApplied) return;
    if (currentShake.x === 0 && currentShake.y === 0 && currentShake.angle === 0) return;
    savedPos.copy(camera.position);
    savedQuat.copy(camera.quaternion);
    shakeVec
      .set(currentShake.x * SHAKE_WORLD_SCALE, -currentShake.y * SHAKE_WORLD_SCALE, 0)
      .applyQuaternion(camera.quaternion);
    camera.position.add(shakeVec);
    if (currentShake.angle !== 0) {
      camera.rotateZ(currentShake.angle * 0.6);
    }
    shakeApplied = true;
  }

  function undoShake(): void {
    if (!shakeApplied) return;
    camera.position.copy(savedPos);
    camera.quaternion.copy(savedQuat);
    shakeApplied = false;
  }

  function usePreset(preset: VisualPresetId): void {
    currentPreset = preset;
    applyPreset3D(scene, preset);
    post.applyPreset(preset);
  }

  function setCameraLookAt(pos: WorldPoint3D, target: WorldPoint3D): void {
    undoShake();
    camera.position.set(pos.x, pos.y, pos.z);
    camera.up.set(0, 1, 0);
    camera.lookAt(target.x, target.y, target.z);
    if (inFrame) applyShake();
  }

  function setHeroObject(obj: THREE.Object3D | null): void {
    heroObject = obj;
  }

  function getVisualMetrics(): Partial<VisualMetrics> {
    if (lastMetrics) return lastMetrics;
    return computeSceneVisualMetrics3D(scene, camera, curW, curH, {
      heroObject,
      renderedTriangles: renderer.info.render.triangles,
      bloom: post.getBloomSettings(),
    });
  }

  function warmup(): void {
    warmupStage3D(renderer, scene, camera);
  }

  function beginFrame(frame: RenderFrameContext): void {
    undoShake();
    inFrame = true;
    particlesSteppedThisFrame = false;

    const rawDelta = lastRealTime >= 0 && frame.realTime >= lastRealTime ? frame.realTime - lastRealTime : 1 / 60;
    if (rawDelta > 1.2) overlay.clearPopups();
    frameDtSec = Math.min(0.1, Math.max(0.001, rawDelta));
    lastRealTime = frame.realTime;

    const snap = governor.stepFrame(frameDtSec * 1000);
    const effectiveTier: QualityTier = snap.isDev
      ? frame.quality
      : minQualityTier(frame.quality, snap.tier);
    const effectiveDpr = governor.getEffectiveDpr(frame.dpr, frame.quality);

    const wantShadows = effectiveTier !== 'low';
    if (renderer.shadowMap.enabled !== wantShadows) {
      renderer.shadowMap.enabled = wantShadows;
    }
    post.setQuality(effectiveTier);

    if (lastFramePreset !== null && frame.preset !== lastFramePreset) {
      usePreset(frame.preset);
    }
    lastFramePreset = frame.preset;

    const w = Math.max(1, Math.floor(frame.width));
    const h = Math.max(1, Math.floor(frame.height));
    if (w !== curW || h !== curH || Math.abs(effectiveDpr - curDpr) > 0.005) {
      curW = w;
      curH = h;
      curDpr = effectiveDpr;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(effectiveDpr);
      renderer.setSize(w, h, false);
      post.setSize(w, h, effectiveDpr);
    }

    overlay.beginFrame(w, h, frame.dpr);
    currentShake = frame.reducedMotion ? ZERO_SHAKE : frame.juice.getShakeOffset();
    applyShake();
  }

  function endFrame(frame: RenderFrameContext): void {
    if (!particlesSteppedThisFrame && frame.mode !== 'paused') {
      rawParticles.step(frameDtSec);
    }

    renderer.info.reset();
    post.render(frameDtSec);

    lastMetrics = computeSceneVisualMetrics3D(scene, camera, curW, curH, {
      heroObject,
      renderedTriangles: renderer.info.render.triangles,
      bloom: post.getBloomSettings(),
    });

    const rawFlash = frame.juice.getScreenFlash();
    const flash = frame.reducedMotion
      ? { colorHex: rawFlash.colorHex, alpha: rawFlash.alpha * 0.25 }
      : rawFlash;
    overlay.flush(camera, frameDtSec, frame.hudVisible, flash);

    undoShake();
    inFrame = false;
  }

  function dispose(): void {
    undoShake();
    inFrame = false;
    heroObject = null;
    lastMetrics = null;
    overlay.clearPopups();
    rawParticles.dispose();
    post.dispose();
    disposeObject3D(scene);
    renderer.dispose();
  }

  return {
    scene,
    camera,
    renderer,
    post,
    overlay,
    particles,
    governor,
    usePreset,
    setCameraLookAt,
    setHeroObject,
    getVisualMetrics,
    warmup,
    beginFrame,
    endFrame,
    dispose,
  };
}
