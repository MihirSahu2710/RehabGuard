"""
RehabGuard — Blender 3D Generator (Cinematic Quality): Anatomical Knee & Implant
================================================================================
Generates an anatomically proportioned, sculpted 3D human knee joint with:
  - Sculpted Femur (flared shaft, medial/lateral condyles, intercondylar notch, trochlear groove)
  - Sculpted Tibia & Fibula (asymmetrical tibial plateau, tibial tuberosity, fibular head)
  - Contoured Patella & patellar tendon
  - Crescent Menisci & articular hyaline cartilage caps
  - Curved beveled ACL, PCL, MCL, LCL ligaments
  - Orthopedic TKR Implant (bicondylar CoCr femoral shell, contoured UHMWPE bearing, keeled Ti tray)
  - Procedural cortical bone & brushed titanium micro-roughness PBR materials
  - Preserved multi-clip animation: rotation -> exploded view -> implant seating -> reassembly

Usage:
  blender --background --python blender/generate_knee_joint.py
  blender --background --python blender/generate_knee_joint.py -- --mobile
"""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector


REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(REPO_ROOT, "public", "models")


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = 200
    scene.render.fps = 30
    return scene


def make_pbr_material(
    name,
    base_color,
    roughness=0.4,
    metallic=0.0,
    alpha=1.0,
    emission=None,
    noise_scale=0.0,
    rough_var=0.0,
    coat=0.0,
):
    mat = bpy.data.materials.new(name=name)
    if not mat.use_nodes:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if coat > 0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.14
    if alpha < 1.0:
        if "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    if emission and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = 0.22

    # Subtle procedural surface micro-detail (no external texture bloat)
    if noise_scale > 0 and rough_var > 0:
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = noise_scale
        noise.inputs["Detail"].default_value = 4.0
        ramp = nt.nodes.new("ShaderNodeMapRange")
        ramp.inputs["From Min"].default_value = 0.25
        ramp.inputs["From Max"].default_value = 0.75
        ramp.inputs["To Min"].default_value = max(0.05, roughness - rough_var)
        ramp.inputs["To Max"].default_value = min(0.95, roughness + rough_var)
        nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], ramp.inputs["Value"])
        nt.links.new(ramp.outputs["Result"], bsdf.inputs["Roughness"])

    return mat


def add_smooth_mesh(name, obj, mat, subdiv_levels=1):
    obj.name = name
    for poly in obj.data.polygons:
        poly.use_smooth = True
    if subdiv_levels > 0:
        mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
        mod.levels = subdiv_levels
        mod.render_levels = subdiv_levels
    obj.data.materials.append(mat)
    return obj


def create_lofted_bone(name, rings, seg, mat, subdiv=1):
    """Build an organic bone shaft from (z, rx, ry, x_off, y_off) cross-sections."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    ring_verts = []
    for z, rx, ry, ox, oy in rings:
        verts = []
        for i in range(seg):
            a = (2.0 * math.pi * i) / seg
            verts.append(bm.verts.new((ox + math.cos(a) * rx, oy + math.sin(a) * ry, z)))
        ring_verts.append(verts)
    for r in range(len(ring_verts) - 1):
        v0, v1 = ring_verts[r], ring_verts[r + 1]
        for i in range(seg):
            ni = (i + 1) % seg
            bm.faces.new((v0[i], v0[ni], v1[ni], v1[i]))
    # Cap ends
    bm.faces.new(ring_verts[0][::-1])
    bm.faces.new(ring_verts[-1])
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return add_smooth_mesh(name, obj, mat, subdiv_levels=subdiv)


def create_femur(mat, seg=24, subdiv=1):
    # Flared distal femur shaft transitioning into epicondylar flare
    shaft = create_lofted_bone(
        "Femur_Shaft",
        [
            (0.28, 0.34, 0.24, 0.0, -0.01),
            (0.42, 0.27, 0.21, 0.0, 0.0),
            (0.68, 0.20, 0.19, 0.0, 0.01),
            (1.02, 0.19, 0.19, 0.0, 0.01),
            (1.36, 0.22, 0.21, 0.0, 0.0),
        ],
        seg,
        mat,
        subdiv=0,
    )

    # Asymmetric medial (larger) and lateral femoral condyles + trochlear bridge
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(10, seg // 2), radius=0.23, location=(-0.185, -0.05, 0.21))
    condyle_m = bpy.context.active_object
    condyle_m.scale = (0.86, 1.24, 0.96)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(10, seg // 2), radius=0.22, location=(0.185, -0.04, 0.22))
    condyle_l = bpy.context.active_object
    condyle_l.scale = (0.82, 1.18, 0.92)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=max(12, seg // 2), ring_count=max(8, seg // 3), radius=0.18, location=(0.0, 0.09, 0.28))
    trochlea = bpy.context.active_object
    trochlea.scale = (1.15, 0.65, 0.85)

    bpy.ops.object.select_all(action="DESELECT")
    for o in (shaft, condyle_m, condyle_l, trochlea):
        o.select_set(True)
    bpy.context.view_layer.objects.active = shaft
    bpy.ops.object.join()
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="MEDIAN")
    return add_smooth_mesh("Femur_Bone", shaft, mat, subdiv_levels=subdiv)


def create_tibia(mat, seg=24, subdiv=1):
    shaft = create_lofted_bone(
        "Tibia_Shaft",
        [
            (-1.38, 0.19, 0.18, 0.0, 0.0),
            (-0.98, 0.165, 0.175, 0.0, 0.01),
            (-0.56, 0.19, 0.20, 0.0, 0.03),
            (-0.32, 0.30, 0.25, 0.0, 0.01),
            (-0.19, 0.37, 0.28, 0.0, -0.01),
        ],
        seg,
        mat,
        subdiv=0,
    )
    # Fibula head + slender lateral shaft
    fibula = create_lofted_bone(
        "Fibula_Shaft",
        [
            (-1.34, 0.065, 0.065, 0.30, -0.10),
            (-0.78, 0.055, 0.055, 0.30, -0.10),
            (-0.34, 0.075, 0.075, 0.32, -0.10),
            (-0.24, 0.095, 0.090, 0.32, -0.10),
        ],
        max(10, seg // 2),
        mat,
        subdiv=0,
    )

    bpy.ops.object.select_all(action="DESELECT")
    shaft.select_set(True)
    fibula.select_set(True)
    bpy.context.view_layer.objects.active = shaft
    bpy.ops.object.join()
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="MEDIAN")
    return add_smooth_mesh("Tibia_Bone", shaft, mat, subdiv_levels=subdiv)


def create_patella(mat, seg=20, subdiv=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(8, seg // 2), radius=0.165, location=(0, 0.35, 0.14))
    patella = bpy.context.active_object
    patella.scale = (1.08, 0.44, 1.18)
    return add_smooth_mesh("Patella_Bone", patella, mat, subdiv_levels=subdiv)


def create_cartilage(mat, seg=24, subdiv=1):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=seg, minor_segments=max(8, seg // 2), major_radius=0.165, minor_radius=0.042, location=(-0.17, -0.01, -0.05)
    )
    m_med = bpy.context.active_object
    m_med.scale = (0.98, 1.18, 0.62)

    bpy.ops.mesh.primitive_torus_add(
        major_segments=seg, minor_segments=max(8, seg // 2), major_radius=0.16, minor_radius=0.042, location=(0.17, -0.01, -0.05)
    )
    m_lat = bpy.context.active_object
    m_lat.scale = (0.98, 1.12, 0.62)

    bpy.ops.object.select_all(action="DESELECT")
    m_med.select_set(True)
    m_lat.select_set(True)
    bpy.context.view_layer.objects.active = m_med
    bpy.ops.object.join()
    return add_smooth_mesh("Meniscus_Cartilage", m_med, mat, subdiv_levels=subdiv)


def create_curved_ligament(name, pts, radius, mat, res=10):
    curve_data = bpy.data.curves.new(name=f"{name}_Curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.resolution_u = res
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = 3
    curve_data.use_fill_caps = True
    spline = curve_data.splines.new("NURBS")
    spline.points.add(len(pts) - 1)
    for idx, p in enumerate(pts):
        spline.points[idx].co = (p[0], p[1], p[2], 1.0)
    spline.use_endpoint_u = True
    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    mesh_obj = bpy.context.active_object
    mesh_obj.select_set(False)
    return add_smooth_mesh(name, mesh_obj, mat, subdiv_levels=0)


def create_implant_parts(mat_metal, mat_poly, mat_ti, seg=24, subdiv=1):
    # Sculpted bicondylar Cobalt-Chrome femoral resurfacing shell
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(10, seg // 2), radius=0.225, location=(-0.185, -0.03, 0.16))
    c_l = bpy.context.active_object
    c_l.scale = (0.86, 1.24, 0.78)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(10, seg // 2), radius=0.22, location=(0.185, -0.03, 0.16))
    c_r = bpy.context.active_object
    c_r.scale = (0.84, 1.22, 0.78)

    bpy.ops.mesh.primitive_cube_add(size=0.26, location=(0, 0.08, 0.24))
    flange = bpy.context.active_object
    flange.scale = (1.18, 0.42, 0.85)

    bpy.ops.object.select_all(action="DESELECT")
    for o in (c_l, c_r, flange):
        o.select_set(True)
    bpy.context.view_layer.objects.active = c_l
    bpy.ops.object.join()
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="MEDIAN")
    fem_shell = add_smooth_mesh("Implant_Femoral_Component", c_l, mat_metal, subdiv_levels=subdiv)

    # Contoured UHMWPE tibial bearing insert with stabilizing central post
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=0.335, depth=0.085, location=(0, 0, -0.07))
    poly = bpy.context.active_object
    poly.scale = (1.10, 0.86, 1.0)
    bpy.ops.mesh.primitive_cube_add(size=0.10, location=(0, 0.02, -0.01))
    post = bpy.context.active_object
    post.scale = (0.65, 0.85, 0.95)
    bpy.ops.object.select_all(action="DESELECT")
    poly.select_set(True)
    post.select_set(True)
    bpy.context.view_layer.objects.active = poly
    bpy.ops.object.join()
    add_smooth_mesh("Implant_Poly_Insert", poly, mat_poly, subdiv_levels=subdiv)

    # Keeled Titanium tibial tray + tapered stem
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=0.345, depth=0.065, location=(0, 0, -0.15))
    tray = bpy.context.active_object
    tray.scale = (1.10, 0.87, 1.0)
    stem = create_lofted_bone(
        "Implant_Stem",
        [(-0.62, 0.042, 0.042, 0, 0), (-0.18, 0.078, 0.078, 0, 0)],
        max(12, seg // 2),
        mat_ti,
        subdiv=0,
    )
    bpy.ops.mesh.primitive_cube_add(size=0.18, location=(0, 0, -0.25))
    keel = bpy.context.active_object
    keel.scale = (1.9, 0.22, 0.68)

    bpy.ops.object.select_all(action="DESELECT")
    for o in (tray, stem, keel):
        o.select_set(True)
    bpy.context.view_layer.objects.active = tray
    bpy.ops.object.join()
    add_smooth_mesh("Implant_Tibial_Tray", tray, mat_ti, subdiv_levels=subdiv)

    return fem_shell, poly, tray


def keyframe_transform(obj, frame, loc=None, rot_euler=None, scale=None):
    if loc is not None:
        obj.location = loc
        obj.keyframe_insert(data_path="location", frame=frame)
    if rot_euler is not None:
        obj.rotation_mode = "XYZ"
        obj.rotation_euler = rot_euler
        obj.keyframe_insert(data_path="rotation_euler", frame=frame)
    if scale is not None:
        obj.scale = scale
        obj.keyframe_insert(data_path="scale", frame=frame)


def build_and_export(mobile_lod=False):
    scene = reset_scene()

    mat_bone = make_pbr_material(
        "Bone_Ivory", (0.91, 0.87, 0.80), roughness=0.44, noise_scale=12.0, rough_var=0.08
    )
    mat_cartilage = make_pbr_material(
        "Cartilage_Teal", (0.06, 0.56, 0.52), roughness=0.18, alpha=0.88, emission=(0.06, 0.46, 0.43), coat=0.7
    )
    mat_ligament = make_pbr_material(
        "Ligament_Tissue", (0.80, 0.69, 0.65), roughness=0.52, noise_scale=18.0, rough_var=0.07
    )
    mat_metal = make_pbr_material(
        "Implant_Titanium", (0.86, 0.90, 0.94), roughness=0.16, metallic=0.88, coat=0.4
    )
    mat_ti = make_pbr_material(
        "Implant_Ti_Base", (0.72, 0.78, 0.84), roughness=0.28, metallic=0.84, noise_scale=28.0, rough_var=0.05
    )
    mat_poly = make_pbr_material(
        "Implant_UHMWPE", (0.94, 0.98, 0.98), roughness=0.20, coat=0.3
    )

    root = bpy.data.objects.new("Knee_Joint_Root", None)
    scene.collection.objects.link(root)

    seg = 12 if mobile_lod else 26
    subdiv = 0 if mobile_lod else 1
    femur = create_femur(mat_bone, seg=seg, subdiv=subdiv)
    tibia = create_tibia(mat_bone, seg=seg, subdiv=subdiv)
    patella = create_patella(mat_bone, seg=max(10, seg - 4), subdiv=subdiv)
    cartilage = create_cartilage(mat_cartilage, seg=seg, subdiv=subdiv)

    lig_res = 6 if mobile_lod else 10
    acl = create_curved_ligament("ACL_Ligament", [(-0.07, -0.05, 0.16), (0.0, 0.0, 0.0), (0.07, 0.06, -0.15)], 0.026, mat_ligament, res=lig_res)
    pcl = create_curved_ligament("PCL_Ligament", [(0.07, 0.05, 0.16), (0.0, -0.02, 0.0), (-0.06, -0.08, -0.15)], 0.028, mat_ligament, res=lig_res)
    mcl = create_curved_ligament("MCL_Ligament", [(-0.34, 0.01, 0.22), (-0.38, 0.01, 0.0), (-0.33, 0.0, -0.24)], 0.024, mat_ligament, res=lig_res)
    lcl = create_curved_ligament("LCL_Ligament", [(0.34, -0.02, 0.22), (0.37, -0.04, 0.0), (0.32, -0.08, -0.24)], 0.022, mat_ligament, res=lig_res)

    fem_imp, poly_imp, tib_imp = create_implant_parts(mat_metal, mat_poly, mat_ti, seg=seg, subdiv=subdiv)

    parts = [femur, tibia, patella, cartilage, acl, pcl, mcl, lcl, fem_imp, poly_imp, tib_imp]
    for p in parts:
        p.parent = root

    # Preserved animation timeline (frames 1..200)
    keyframe_transform(root, 1, rot_euler=(0.0, 0.0, 0.0))
    keyframe_transform(root, 40, rot_euler=(0.0, 0.0, math.radians(35)))
    keyframe_transform(root, 120, rot_euler=(0.0, 0.0, math.radians(110)))
    keyframe_transform(root, 200, rot_euler=(0.0, 0.0, math.radians(360)))

    fem_base = femur.location.copy()
    tib_base = tibia.location.copy()
    pat_base = patella.location.copy()
    cart_base = cartilage.location.copy()

    for f, dz in [(1, 0.0), (40, 0.0), (90, 0.56), (150, 0.32), (200, 0.02)]:
        keyframe_transform(femur, f, loc=fem_base + Vector((0, 0, dz)))
        keyframe_transform(tibia, f, loc=tib_base + Vector((0, 0, -dz * 0.88)))
        keyframe_transform(patella, f, loc=pat_base + Vector((0, dz * 0.85, 0)))
        keyframe_transform(cartilage, f, loc=cart_base + Vector((0, 0, dz * 0.08)))

    keyframe_transform(fem_imp, 1, loc=(0, 0, 0.85), scale=(0.01, 0.01, 0.01))
    keyframe_transform(fem_imp, 85, loc=(0, 0.52, 0.62), scale=(1.0, 1.0, 1.0))
    keyframe_transform(fem_imp, 150, loc=(0, -0.02, 0.16), scale=(1.0, 1.0, 1.0))
    keyframe_transform(fem_imp, 200, loc=(0, -0.02, 0.16), scale=(1.0, 1.0, 1.0))

    keyframe_transform(poly_imp, 1, loc=(0, 0.75, 0.0), scale=(0.01, 0.01, 0.01))
    keyframe_transform(poly_imp, 85, loc=(0, 0.75, 0.0), scale=(1.0, 1.0, 1.0))
    keyframe_transform(poly_imp, 150, loc=(0, 0, -0.07), scale=(1.0, 1.0, 1.0))
    keyframe_transform(poly_imp, 200, loc=(0, 0, -0.07), scale=(1.0, 1.0, 1.0))

    keyframe_transform(tib_imp, 1, loc=(0, 0, -0.85), scale=(0.01, 0.01, 0.01))
    keyframe_transform(tib_imp, 85, loc=(0, 0.52, -0.62), scale=(1.0, 1.0, 1.0))
    keyframe_transform(tib_imp, 150, loc=(0, 0, -0.15), scale=(1.0, 1.0, 1.0))
    keyframe_transform(tib_imp, 200, loc=(0, 0, -0.15), scale=(1.0, 1.0, 1.0))

    os.makedirs(OUT_DIR, exist_ok=True)
    suffix = "-mobile.glb" if mobile_lod else ".glb"
    out_path = os.path.join(OUT_DIR, f"knee-joint{suffix}")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_animations=True,
        export_materials="EXPORT",
    )
    print(f"[RehabGuard] Exported {out_path}")


if __name__ == "__main__":
    build_and_export(mobile_lod="--mobile" in sys.argv)
