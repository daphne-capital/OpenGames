import * as THREE from 'three';
import { getArtStyleRecipe, type ArtStyleId } from '../core/art-recipes.ts';
import { clamp } from '../core/math.ts';
import { createMulberry32 } from '../core/noise.ts';
import { getRuntimeColorPaletteMood, getRuntimeLightingMood } from '../core/runtime-recipes.ts';
import type { ColorPaletteMoodId, LightingMoodId, VisualPresetId } from '../core/types.ts';
import { disposeObject3D } from './kit3d.ts';
import { bakeProceduralPbrMaterial, type ProceduralPbrKind } from './materials3d.ts';

export interface Preset3DConfig {
  readonly bgHex: number;
  readonly fogHex: number;
  readonly fogDensity: number;
  readonly zenithHex: number;
  readonly horizonHex: number;
  readonly solarGlowHex: number;
  readonly nadirHex: number;
  readonly hemiSkyHex: number;
  readonly hemiGroundHex: number;
  readonly hemiIntensity: number;
  readonly keyHex: number;
  readonly keyIntensity: number;
  readonly keyPos: readonly [number, number, number];
  readonly rimHex: number;
  readonly rimIntensity: number;
  readonly rimPos: readonly [number, number, number];
  readonly starCount: number;
  readonly starOpacity: number;
  readonly groundKind: ProceduralPbrKind;
  readonly groundBaseHex: number;
  readonly groundAccentHex: number;
  readonly groundY: number;
  readonly groundRepeat: number;
  readonly horizonHexAccent: number;
  readonly hasPlanetaryBody: boolean;
  readonly bloomStrength: number;
  readonly bloomRadius: number;
  readonly bloomThreshold: number;
  readonly exposure: number;
  readonly nearestFilter?: boolean;
}

export const PRESET_RIG_NAME = '__og_preset3d_rig';
export const PRESET_KEY_LIGHT_NAME = '__og_preset3d_key';

export interface ApplyPreset3DOptions {
  readonly sky?: boolean;
  readonly horizon?: boolean;
  readonly ground?: boolean;
  readonly lightingMood?: LightingMoodId;
  readonly colorPaletteMood?: ColorPaletteMoodId;
  readonly overrides?: Partial<Preset3DConfig>;
}

const PRESET_CONFIGS: Readonly<Record<VisualPresetId, Preset3DConfig>> = {
  'neon-cyber': {
    bgHex: 0x070514, fogHex: 0x0d0822, fogDensity: 0.0055,
    zenithHex: 0x04030e, horizonHex: 0x2c1250, solarGlowHex: 0xf43f5e, nadirHex: 0x050310,
    hemiSkyHex: 0x38bdf8, hemiGroundHex: 0x701a75, hemiIntensity: 0.92,
    keyHex: 0xe0f2fe, keyIntensity: 2.35, keyPos: [28, 46, 26],
    rimHex: 0xf43f5e, rimIntensity: 1.75, rimPos: [-34, 18, -28],
    starCount: 420, starOpacity: 0.82,
    groundKind: 'panel-armor', groundBaseHex: 0x131629, groundAccentHex: 0x0ea5e9,
    groundY: -0.05, groundRepeat: 18, horizonHexAccent: 0x3b0764, hasPlanetaryBody: true,
    bloomStrength: 0.24, bloomRadius: 0.35, bloomThreshold: 0.88, exposure: 1.08,
  },
  'sunny-stylized': {
    bgHex: 0x62b6f7, fogHex: 0x9bd1ee, fogDensity: 0.0034,
    zenithHex: 0x1971dc, horizonHex: 0xd5effd, solarGlowHex: 0xfff3c4, nadirHex: 0x4e6e4d,
    hemiSkyHex: 0xbae6fd, hemiGroundHex: 0xb45309, hemiIntensity: 1.08,
    keyHex: 0xfff6db, keyIntensity: 2.6, keyPos: [36, 56, 30],
    rimHex: 0x60a5fa, rimIntensity: 1.05, rimPos: [-30, 22, -26],
    starCount: 0, starOpacity: 0,
    groundKind: 'verdant-terrain', groundBaseHex: 0x36764c, groundAccentHex: 0x7fa33b,
    groundY: -0.05, groundRepeat: 16, horizonHexAccent: 0x4b7760, hasPlanetaryBody: false,
    bloomStrength: 0.16, bloomRadius: 0.35, bloomThreshold: 0.94, exposure: 1.04,
  },
  'retro-crt': {
    bgHex: 0x040c08, fogHex: 0x071810, fogDensity: 0.0068,
    zenithHex: 0x020704, horizonHex: 0x113820, solarGlowHex: 0x34d399, nadirHex: 0x030805,
    hemiSkyHex: 0x4ade80, hemiGroundHex: 0x78350f, hemiIntensity: 0.82,
    keyHex: 0xd1fae5, keyIntensity: 2.2, keyPos: [24, 44, 22],
    rimHex: 0xf59e0b, rimIntensity: 1.5, rimPos: [-28, 16, -24],
    starCount: 320, starOpacity: 0.72,
    groundKind: 'weathered-basalt', groundBaseHex: 0x14261c, groundAccentHex: 0x22c55e,
    groundY: -0.05, groundRepeat: 16, horizonHexAccent: 0x0f2e1c, hasPlanetaryBody: false,
    bloomStrength: 0.25, bloomRadius: 0.35, bloomThreshold: 0.89, exposure: 1.08,
  },
  'tactical-clean': {
    bgHex: 0x0c1524, fogHex: 0x121e33, fogDensity: 0.0052,
    zenithHex: 0x070d18, horizonHex: 0x25364f, solarGlowHex: 0x7dd3fc, nadirHex: 0x090e18,
    hemiSkyHex: 0x94a3b8, hemiGroundHex: 0x1e293b, hemiIntensity: 0.98,
    keyHex: 0xf8fafc, keyIntensity: 2.35, keyPos: [32, 52, 28],
    rimHex: 0x38bdf8, rimIntensity: 1.35, rimPos: [-30, 24, -26],
    starCount: 180, starOpacity: 0.45,
    groundKind: 'panel-armor', groundBaseHex: 0x1b2638, groundAccentHex: 0x475569,
    groundY: -0.05, groundRepeat: 20, horizonHexAccent: 0x1e293b, hasPlanetaryBody: false,
    bloomStrength: 0.18, bloomRadius: 0.35, bloomThreshold: 0.92, exposure: 1.05,
  },
  'orbital-hdr': {
    bgHex: 0x02050d, fogHex: 0x040917, fogDensity: 0.0024,
    zenithHex: 0x010308, horizonHex: 0x10244a, solarGlowHex: 0x60a5fa, nadirHex: 0x02040a,
    hemiSkyHex: 0x7dd3fc, hemiGroundHex: 0x1e1b4b, hemiIntensity: 0.82,
    keyHex: 0xfff8eb, keyIntensity: 2.85, keyPos: [42, 48, 34],
    rimHex: 0x3b82f6, rimIntensity: 1.6, rimPos: [-38, 16, -34],
    starCount: 920, starOpacity: 0.92,
    groundKind: 'weathered-basalt', groundBaseHex: 0x182234, groundAccentHex: 0x3b82f6,
    groundY: -6.5, groundRepeat: 14, horizonHexAccent: 0x172554, hasPlanetaryBody: true,
    bloomStrength: 0.22, bloomRadius: 0.35, bloomThreshold: 0.90, exposure: 1.10,
  },
  custom: {
    bgHex: 0x101826, fogHex: 0x162033, fogDensity: 0.0035,
    zenithHex: 0x0b1220, horizonHex: 0x2d3f5e, solarGlowHex: 0xfde68a, nadirHex: 0x0f172a,
    hemiSkyHex: 0xcbd5e1, hemiGroundHex: 0x334155, hemiIntensity: 1.0,
    keyHex: 0xfff8ed, keyIntensity: 2.4, keyPos: [30, 50, 28],
    rimHex: 0x7dd3fc, rimIntensity: 1.1, rimPos: [-28, 22, -24],
    starCount: 0, starOpacity: 0,
    groundKind: 'panel-armor', groundBaseHex: 0x273449, groundAccentHex: 0x64748b,
    groundY: -0.05, groundRepeat: 16, horizonHexAccent: 0x334155, hasPlanetaryBody: false,
    bloomStrength: 0.14, bloomRadius: 0.32, bloomThreshold: 0.92, exposure: 1.04,
  },
};

export function getPreset3DConfig(presetId: VisualPresetId): Preset3DConfig {
  return PRESET_CONFIGS[presetId] ?? PRESET_CONFIGS['custom'];
}

function blendHex(baseHex: number, tintHex: number, amount: number): number {
  const c = new THREE.Color(baseHex);
  c.lerp(new THREE.Color(tintHex), clamp(amount, 0, 1));
  return c.getHex();
}

function parseCssHex24(css: string | undefined): number | null {
  if (!css) return null;
  const clean = css.replace(/^#/, '').trim();
  if (clean.length !== 6) return null;
  const n = Number.parseInt(clean, 16);
  return Number.isFinite(n) ? n & 0xffffff : null;
}

export function getPreset3DConfigForArtStyle(
  artStyle: ArtStyleId,
  lightingMood?: LightingMoodId,
  colorPaletteMood?: ColorPaletteMoodId,
): Preset3DConfig {
  const recipe = getArtStyleRecipe(artStyle);
  const baseCfg = getPreset3DConfig(recipe.basePreset);
  const rawStrength = recipe.preset3dOverrides.bloomStrength ?? recipe.bloomStrength;
  const rawThreshold = recipe.preset3dOverrides.bloomThreshold ?? recipe.bloomThreshold;
  let merged: Preset3DConfig = {
    ...baseCfg,
    ...recipe.preset3dOverrides,
    bloomStrength: clamp(rawStrength, 0, 0.26),
    bloomThreshold: clamp(rawThreshold, 0.88, 1.0),
    ...(recipe.pixelArt ? { nearestFilter: true } : {}),
  };
  if (lightingMood && lightingMood !== 'custom') {
    const mood = getRuntimeLightingMood(lightingMood);
    merged = {
      ...merged,
      keyHex: blendHex(merged.keyHex, mood.keyTintHex, 0.35),
      keyIntensity: Math.max(0.2, merged.keyIntensity * mood.keyIntensityScale),
      hemiSkyHex: blendHex(merged.hemiSkyHex, mood.hemiTintHex, 0.35),
      hemiIntensity: Math.max(0.15, merged.hemiIntensity * mood.hemiIntensityScale),
      rimHex: blendHex(merged.rimHex, mood.rimTintHex, 0.35),
      rimIntensity: Math.max(0.1, merged.rimIntensity * mood.rimIntensityScale),
      fogHex: blendHex(merged.fogHex, mood.fogTintHex, 0.35),
      fogDensity: Math.max(0.0005, merged.fogDensity * mood.fogDensityScale),
      exposure: clamp(merged.exposure + mood.exposureDelta, 0.6, 1.5),
      bloomStrength: clamp(merged.bloomStrength, 0, 0.26),
      bloomThreshold: clamp(merged.bloomThreshold, 0.88, 1.0),
    };
  }
  if (colorPaletteMood) {
    const pm = getRuntimeColorPaletteMood(colorPaletteMood);
    if (!pm.passthrough) {
      const accentHex = parseCssHex24(pm.accentHex);
      const dangerHex = parseCssHex24(pm.dangerHex);
      const envHex = colorPaletteMood === 'high-contrast-accessible'
        ? 0x080b12
        : (parseCssHex24(pm.swatchesHex[0]) ?? accentHex);
      const envMix = colorPaletteMood === 'high-contrast-accessible' ? 0.68 : 0.26;
      const accentMix = colorPaletteMood === 'high-contrast-accessible' ? 0.85 : 0.58;
      merged = {
        ...merged,
        ...(envHex !== null ? {
          bgHex: blendHex(merged.bgHex, envHex, envMix),
          fogHex: blendHex(merged.fogHex, envHex, envMix),
          horizonHex: blendHex(merged.horizonHex, envHex, envMix * 0.9),
          groundBaseHex: blendHex(merged.groundBaseHex, envHex, envMix * 0.8),
        } : {}),
        ...(accentHex !== null ? {
          groundAccentHex: blendHex(merged.groundAccentHex, accentHex, accentMix),
          rimHex: blendHex(merged.rimHex, accentHex, accentMix * 0.9),
        } : {}),
        ...(dangerHex !== null || accentHex !== null ? {
          solarGlowHex: blendHex(merged.solarGlowHex, dangerHex ?? accentHex ?? merged.solarGlowHex, 0.48),
        } : {}),
        bloomStrength: clamp(merged.bloomStrength, 0, 0.26),
        bloomThreshold: clamp(merged.bloomThreshold, 0.88, 1.0),
      };
    }
  }
  return merged;
}

function buildAtmosphericSkyDome(cfg: Preset3DConfig): THREE.Mesh {
  const geo = new THREE.SphereGeometry(440, 32, 24);
  const pos = geo.attributes['position'];
  const count = pos ? pos.count : 0;
  const colors = new Float32Array(count * 3);

  const zenith = new THREE.Color(cfg.zenithHex);
  const horizon = new THREE.Color(cfg.horizonHex);
  const solar = new THREE.Color(cfg.solarGlowHex);
  const nadir = new THREE.Color(cfg.nadirHex);
  const sunDir = new THREE.Vector3(cfg.keyPos[0], Math.max(8, cfg.keyPos[1] * 0.45), -Math.abs(cfg.keyPos[2])).normalize();
  const dir = new THREE.Vector3();
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    dir.set(pos ? pos.getX(i) : 0, pos ? pos.getY(i) : 0, pos ? pos.getZ(i) : 0).normalize();
    if (dir.y >= 0) {
      tmp.copy(horizon).lerp(zenith, Math.pow(dir.y, 0.58));
      const horizonBand = Math.pow(1 - dir.y, 3.2);
      const sunAlign = Math.max(0, dir.dot(sunDir));
      const mieScatter = Math.pow(sunAlign, 5.0) * 0.55 + horizonBand * Math.pow(sunAlign, 1.5) * 0.35;
      tmp.lerp(solar, Math.min(0.82, mieScatter));
    } else {
      tmp.copy(horizon).lerp(nadir, Math.pow(Math.min(1, -dir.y * 1.35), 0.72));
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false, fog: false });
  const dome = new THREE.Mesh(geo, mat);
  dome.renderOrder = -100;
  dome.userData['isSky'] = true;
  dome.userData['depthLayer'] = 'sky';
  return dome;
}

function buildStarfield(count: number, opacity: number, seed: number): THREE.Points {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rand = createMulberry32(seed);
  const c = new THREE.Color();
  const palette = [0xe0f2fe, 0xfff7ed, 0x93c5fd, 0xfde68a, 0xc4b5fd] as const;

  for (let i = 0; i < count; i++) {
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const r = 250 + rand() * 140;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    positions[i * 3] = r * s * Math.cos(theta);
    positions[i * 3 + 1] = Math.abs(r * u) * 0.85 + 6;
    positions[i * 3 + 2] = r * s * Math.sin(theta);

    c.setHex(palette[i % palette.length] ?? 0xffffff).multiplyScalar(0.55 + rand() * 0.6);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 1.5, sizeAttenuation: true, vertexColors: true, transparent: true, opacity, depthWrite: false, fog: false,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData['isSky'] = true;
  pts.userData['depthLayer'] = 'sky';
  return pts;
}

function buildParallaxHorizon(cfg: Preset3DConfig, seed: number): THREE.Group {
  const group = new THREE.Group();
  group.userData['isEnvironment'] = true;
  group.userData['depthLayer'] = 'horizon';

  const ridgeGeo = new THREE.CylinderGeometry(168, 182, 28, 64, 2, true);
  const pos = ridgeGeo.attributes['position'];
  if (pos) {
    for (let i = 0; i < pos.count; i++) {
      const vy = pos.getY(i);
      if (vy > 2) {
        const ang = Math.atan2(pos.getZ(i), pos.getX(i));
        const crest = Math.sin(ang * 5 + seed * 0.1) * 6.5 + Math.cos(ang * 11 - seed * 0.2) * 3.8 + Math.sin(ang * 23) * 1.9;
        pos.setY(i, vy + crest);
      }
    }
    pos.needsUpdate = true;
    ridgeGeo.computeVertexNormals();
  }
  const ridgeMat = bakeProceduralPbrMaterial('weathered-basalt', {
    colorHex: cfg.horizonHexAccent, accentHex: cfg.horizonHex, repeat: 12, resolution: 128, seed: seed + 19, nearestFilter: cfg.nearestFilter,
  });
  ridgeMat.side = THREE.BackSide;
  const ridgeMesh = new THREE.Mesh(ridgeGeo, ridgeMat);
  ridgeMesh.position.y = cfg.groundY + 6;
  ridgeMesh.userData['isEnvironment'] = true;
  ridgeMesh.userData['depthLayer'] = 'horizon';
  group.add(ridgeMesh);

  if (cfg.hasPlanetaryBody) {
    const planetGroup = new THREE.Group();
    planetGroup.position.set(38, 16, -135);
    planetGroup.userData['isEnvironment'] = true;
    planetGroup.userData['depthLayer'] = 'horizon';

    const planetMat = bakeProceduralPbrMaterial('weathered-basalt', {
      colorHex: cfg.horizonHex, accentHex: cfg.solarGlowHex, repeat: 3, resolution: 256, seed: seed + 73,
    });
    const planetMesh = new THREE.Mesh(new THREE.SphereGeometry(28, 32, 24), planetMat);
    planetMesh.rotation.z = 0.28;
    planetMesh.userData['isEnvironment'] = true;
    planetGroup.add(planetMesh);

    const ringMat = bakeProceduralPbrMaterial('energy-shield', {
      colorHex: cfg.solarGlowHex, accentHex: cfg.hemiSkyHex, repeat: 4, resolution: 128, seed: seed + 131, emissiveIntensity: 0.42,
    });
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(36, 54, 56), ringMat);
    ringMesh.rotation.set(Math.PI * 0.41, 0.22, -0.18);
    ringMesh.userData['isEnvironment'] = true;
    planetGroup.add(ringMesh);
    group.add(planetGroup);
  }

  return group;
}

function buildTexturedTerrainFloor(cfg: Preset3DConfig, seed: number): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(240, 240, 44, 44);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes['position'];
  if (pos) {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 28) {
        const mask = Math.min(1, (r - 28) / 48);
        const undulation = (Math.sin(x * 0.065 + seed) * Math.cos(z * 0.065 - seed) * 3.4 + Math.sin((x + z) * 0.13) * 1.35) * mask * mask;
        pos.setY(i, undulation);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  const mat = bakeProceduralPbrMaterial(cfg.groundKind, {
    colorHex: cfg.groundBaseHex, accentHex: cfg.groundAccentHex, repeat: cfg.groundRepeat, resolution: 256, seed: seed + 401, normalScale: 0.9, nearestFilter: cfg.nearestFilter,
  });
  const ground = new THREE.Mesh(geo, mat);
  ground.position.y = cfg.groundY;
  ground.receiveShadow = true;
  ground.userData['isEnvironment'] = true;
  ground.userData['depthLayer'] = 'ground';
  return ground;
}

export function buildProceduralEnvMap3D(
  renderer: THREE.WebGLRenderer,
  presetId: VisualPresetId,
  overrides?: Partial<Preset3DConfig>,
): THREE.Texture | null {
  try {
    const baseCfg = PRESET_CONFIGS[presetId] ?? PRESET_CONFIGS['custom'];
    const cfg = overrides ? { ...baseCfg, ...overrides } : baseCfg;
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(cfg.bgHex);

    const skyDome = buildAtmosphericSkyDome(cfg);
    envScene.add(skyDome);

    // Emissive studio reflection cards matching key + rim + zenith so metallic PBR pops
    const cardGeo = new THREE.PlaneGeometry(18, 12);
    const keyMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(cfg.keyHex).multiplyScalar(2.4), side: THREE.DoubleSide });
    const keyCard = new THREE.Mesh(cardGeo, keyMat);
    keyCard.position.set(cfg.keyPos[0] * 0.45, cfg.keyPos[1] * 0.45, cfg.keyPos[2] * 0.45);
    keyCard.lookAt(0, 0, 0);
    envScene.add(keyCard);

    const rimMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(cfg.rimHex).multiplyScalar(1.9), side: THREE.DoubleSide });
    const rimCard = new THREE.Mesh(cardGeo, rimMat);
    rimCard.position.set(cfg.rimPos[0] * 0.45, cfg.rimPos[1] * 0.45, cfg.rimPos[2] * 0.45);
    rimCard.lookAt(0, 0, 0);
    envScene.add(rimCard);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    skyDome.geometry.dispose();
    (skyDome.material as THREE.Material).dispose();
    cardGeo.dispose();
    keyMat.dispose();
    rimMat.dispose();
    return rt.texture;
  } catch {
    return null;
  }
}

export function applyPreset3D(
  scene: THREE.Scene,
  presetId: VisualPresetId,
  opts?: ApplyPreset3DOptions,
): Preset3DConfig {
  const existing = scene.getObjectByName(PRESET_RIG_NAME);
  if (existing) {
    disposeObject3D(existing);
  }

  const baseCfg = PRESET_CONFIGS[presetId] ?? PRESET_CONFIGS['custom'];
  const cfg = opts?.overrides ? { ...baseCfg, ...opts.overrides } : baseCfg;
  const seed = presetId.length * 9173 + 1337;
  scene.background = new THREE.Color(cfg.bgHex);
  scene.fog = new THREE.FogExp2(cfg.fogHex, cfg.fogDensity);

  const rig = new THREE.Group();
  rig.name = PRESET_RIG_NAME;
  rig.userData['isEnvironment'] = true;

  const hemi = new THREE.HemisphereLight(cfg.hemiSkyHex, cfg.hemiGroundHex, cfg.hemiIntensity);
  hemi.position.set(0, 60, 0);
  rig.add(hemi);

  const key = new THREE.DirectionalLight(cfg.keyHex, cfg.keyIntensity);
  key.name = PRESET_KEY_LIGHT_NAME;
  key.position.set(cfg.keyPos[0], cfg.keyPos[1], cfg.keyPos[2]);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  const sc = key.shadow.camera;
  sc.near = 2; sc.far = 170; sc.left = -48; sc.right = 48; sc.top = 48; sc.bottom = -48;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  rig.add(key);

  const rim = new THREE.DirectionalLight(cfg.rimHex, cfg.rimIntensity);
  rim.position.set(cfg.rimPos[0], cfg.rimPos[1], cfg.rimPos[2]);
  rig.add(rim);

  if (opts?.sky !== false) {
    rig.add(buildAtmosphericSkyDome(cfg));
    if (cfg.starCount > 0) rig.add(buildStarfield(cfg.starCount, cfg.starOpacity, seed));
  }
  if (opts?.horizon !== false) rig.add(buildParallaxHorizon(cfg, seed));
  if (opts?.ground !== false) rig.add(buildTexturedTerrainFloor(cfg, seed));

  scene.add(rig);
  return cfg;
}

export function applyArtStyle3D(
  scene: THREE.Scene,
  artStyle: ArtStyleId,
  opts?: ApplyPreset3DOptions,
): Preset3DConfig {
  const recipe = getArtStyleRecipe(artStyle);
  const artCfg = getPreset3DConfigForArtStyle(artStyle, opts?.lightingMood, opts?.colorPaletteMood);
  const mergedOverrides: Partial<Preset3DConfig> = opts?.overrides
    ? {
        ...artCfg,
        ...opts.overrides,
        bloomStrength: clamp(opts.overrides.bloomStrength ?? artCfg.bloomStrength, 0, 0.26),
        bloomThreshold: clamp(opts.overrides.bloomThreshold ?? artCfg.bloomThreshold, 0.88, 1.0),
        ...(recipe.pixelArt && opts.overrides.nearestFilter === undefined ? { nearestFilter: true } : {}),
      }
    : artCfg;
  return applyPreset3D(scene, recipe.basePreset, {
    ...opts,
    overrides: mergedOverrides,
  });
}
