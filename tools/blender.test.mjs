/**
 * Headless Blender 4.2+/5.x & `og_blender_kit.py` / `og_studio_rig.py` integration test suite.
 * Run via: `node --test tools/blender.test.mjs`
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

import { inspectGlbBuffer } from './asset-norm.mjs';
import { probeBlender, runBlenderScript, renderGlbSheet } from './blender.mjs';

function readPngSize(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.readUInt32BE(0), 0x89504e47, 'Expected PNG magic signature');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), bytes: buf.length };
}

test('blender.mjs + og_blender_kit.py: probes Blender 4.2+/5.x, exports normalized .glb + .glb.gz, and renders 2048x512 4-view PNG', async (t) => {
  const probe = await probeBlender();
  if (!probe.ok) {
    if (process.env.OPENGAMES_REQUIRE_BLENDER === '1') {
      assert.fail(`Blender required by OPENGAMES_REQUIRE_BLENDER=1 but unavailable: ${probe.error}`);
    }
    t.skip('Blender binary not installed in this environment (set OPENGAMES_REQUIRE_BLENDER=1 to enforce).');
    return;
  }
  assert.equal(probe.ok, true);
  assert.match(probe.version, /^(?:4\.[2-9]|5\.)/, `Expected Blender 4.2+/5.x, got ${probe.version}`);
  assert.equal(probe.gltfExporter, true);
  assert.equal(probe.gltfImporter, true);
  assert.ok(probe.engines.eevee || probe.engines.cycles);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-blender-test-'));
  try {
    const scriptPath = path.join(tmpDir, 'build_turret.py');
    const glbPath = path.join(tmpDir, 'turret.glb');
    const sheetFromKit = path.join(tmpDir, 'turret-kit-4view.png');
    const sheetFromCli = path.join(tmpDir, 'turret-cli-4view.png');
    const spritePath = path.join(tmpDir, 'turret-sprites.png');

    const pySource = [
      'import bpy, sys',
      'import og_blender_kit as og',
      'argv = sys.argv[sys.argv.index("--") + 1:]',
      'glb_out, sheet_out, sprite_out = argv[0], argv[1], argv[2]',
      'og.reset_scene()',
      'hull_mat = og.make_pbr_material("HullSteel", "#38bdf8", metallic=0.65, roughness=0.28)',
      'core_mat = og.make_pbr_material("EnergyCore", (0.2, 0.9, 1.0), metallic=0.1, roughness=0.2, emission="#38bdf8", emission_strength=2.5)',
      'bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1.2, depth=0.9, location=(0, 0, 0.45))',
      'base = bpy.context.active_object',
      'base.data.materials.append(hull_mat)',
      'bpy.ops.mesh.primitive_cube_add(size=1.1, location=(0, 0, 1.15))',
      'head = bpy.context.active_object',
      'head.parent = base',
      'head.data.materials.append(hull_mat)',
      'bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.18, depth=1.3, location=(0, -0.85, 1.15), rotation=(1.5708, 0, 0))',
      'barrel = bpy.context.active_object',
      'barrel.parent = head',
      'barrel.data.materials.append(core_mat)',
      'og.add_bevel_and_normals(base, width=0.03, segments=2)',
      'norm = og.normalize_hierarchy([base], target_size=2.0, pivot="BOTTOM")',
      'og.export_glb(glb_out, gzip_out=True)',
      'og.render_4view_sheet([base], sheet_out, res_per_view=512)',
      'og.render_2d_spritesheet([base], sprite_out, frames=4, angle_mode="TURNTABLE", size=128)',
      'import json; print("OG_BLENDER_JSON:" + json.dumps(norm))',
    ].join('\n');

    fs.writeFileSync(scriptPath, pySource, 'utf8');
    const runRes = await runBlenderScript(scriptPath, [glbPath, sheetFromKit, spritePath]);
    assert.equal(runRes.ok, true);

    assert.ok(fs.existsSync(glbPath), 'Expected .glb output');
    assert.ok(fs.existsSync(`${glbPath}.gz`), 'Expected .glb.gz output');

    const glbBuf = fs.readFileSync(glbPath);
    const glbInfo = inspectGlbBuffer(glbBuf);
    assert.ok(glbInfo.meshes >= 3, `Expected >= 3 meshes, got ${glbInfo.meshes}`);
    assert.ok(glbInfo.materials >= 2, `Expected >= 2 PBR materials, got ${glbInfo.materials}`);
    assert.ok(glbInfo.totalVertices > 40);
    assert.ok(Math.abs(Math.max(...runRes.result.size) - 2.0) < 0.05, `Expected normalized world extent ~2.0, got ${JSON.stringify(runRes.result)}`);
    assert.ok(Math.abs(runRes.result.min[2]) < 0.02, `Expected BOTTOM pivot z=0, got ${runRes.result.min[2]}`);
    assert.ok(glbInfo.bounds.maxExtent > 1.4 && glbInfo.bounds.maxExtent <= 2.05, `Expected baked vertex extent <= 2.0, got ${glbInfo.bounds.maxExtent}`);

    const decompressed = zlib.gunzipSync(fs.readFileSync(`${glbPath}.gz`));
    assert.ok(decompressed.equals(glbBuf), '.glb.gz must decompress byte-identically to .glb');

    const kitPng = readPngSize(sheetFromKit);
    assert.equal(kitPng.width, 2048);
    assert.equal(kitPng.height, 512);

    const spritePng = readPngSize(spritePath);
    assert.equal(spritePng.width, 512);
    assert.equal(spritePng.height, 128);

    // Also verify `blender.mjs sheet <glbPath> --out <4view.png>`
    const sheetRes = await renderGlbSheet(glbPath, sheetFromCli, { res: 512 });
    assert.equal(sheetRes.ok, true);
    assert.equal(sheetRes.width, 2048);
    assert.equal(sheetRes.height, 512);
    assert.deepEqual(sheetRes.views, ['Front', '3/4', 'Side', 'Top']);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
