"""
Studio 3-point lighting rig, orthographic/perspective camera framing, numpy panel stitcher,
4-view contact-sheet renderer, and 2D turntable spritesheet renderer for `og_blender_kit.py`.
"""

from __future__ import annotations

import addon_utils
import bpy
import math
import numpy as np
import os
import shutil
import tempfile
from mathutils import Vector


def ensure_studio_world(scene, bg_rgba=(0.045, 0.06, 0.095, 1.0), strength: float = 1.0):
    world = scene.world
    if world is None:
        world = bpy.data.worlds.new("OGStudioWorld")
        scene.world = world
    if world.node_tree is None:
        world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg is None:
        bg = world.node_tree.nodes.new("ShaderNodeBackground")
        out = world.node_tree.nodes.get("World Output") or world.node_tree.nodes.new("ShaderNodeOutputWorld")
        world.node_tree.links.new(bg.outputs[0], out.inputs[0])
    bg.inputs[0].default_value = tuple(bg_rgba)
    bg.inputs[1].default_value = float(strength)
    return world


def select_fast_render_engine(scene):
    for candidate in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT", "CYCLES"):
        try:
            if candidate == "CYCLES":
                addon_utils.enable("cycles", default_set=False)
            scene.render.engine = candidate
            if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
                scene.eevee.taa_render_samples = 16
            if candidate == "CYCLES" and hasattr(scene, "cycles"):
                scene.cycles.samples = 16
            return candidate
        except Exception:
            continue
    return scene.render.engine


def create_studio_rig(center: Vector, radius: float):
    scene = bpy.context.scene
    rig_col = bpy.data.collections.new("_OG_StudioRig")
    scene.collection.children.link(rig_col)
    created_objs = []

    def add_sun(name: str, direction_vec: Vector, energy: float, color):
        ldata = bpy.data.lights.new(name=name, type="SUN")
        ldata.energy = energy
        ldata.color = color
        if hasattr(ldata, "angle"):
            ldata.angle = math.radians(12.0)
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        lobj.location = center - direction_vec.normalized() * (radius * 3.0)
        lobj.rotation_mode = "QUATERNION"
        lobj.rotation_quaternion = direction_vec.normalized().to_track_quat("-Z", "Y")
        rig_col.objects.link(lobj)
        created_objs.append(lobj)

    add_sun("_OG_KeySun", Vector((0.55, 0.72, -0.68)), 3.6, (1.0, 0.97, 0.92))
    add_sun("_OG_FillSun", Vector((-0.75, 0.45, -0.35)), 1.5, (0.76, 0.88, 1.0))
    add_sun("_OG_RimSun", Vector((-0.25, -0.85, -0.45)), 2.4, (0.90, 0.95, 1.0))

    cam_data = bpy.data.cameras.new(name="_OG_StudioCam")
    cam_obj = bpy.data.objects.new(name="_OG_StudioCam", object_data=cam_data)
    rig_col.objects.link(cam_obj)
    created_objs.append(cam_obj)
    return rig_col, cam_obj, created_objs


def cleanup_studio_rig(rig_col, created_objs):
    for o in created_objs:
        data = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if isinstance(data, bpy.types.Light):
            bpy.data.lights.remove(data)
        elif isinstance(data, bpy.types.Camera):
            bpy.data.cameras.remove(data)
    bpy.data.collections.remove(rig_col)


def aim_camera(cam_obj, pos: Vector, target: Vector, up_hint=Vector((0.0, 0.0, 1.0))):
    cam_obj.location = pos
    direction = (target - pos).normalized()
    cam_obj.rotation_mode = "QUATERNION"
    if abs(direction.dot(up_hint)) > 0.995:
        cam_obj.rotation_quaternion = direction.to_track_quat("-Z", "Y")
    else:
        cam_obj.rotation_quaternion = direction.to_track_quat("-Z", "Z")
    bpy.context.view_layer.update()


def render_panels_to_strip(panel_specs, cam_obj, res_w: int, res_h: int, out_png: str, draw_dividers: bool):
    scene = bpy.context.scene
    tmp_dir = tempfile.mkdtemp(prefix="og_views_")
    panels = []
    try:
        scene.render.resolution_x = int(res_w)
        scene.render.resolution_y = int(res_h)
        scene.render.resolution_percentage = 100
        scene.render.image_settings.file_format = "PNG"
        scene.render.image_settings.color_mode = "RGBA"

        for idx, spec in enumerate(panel_specs):
            spec(cam_obj)
            frame_path = os.path.join(tmp_dir, f"panel_{idx:02d}.png")
            scene.render.filepath = frame_path
            try:
                bpy.ops.render.render(write_still=True)
            except Exception:
                if scene.render.engine != "CYCLES":
                    addon_utils.enable("cycles", default_set=False)
                    scene.render.engine = "CYCLES"
                    if hasattr(scene, "cycles"):
                        scene.cycles.device = "CPU"
                        scene.cycles.samples = 16
                    bpy.ops.render.render(write_still=True)
                else:
                    raise
            img = bpy.data.images.load(frame_path)
            buf = np.empty(res_w * res_h * 4, dtype=np.float32)
            img.pixels.foreach_get(buf)
            bpy.data.images.remove(img)
            try:
                os.remove(frame_path)
            except OSError:
                pass
            grid = buf.reshape((res_h, res_w, 4))
            if draw_dividers and idx > 0:
                grid[:, 0:2, 0] = 0.22
                grid[:, 0:2, 1] = 0.74
                grid[:, 0:2, 2] = 0.97
                grid[:, 0:2, 3] = 1.0
            panels.append(grid)

        strip = np.concatenate(panels, axis=1)
        total_w = res_w * len(panels)
        abs_out = os.path.abspath(out_png)
        os.makedirs(os.path.dirname(abs_out), exist_ok=True)
        out_img = bpy.data.images.new("_OG_SheetOut", width=total_w, height=res_h, alpha=True)
        try:
            out_img.pixels.foreach_set(strip.ravel())
            out_img.filepath_raw = abs_out
            out_img.file_format = "PNG"
            out_img.save()
        finally:
            bpy.data.images.remove(out_img)
        return {"out": abs_out, "width": total_w, "height": res_h, "panels": len(panels)}
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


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
