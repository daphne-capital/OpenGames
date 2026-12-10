import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { QualityTier, VisualPresetId } from '../core/types.ts';
import { getPreset3DConfig } from './presets3d.ts';

export interface BloomSettings3D {
  readonly strength?: number;
  readonly radius?: number;
  readonly threshold?: number;
  readonly exposure?: number;
}

export interface ActiveBloomSettings3D {
  readonly strength: number;
  readonly radius: number;
  readonly threshold: number;
  readonly exposure: number;
}

export interface PostPipeline3D {
  readonly composer: EffectComposer | null;
  applyPreset(preset: VisualPresetId): void;
  setQuality(quality: QualityTier): void;
  setSize(width: number, height: number, dpr: number): void;
  setBloom(settings: BloomSettings3D): void;
  getBloomSettings(): ActiveBloomSettings3D;
  isBloomActive(): boolean;
  render(dtSec?: number): void;
  dispose(): void;
}

function desiredSamples(renderer: THREE.WebGLRenderer, quality: QualityTier): number {
  if (!renderer.capabilities.isWebGL2) return 0;
  const maxSamples = renderer.capabilities.maxSamples || 0;
  if (quality === 'ultra' || quality === 'high') {
    return Math.min(4, maxSamples);
  }
  return 0;
}

function qualityBloomFactor(quality: QualityTier): number {
  if (quality === 'low') return 0;
  if (quality === 'medium') return 0.88;
  return 1.0;
}

export function createPostPipeline3D(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  initialPreset: VisualPresetId = 'orbital-hdr',
  initialQuality: QualityTier = 'high'
): PostPipeline3D {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  let currentPreset: VisualPresetId = initialPreset;
  let currentQuality: QualityTier = initialQuality;
  let baseStrength = 0.22;
  let baseRadius = 0.35;
  let baseThreshold = 0.90;
  let baseExposure = 1.10;
  let width = 800;
  let height = 600;
  let dpr = 1;
  let fallbackDirect = false;

  let composer: EffectComposer | null = null;
  let renderPass: RenderPass | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  let outputPass: OutputPass | null = null;

  try {
    const size = renderer.getSize(new THREE.Vector2());
    width = Math.max(1, size.width || 800);
    height = Math.max(1, size.height || 600);
    dpr = Math.max(0.5, renderer.getPixelRatio() || 1);

    const rt = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(width * dpr)),
      Math.max(1, Math.floor(height * dpr)),
      {
        type: THREE.HalfFloatType,
        samples: desiredSamples(renderer, currentQuality),
      }
    );

    composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(dpr);
    composer.setSize(width, height);

    renderPass = new RenderPass(scene, camera);
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(width * dpr)), Math.max(1, Math.floor(height * dpr))),
      baseStrength,
      baseRadius,
      baseThreshold
    );
    outputPass = new OutputPass();

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);
  } catch {
    fallbackDirect = true;
    composer = null;
  }

  function syncBloomUniforms(): void {
    renderer.toneMappingExposure = baseExposure;
    if (!bloomPass) return;
    const activeStrength = baseStrength * qualityBloomFactor(currentQuality);
    bloomPass.strength = activeStrength;
    bloomPass.radius = baseRadius;
    bloomPass.threshold = baseThreshold;
    bloomPass.enabled = currentQuality !== 'low' && activeStrength > 0.001;
  }

  function applyPreset(preset: VisualPresetId): void {
    currentPreset = preset;
    const cfg = getPreset3DConfig(preset);
    baseStrength = cfg.bloomStrength;
    baseRadius = cfg.bloomRadius;
    baseThreshold = cfg.bloomThreshold;
    baseExposure = cfg.exposure;
    syncBloomUniforms();
  }

  function setQuality(quality: QualityTier): void {
    if (currentQuality === quality) return;
    currentQuality = quality;
    syncBloomUniforms();
    if (composer && !fallbackDirect && quality !== 'low') {
      const samples = desiredSamples(renderer, quality);
      if (composer.renderTarget1.samples !== samples) {
        composer.renderTarget1.samples = samples;
        composer.renderTarget2.samples = samples;
        composer.reset();
        composer.setPixelRatio(dpr);
        composer.setSize(width, height);
      }
    }
  }

  function setSize(nextWidth: number, nextHeight: number, nextDpr: number): void {
    const w = Math.max(1, Math.floor(nextWidth));
    const h = Math.max(1, Math.floor(nextHeight));
    const p = Math.max(0.5, nextDpr);
    if (w === width && h === height && Math.abs(p - dpr) < 0.001) return;
    width = w;
    height = h;
    dpr = p;
    if (composer && !fallbackDirect) {
      composer.setPixelRatio(dpr);
      composer.setSize(width, height);
    }
  }

  function setBloom(settings: BloomSettings3D): void {
    if (settings.strength !== undefined) baseStrength = settings.strength;
    if (settings.radius !== undefined) baseRadius = settings.radius;
    if (settings.threshold !== undefined) baseThreshold = settings.threshold;
    if (settings.exposure !== undefined) baseExposure = settings.exposure;
    syncBloomUniforms();
  }

  function getBloomSettings(): ActiveBloomSettings3D {
    const factor = qualityBloomFactor(currentQuality);
    return {
      strength: +(baseStrength * factor).toFixed(4),
      radius: +baseRadius.toFixed(4),
      threshold: +baseThreshold.toFixed(4),
      exposure: +baseExposure.toFixed(4),
    };
  }

  function isBloomActive(): boolean {
    const activeStrength = baseStrength * qualityBloomFactor(currentQuality);
    return !fallbackDirect && composer !== null && currentQuality !== 'low' && activeStrength > 0.001;
  }

  function render(dtSec = 1 / 60): void {
    if (!isBloomActive() || !composer) {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return;
    }
    try {
      composer.render(dtSec);
    } catch {
      fallbackDirect = true;
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    }
  }

  function dispose(): void {
    renderPass?.dispose();
    bloomPass?.dispose();
    outputPass?.dispose();
    composer?.dispose();
  }

  applyPreset(currentPreset);

  return {
    get composer() {
      return composer;
    },
    applyPreset,
    setQuality,
    setSize,
    setBloom,
    getBloomSettings,
    isBloomActive,
    render,
    dispose,
  };
}
