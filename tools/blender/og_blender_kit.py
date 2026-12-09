"""
OpenGames Headless Blender 5.x Procedural & GLB Studio Kit (`og_blender_kit.py`).
Provides deterministic scene reset, PBR material creation, hard-surface bevel + weighted
normals, hierarchy scale/pivot normalization, GLB + `.glb.gz` export, 2048x512 4-view
contact-sheet rendering (`Front`, `3/4`, `Side`, `Top`), and 2D turntable spritesheets.
"""

from __future__ import annotations

import addon_utils
import bpy
import gzip
import json
import math
import os
import sys
from mathutils import Matrix, Vector
from og_studio_rig import (
    aim_camera,
    cleanup_studio_rig,
    create_studio_rig,
    ensure_studio_world,
    render_panels_to_strip,
    select_fast_render_engine,
)


def _parse_rgba(color, default=(0.8, 0.85, 0.9, 1.0)) -> tuple[float, float, float, float]:
    if color is None:
        return default
    if isinstance(color, int):
        return (((color >> 16) & 0xFF) / 255.0, ((color >> 8) & 0xFF) / 255.0, (color & 0xFF) / 255.0, 1.0)
    if isinstance(color, str):
        s = color.strip().lstrip("#")
        if len(s) in (6, 8):
            a = int(s[6:8], 16) / 255.0 if len(s) == 8 else 1.0
            return (int(s[0:2], 16) / 255.0, int(s[2:4], 16) / 255.0, int(s[4:6], 16) / 255.0, a)
    seq = list(color)
    if len(seq) == 3:
        return (float(seq[0]), float(seq[1]), float(seq[2]), 1.0)
    if len(seq) >= 4:
        return (float(seq[0]), float(seq[1]), float(seq[2]), float(seq[3]))
    return default


def reset_scene():
    """Clear all objects, data blocks, and collections, establishing a clean metric studio scene."""
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    for group in (
        bpy.data.meshes,
        bpy.data.materials,
        bpy.data.lights,
        bpy.data.cameras,
        bpy.data.curves,
        bpy.data.armatures,
        bpy.data.images,
    ):
        for block in list(group):
            group.remove(block)

    scene = bpy.context.scene
    scene.frame_set(1)
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    ensure_studio_world(scene, (0.045, 0.06, 0.095, 1.0), 0.85)
    return scene


def make_pbr_material(
    name: str,
    base_color,
    metallic: float = 0.5,
    roughness: float = 0.35,
    emission=None,
    emission_strength: float = 0.0,
):
    """Create a Principled BSDF PBR material compatible with glTF 2.0 and Blender 4.x/5.x."""
    existing = bpy.data.materials.get(name)
    if existing is not None:
        bpy.data.materials.remove(existing)
    mat = bpy.data.materials.new(name=str(name))
    if mat.node_tree is None:
        mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    if bsdf is None:
        nodes.clear()
        bsdf = nodes.new("ShaderNodeBsdfPrincipled")
        out = nodes.new("ShaderNodeOutputMaterial")
        links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    rgba = _parse_rgba(base_color)
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Metallic"].default_value = max(0.0, min(1.0, float(metallic)))
    bsdf.inputs["Roughness"].default_value = max(0.02, min(1.0, float(roughness)))
    if rgba[3] < 0.999 and "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = rgba[3]

    em_socket = "Emission Color" if "Emission Color" in bsdf.inputs else ("Emission" if "Emission" in bsdf.inputs else None)
    if em_socket and (emission is not None or float(emission_strength) > 0.0):
        bsdf.inputs[em_socket].default_value = _parse_rgba(emission if emission is not None else rgba)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = float(emission_strength)
    return mat


def add_bevel_and_normals(obj, width: float = 0.03, segments: int = 2):
    """Attach angle-limited Bevel + smooth shading + WeightedNormal modifiers to mesh object(s)."""
    if isinstance(obj, (list, tuple, set)):
        for item in obj:
            add_bevel_and_normals(item, width=width, segments=segments)
        return obj
    if obj is None:
        return None
    if getattr(obj, "type", None) == "MESH" and obj.data is not None:
        bev = obj.modifiers.new(name="OG_Bevel", type="BEVEL")
        bev.width = max(1e-5, float(width))
        bev.segments = max(1, int(segments))
        bev.limit_method = "ANGLE"
        bev.angle_limit = math.radians(30.0)
        if hasattr(bev, "use_clamp_overlap"):
            bev.use_clamp_overlap = True
        elif hasattr(bev, "clamp_overlap"):
            bev.clamp_overlap = True

        for poly in obj.data.polygons:
            poly.use_smooth = True

        wn = obj.modifiers.new(name="OG_WeightedNormal", type="WEIGHTED_NORMAL")
        wn.keep_sharp = True
    for child in getattr(obj, "children", ()):
        if child.type == "MESH":
            add_bevel_and_normals(child, width=width, segments=segments)
    return obj


def _collect_hierarchy(target_objs):
    scene = bpy.context.scene
    if target_objs is None:
        roots = [o for o in scene.objects if o.parent is None and o.type not in ("CAMERA", "LIGHT")]
    elif isinstance(target_objs, bpy.types.Object):
        roots = [target_objs]
    else:
        objs = [o for o in target_objs if o is not None]
        obj_set = set(objs)
        roots = [o for o in objs if o.parent not in obj_set]

    all_objs = []
    seen = set()
    for r in roots:
        for item in [r, *list(r.children_recursive)]:
            if item.name not in seen:
                seen.add(item.name)
                all_objs.append(item)
    meshes = [o for o in all_objs if o.type == "MESH" and o.data is not None and len(o.data.vertices) > 0]
    return roots, meshes


def _compute_world_bounds(meshes):
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    min_v = Vector((float("inf"), float("inf"), float("inf")))
    max_v = Vector((float("-inf"), float("-inf"), float("-inf")))
    found = False
    for obj in meshes:
        eval_obj = obj.evaluated_get(depsgraph)
        mw = eval_obj.matrix_world
        for corner in eval_obj.bound_box:
            w = mw @ Vector(corner)
            min_v.x, min_v.y, min_v.z = min(min_v.x, w.x), min(min_v.y, w.y), min(min_v.z, w.z)
            max_v.x, max_v.y, max_v.z = max(max_v.x, w.x), max(max_v.y, w.y), max(max_v.z, w.z)
            found = True
    if not found:
        return Vector((-0.5, -0.5, 0.0)), Vector((0.5, 0.5, 1.0))
    return min_v, max_v


def normalize_hierarchy(root_objs=None, target_size: float = 1.0, pivot: str = "BOTTOM"):
    """Uniformly scale a hierarchy to `target_size` max extent and align its world pivot."""
    roots, meshes = _collect_hierarchy(root_objs)
    if not roots or not meshes:
        return {"scale": 1.0, "size": [0.0, 0.0, 0.0], "min": [0.0, 0.0, 0.0], "max": [0.0, 0.0, 0.0]}

    min_v, max_v = _compute_world_bounds(meshes)
    size_v = max_v - min_v
    max_ext = max(size_v.x, size_v.y, size_v.z)
    scale_factor = float(target_size) / max_ext if max_ext > 1e-6 else 1.0

    scale_mat = Matrix.Scale(scale_factor, 4)
    for r in roots:
        r.matrix_world = scale_mat @ r.matrix_world

    min_v, max_v = _compute_world_bounds(meshes)
    center = (min_v + max_v) * 0.5
    mode = str(pivot or "BOTTOM").upper()
    if mode == "BOTTOM":
        shift = Vector((-center.x, -center.y, -min_v.z))
    elif mode == "CENTER":
        shift = Vector((-center.x, -center.y, -center.z))
    elif mode == "TOP":
        shift = Vector((-center.x, -center.y, -max_v.z))
    else:
        shift = Vector((0.0, 0.0, 0.0))

    trans_mat = Matrix.Translation(shift)
    for r in roots:
        r.matrix_world = trans_mat @ r.matrix_world
    bpy.context.view_layer.update()

    # Bake object scales into mesh vertices so exported glTF nodes carry clean unit scale (1, 1, 1).
    _, all_hierarchy_meshes = _collect_hierarchy(roots)
    all_nodes = []
    seen_nodes = set()
    for r in roots:
        for item in [r, *list(r.children_recursive)]:
            if item.name not in seen_nodes:
                seen_nodes.add(item.name)
                all_nodes.append(item)

    decomposed = {o.name: o.matrix_world.decompose() for o in all_nodes}
    scaled_datablocks = set()
    for m_obj in all_hierarchy_meshes:
        _, _, sca = decomposed[m_obj.name]
        if abs(sca.x - 1.0) > 1e-5 or abs(sca.y - 1.0) > 1e-5 or abs(sca.z - 1.0) > 1e-5:
            if m_obj.data.users > 1:
                m_obj.data = m_obj.data.copy()
            if m_obj.data.name not in scaled_datablocks:
                scaled_datablocks.add(m_obj.data.name)
                m_obj.data.transform(Matrix.Diagonal((sca.x, sca.y, sca.z, 1.0)))
                m_obj.data.update()
            avg_s = (abs(sca.x) + abs(sca.y) + abs(sca.z)) / 3.0
            for mod in m_obj.modifiers:
                if mod.type == "BEVEL":
                    mod.width *= avg_s

    for node in all_nodes:
        loc, rot, _ = decomposed[node.name]
        node.matrix_world = Matrix.LocRotScale(loc, rot, Vector((1.0, 1.0, 1.0)))
        bpy.context.view_layer.update()

    min_v, max_v = _compute_world_bounds(meshes)
    final_size = max_v - min_v
    return {
        "scale": round(scale_factor, 6),
        "min": [round(min_v.x, 5), round(min_v.y, 5), round(min_v.z, 5)],
        "max": [round(max_v.x, 5), round(max_v.y, 5), round(max_v.z, 5)],
        "size": [round(final_size.x, 5), round(final_size.y, 5), round(final_size.z, 5)],
    }


def export_glb(filepath: str, gzip_out=True):
    """Export scene geometry as binary glTF 2.0 `.glb` (+ deterministic `.glb.gz` when `gzip_out=True`)."""
    abs_path = os.path.abspath(filepath)
    os.makedirs(os.path.dirname(abs_path), exist_ok=True)
    supported = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    desired = {
        "filepath": abs_path,
        "export_format": "GLB",
        "export_yup": True,
        "export_apply": True,
        "export_cameras": False,
        "export_lights": False,
    }
    bpy.ops.export_scene.gltf(**{k: v for k, v in desired.items() if k in supported})

    with open(abs_path, "rb") as f:
        raw = f.read()

    gz_path, gz_bytes = None, 0
    if gzip_out:
        gz_path = os.path.abspath(gzip_out if isinstance(gzip_out, str) else f"{abs_path}.gz")
        os.makedirs(os.path.dirname(gz_path), exist_ok=True)
        compressed = gzip.compress(raw, compresslevel=9, mtime=0)
        with open(gz_path, "wb") as gf:
            gf.write(compressed)
        gz_bytes = len(compressed)

    return {"glb": abs_path, "bytes": len(raw), "gzip": gz_path, "gzip_bytes": gz_bytes}


def render_4view_sheet(target_objs=None, out_png: str = "sheet.png", res_per_view: int = 512):
    """Render a `2048x512` (4 * res_per_view x res_per_view) contact sheet: Front, 3/4, Side, Top."""
    _, meshes = _collect_hierarchy(target_objs)
    min_v, max_v = _compute_world_bounds(meshes)
    center = (min_v + max_v) * 0.5
    size = max_v - min_v
    ortho_scale = max(size.x, size.y, size.z, 0.1) * 1.28
    radius = max(size.length * 0.5, 0.1)
    dist = max(radius * 3.2, 1.5)

    scene = bpy.context.scene
    prev_cam, prev_trans = scene.camera, scene.render.film_transparent
    ensure_studio_world(scene, (0.045, 0.06, 0.095, 1.0), 0.95)
    select_fast_render_engine(scene)
    rig_col, cam_obj, created = create_studio_rig(center, radius)

    try:
        scene.camera = cam_obj
        scene.render.film_transparent = False
        cam_obj.data.clip_start, cam_obj.data.clip_end = max(0.005, dist * 0.01), dist * 20.0

        def set_ortho(offset_vec):
            def _fn(c):
                c.data.type = "ORTHO"
                c.data.ortho_scale = ortho_scale
                aim_camera(c, center + offset_vec, center)
            return _fn

        def set_three_quarter(c):
            c.data.type = "PERSP"
            c.data.lens = 50.0
            p_dist = (radius * 1.25) / max(0.15, math.sin(c.data.angle * 0.5))
            az, el = math.radians(-40.0), math.radians(26.0)
            off = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * p_dist
            aim_camera(c, center + off, center)

        views = [
            set_ortho(Vector((0.0, -dist, 0.0))),
            set_three_quarter,
            set_ortho(Vector((dist, 0.0, 0.0))),
            set_ortho(Vector((0.0, 0.0, dist))),
        ]
        res = int(res_per_view)
        return render_panels_to_strip(views, cam_obj, res, res, out_png, True)
    finally:
        scene.camera, scene.render.film_transparent = prev_cam, prev_trans
        cleanup_studio_rig(rig_col, created)


def render_2d_spritesheet(
    target_objs=None,
    out_png: str = "spritesheet.png",
    frames: int = 8,
    angle_mode: str = "TURNTABLE",
    size: int = 256,
):
    """Render an RGBA transparent multi-angle 2D spritesheet strip (`(frames * size) x size`)."""
    _, meshes = _collect_hierarchy(target_objs)
    min_v, max_v = _compute_world_bounds(meshes)
    center = (min_v + max_v) * 0.5
    ext = max_v - min_v
    radius = max(ext.length * 0.5, 0.1)
    dist = max(radius * 3.4, 1.5)
    n_frames = max(1, int(frames))
    mode = str(angle_mode or "TURNTABLE").upper()
    el = math.radians(0.0 if mode in ("SIDE", "FLAT") else (75.0 if mode == "TOP_DOWN" else 30.0))

    scene = bpy.context.scene
    prev_cam, prev_trans = scene.camera, scene.render.film_transparent
    select_fast_render_engine(scene)
    rig_col, cam_obj, created = create_studio_rig(center, radius)

    try:
        scene.camera = cam_obj
        scene.render.film_transparent = True
        cam_obj.data.type = "ORTHO"
        cam_obj.data.ortho_scale = max(ext.x, ext.y, ext.z, 0.1) * 1.32
        cam_obj.data.clip_start, cam_obj.data.clip_end = max(0.005, dist * 0.01), dist * 20.0

        specs = []
        for i in range(n_frames):
            az = (2.0 * math.pi * i) / n_frames
            off = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * dist
            specs.append(lambda c, o=off: aim_camera(c, center + o, center))

        px = int(size)
        return render_panels_to_strip(specs, cam_obj, px, px, out_png, False)
    finally:
        scene.camera, scene.render.film_transparent = prev_cam, prev_trans
        cleanup_studio_rig(rig_col, created)


def _cli_main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    if not argv:
        return
    if argv[0] == "__probe__":
        scene = bpy.context.scene
        eevee, cycles = False, False
        for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
            try:
                scene.render.engine = eng
                eevee = True
                break
            except Exception:
                pass
        try:
            addon_utils.enable("cycles", default_set=False)
            scene.render.engine = "CYCLES"
            cycles = True
        except Exception:
            pass
        print("OG_BLENDER_JSON:" + json.dumps({
            "version": bpy.app.version_string,
            "eevee": eevee,
            "cycles": cycles,
            "gltfExporter": hasattr(bpy.ops.export_scene, "gltf"),
            "gltfImporter": hasattr(bpy.ops.import_scene, "gltf"),
        }))
    elif argv[0] == "__sheet__":
        reset_scene()
        bpy.ops.import_scene.gltf(filepath=os.path.abspath(argv[1]))
        meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
        if not meshes:
            raise RuntimeError(f"Imported GLB contains zero mesh objects: {argv[1]}")
        info = render_4view_sheet(meshes, argv[2], res_per_view=int(argv[3]) if len(argv) > 3 else 512)
        print("OG_BLENDER_JSON:" + json.dumps(info))


if __name__ == "__main__":
    _cli_main()
