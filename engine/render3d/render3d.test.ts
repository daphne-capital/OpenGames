import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  compressGzip,
  encodeBytesToBase64,
  type DocumentLike,
  type EmbeddedScriptNodeLike,
} from '../assets/deferred-stream.ts';
import type { VisualPresetId } from '../core/types.ts';
import { loadNormalizedGlb } from './gltf3d.ts';
import { createTrailRibbon3D } from './kit3d.ts';
import { PROCEDURAL_PBR_KINDS, bakeProceduralPbrMaterial, clearProceduralPbrCache } from './materials3d.ts';
import { applyArtStyle3D, applyPreset3D, getPreset3DConfig, getPreset3DConfigForArtStyle } from './presets3d.ts';
import { computeSceneVisualMetrics3D } from './stage3d.ts';

function buildMinimalTestGlb(): Uint8Array {
  const positions = new Float32Array([2, 4, -3, 6, 6, 0, 4, 5, 3]);
  const binBytes = new Uint8Array(positions.buffer);

  const gltfJson = JSON.stringify({
    asset: { version: '2.0', generator: 'opengames-test' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ name: 'HullMesh', mesh: 0 }],
    materials: [
      {
        name: 'ArmorMat',
        pbrMetallicRoughness: {
          baseColorFactor: [0.85, 0.9, 1.0, 1.0],
          metallicFactor: 0.8,
          roughnessFactor: 0.3,
        },
      },
    ],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, material: 0 }] }],
    buffers: [{ byteLength: binBytes.byteLength }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: binBytes.byteLength }],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 3,
        type: 'VEC3',
        min: [2, 4, -3],
        max: [6, 6, 3],
      },
    ],
  });

  const rawJson = new TextEncoder().encode(gltfJson);
  const jsonPad = (4 - (rawJson.byteLength % 4)) % 4;
  const jsonLen = rawJson.byteLength + jsonPad;
  const totalLen = 12 + 8 + jsonLen + 8 + binBytes.byteLength;

  const out = new Uint8Array(totalLen);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); // 'glTF'
  dv.setUint32(4, 2, true);
  dv.setUint32(8, totalLen, true);

  dv.setUint32(12, jsonLen, true);
  dv.setUint32(16, 0x4e4f534a, true); // 'JSON'
  out.set(rawJson, 20);
  for (let i = 0; i < jsonPad; i++) {
    out[20 + rawJson.byteLength + i] = 0x20;
  }

  const binChunkOffset = 20 + jsonLen;
  dv.setUint32(binChunkOffset, binBytes.byteLength, true);
  dv.setUint32(binChunkOffset + 4, 0x004e4942, true); // 'BIN\0'
  out.set(binBytes, binChunkOffset + 8);

  return out;
}

function createSingleScriptDoc(id: string, base64Payload: string): DocumentLike {
  const nodes = new Map<string, EmbeddedScriptNodeLike>();
  const node: EmbeddedScriptNodeLike = {
    textContent: base64Payload,
    getAttribute(attr: string): string | null {
      if (attr === 'type') return 'application/octet-stream';
      if (attr === 'data-encoding') return 'gzip';
      return null;
    },
    remove(): void {
      nodes.delete(id);
    },
  };
  nodes.set(id, node);
  return {
    getElementById(lookup: string): EmbeddedScriptNodeLike | null {
      return nodes.get(lookup) ?? null;
    },
  };
}

describe('engine/render3d PBR pipeline, GLTFLoader, atmospheric presets & VisualMetrics', () => {
  it('bakes all 28 procedural PBR materials with SRGBColorSpace on .map, linear NoColorSpace on normal/ORM, and nearestFilter support', () => {
    clearProceduralPbrCache();
    assert.equal(PROCEDURAL_PBR_KINDS.length, 28);
    assert.ok(PROCEDURAL_PBR_KINDS.includes('voxel-grid'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('concrete-slabs'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('porcelain-tile'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('fresco-plaster'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('circuit-trace'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('sand-zen-rake'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('marble-vein'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('copper-plate'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('jade-carving'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('greek-terracotta'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('runestone-slate'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('bamboo-tatami'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('lava-basalt'));
    assert.ok(PROCEDURAL_PBR_KINDS.includes('coral-reef'));

    for (const kind of PROCEDURAL_PBR_KINDS) {
      const mat = bakeProceduralPbrMaterial(kind, { resolution: 128, repeat: 2, seed: 42 });
      assert.ok(mat instanceof THREE.MeshStandardMaterial);
      assert.ok(mat.map instanceof THREE.DataTexture, `expected DataTexture .map for ${kind}`);
      assert.ok(mat.normalMap instanceof THREE.DataTexture, `expected DataTexture .normalMap for ${kind}`);
      assert.ok(mat.roughnessMap instanceof THREE.DataTexture, `expected DataTexture .roughnessMap for ${kind}`);
      assert.ok(mat.metalnessMap instanceof THREE.DataTexture, `expected DataTexture .metalnessMap for ${kind}`);

      assert.equal(mat.map.colorSpace, THREE.SRGBColorSpace, `${kind} .map must be SRGBColorSpace`);
      assert.equal(mat.normalMap.colorSpace, THREE.NoColorSpace, `${kind} .normalMap must be linear NoColorSpace`);
      assert.equal(mat.roughnessMap.colorSpace, THREE.NoColorSpace, `${kind} .roughnessMap must be linear NoColorSpace`);
      assert.equal(mat.metalnessMap.colorSpace, THREE.NoColorSpace, `${kind} .metalnessMap must be linear NoColorSpace`);

      // Verify OpenGL +Y tangent-space normal map contains micro-surface detail (non-constant XY gradients & +Z hemisphere)
      const normBytes = mat.normalMap.image.data as Uint8Array;
      let nonFlatPixels = 0;
      for (let i = 0; i < normBytes.length; i += 4) {
        const nx = normBytes[i] ?? 128;
        const ny = normBytes[i + 1] ?? 128;
        const nz = normBytes[i + 2] ?? 255;
        if (Math.abs(nx - 128) > 2 || Math.abs(ny - 128) > 2) nonFlatPixels++;
        assert.ok(nz >= 128, 'normal Z must remain in +Z tangent hemisphere');
      }
      assert.ok(nonFlatPixels > 200, `expected non-flat micro-normal relief for ${kind}`);
    }

    const nearest = bakeProceduralPbrMaterial('riveted-brass', { resolution: 64, nearestFilter: true });
    assert.equal(nearest.map?.minFilter, THREE.NearestFilter);
    assert.equal(nearest.map?.magFilter, THREE.NearestFilter);
    assert.equal(nearest.map?.generateMipmaps, false);

    const shield = bakeProceduralPbrMaterial('energy-shield', { resolution: 64 });
    assert.equal(shield.transparent, true);
    assert.equal(typeof shield.onBeforeCompile, 'function');
  });

  it('honors lightingMood and pixelArt nearestFilter in getPreset3DConfigForArtStyle and applyArtStyle3D', () => {
    const base = getPreset3DConfigForArtStyle('steampunk-brass');
    const noir = getPreset3DConfigForArtStyle('steampunk-brass', 'noir-chiaroscuro');
    assert.ok(noir.bloomStrength <= 0.26 && noir.bloomThreshold >= 0.88);
    assert.ok(noir.fogDensity > base.fogDensity);
    assert.ok(noir.exposure < base.exposure);

    const pxCfg = getPreset3DConfigForArtStyle('pixel-16bit', 'golden-hour');
    assert.equal(pxCfg.nearestFilter, true);
    assert.ok(pxCfg.bloomStrength <= 0.26 && pxCfg.bloomThreshold >= 0.88);

    const scene = new THREE.Scene();
    const applied = applyArtStyle3D(scene, 'pixel-8bit', {
      lightingMood: 'neon-night',
      sky: false,
      horizon: false,
      overrides: { bloomStrength: 0.99, bloomThreshold: 0.1 },
    });
    assert.equal(applied.nearestFilter, true);
    assert.ok(applied.bloomStrength <= 0.26);
    assert.ok(applied.bloomThreshold >= 0.88);

    // Axis 19 colorPaletteMood modulation: style-native passthrough vs colorblind/high-contrast
    assert.deepEqual(
      getPreset3DConfigForArtStyle('steampunk-brass', undefined, 'style-native'),
      base,
      'style-native must be passthrough in 3D preset config',
    );
    const okabe3d = getPreset3DConfigForArtStyle('steampunk-brass', undefined, 'colorblind-okabe-ito');
    assert.notEqual(okabe3d.rimHex, base.rimHex);
    assert.notEqual(okabe3d.groundAccentHex, base.groundAccentHex);
    assert.ok(okabe3d.bloomStrength <= 0.26 && okabe3d.bloomThreshold >= 0.88);

    const hc3d = applyArtStyle3D(scene, 'dark-gothic', {
      colorPaletteMood: 'high-contrast-accessible',
      sky: false,
      horizon: false,
      ground: false,
    });
    assert.ok(hc3d.bloomStrength <= 0.26 && hc3d.bloomThreshold >= 0.88);
    assert.notEqual(hc3d.rimHex, getPreset3DConfigForArtStyle('dark-gothic').rimHex);
  });

  it('decompresses and normalizes .glb.gz streams via GLTFLoader.parse with independent hit-flash instances', async () => {
    const glbBytes = buildMinimalTestGlb();
    const gz = await compressGzip(glbBytes);
    const doc = createSingleScriptDoc('models/ship.glb.gz', encodeBytesToBase64(gz));

    const asset = await loadNormalizedGlb('./models/ship.glb.gz', {
      targetSize: 2.0,
      pivot: 'bottom',
      doc,
    });

    // Original bounds were 4x2x6 (maxDim = 6), so targetSize=2.0 scales by 1/3 -> size (4/3, 2/3, 2.0) and min.y = 0
    assert.ok(Math.abs(asset.size.z - 2.0) < 1e-3);
    assert.ok(Math.abs(asset.bounds.min.y) < 1e-3, `expected bottom pivot min.y = 0, got ${asset.bounds.min.y}`);
    const center = asset.bounds.getCenter(new THREE.Vector3());
    assert.ok(Math.abs(center.x) < 1e-3 && Math.abs(center.z) < 1e-3, 'expected X/Z centered');

    const instA = asset.instantiate();
    const instB = asset.instantiate();
    assert.ok(instA instanceof THREE.Group);
    assert.ok(instB instanceof THREE.Group);

    instA.setHitFlash(1.0, 0xff2255);
    let matA: THREE.MeshStandardMaterial | null = null;
    let matB: THREE.MeshStandardMaterial | null = null;
    instA.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial) matA = o.material;
    });
    instB.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial) matB = o.material;
    });

    assert.ok(matA !== null && matB !== null && matA !== matB);
    assert.equal((matA as THREE.MeshStandardMaterial).emissive.getHex(), 0xff2255);
    assert.ok((matA as THREE.MeshStandardMaterial).emissiveIntensity > 2.5);
    assert.equal((matB as THREE.MeshStandardMaterial).emissive.getHex(), 0x000000);
    assert.equal((matB as THREE.MeshStandardMaterial).emissiveIntensity, 1);

    instA.setHitFlash(0);
    assert.equal((matA as THREE.MeshStandardMaterial).emissive.getHex(), 0x000000);
    assert.equal((matA as THREE.MeshStandardMaterial).emissiveIntensity, 1);
    asset.dispose();
  });

  it('removes debug GridHelper across all 5 presets and calibrates HDR bloom within tightened bounds', () => {
    const presets: readonly VisualPresetId[] = [
      'neon-cyber',
      'sunny-stylized',
      'retro-crt',
      'tactical-clean',
      'orbital-hdr',
    ];
    const camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.2, 1000);
    camera.position.set(0, 14, 18);
    camera.lookAt(0, 0, 0);

    for (const p of presets) {
      const cfg = getPreset3DConfig(p);
      assert.ok(cfg.bloomThreshold >= 0.88 && cfg.bloomThreshold <= 0.94, `${p} threshold out of range`);
      assert.ok(cfg.bloomStrength >= 0.16 && cfg.bloomStrength <= 0.25, `${p} strength out of range`);
      assert.equal(cfg.bloomRadius, 0.35, `${p} radius should be 0.35`);

      const scene = new THREE.Scene();
      applyPreset3D(scene, p);
      const metrics = computeSceneVisualMetrics3D(scene, camera, 1280, 720);
      assert.equal(metrics.debugGridActive, false, `${p} must not include a debug GridHelper`);
      assert.ok((metrics.depthLayers ?? 0) >= 3, `${p} should have >= 3 depth layers`);
      assert.ok((metrics.boundTextures ?? 0) >= 3, `${p} environment should bind procedural PBR textures`);
    }
  });

  it('mechanically catches rawPrimitiveActors and measures hero screen projection + VFX trail ribbons', () => {
    const scene = new THREE.Scene();
    applyPreset3D(scene, 'tactical-clean');

    const camera = new THREE.PerspectiveCamera(55, 1280 / 720, 0.2, 1000);
    camera.position.set(0, 10, 14);
    camera.lookAt(0, 0, 0);

    // Lazy 3-part untextured cylinder/cone/sphere actor -> must be flagged!
    const lazyShip = new THREE.Group();
    lazyShip.userData['entityId'] = 'player';
    const flatMat = new THREE.MeshStandardMaterial({ color: 0xcccccc });
    lazyShip.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 2, 8), flatMat));
    lazyShip.add(new THREE.Mesh(new THREE.ConeGeometry(0.4, 1, 8), flatMat));
    lazyShip.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), flatMat));
    scene.add(lazyShip);

    const ribbon = createTrailRibbon3D({ width: 0.35 });
    ribbon.pushPoint(0, 0.5, 1.0);
    ribbon.pushPoint(0, 0.5, 1.5);
    ribbon.pushPoint(0, 0.5, 2.2);
    ribbon.step(0.016, camera.position);
    scene.add(ribbon.object);

    const lazyMetrics = computeSceneVisualMetrics3D(scene, camera, 1280, 720);
    assert.equal(lazyMetrics.rawPrimitiveActors, 3);
    assert.ok((lazyMetrics.heroScreenSizePx ?? 0) > 40);

    // Replace lazy actor with PBR-textured mesh + check GridHelper detection
    scene.remove(lazyShip);
    const texturedHero = new THREE.Mesh(
      new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-1.5, -1.5), new THREE.Vector2(1.5, -1.5), new THREE.Vector2(0, 1.8)]), {
        depth: 0.5,
        bevelEnabled: true,
      }),
      bakeProceduralPbrMaterial('panel-armor', { resolution: 64 })
    );
    scene.add(texturedHero);

    const cleanMetrics = computeSceneVisualMetrics3D(scene, camera, 1280, 720, { heroObject: texturedHero });
    assert.equal(cleanMetrics.rawPrimitiveActors, 0);
    assert.ok((cleanMetrics.heroScreenSizePx ?? 0) >= 72);

    const debugGrid = new THREE.GridHelper(20, 10);
    scene.add(debugGrid);
    const gridMetrics = computeSceneVisualMetrics3D(scene, camera, 1280, 720, { heroObject: texturedHero });
    assert.equal(gridMetrics.debugGridActive, true);
    ribbon.dispose();
  });
});
