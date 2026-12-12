"""
RehabGuard — Blender 3D Generator (Cinematic Quality): Physiotherapy Lower Limb
===============================================================================
Generates a sculpted, anatomically proportioned lower limb with:
  - Contoured thigh (quadriceps/hamstring taper), knee capsule + patella
  - Contoured shin (gastrocnemius calf taper), ankle malleoli, anatomical foot
  - Visual ROM degree arc ring
  - Preserved Armature (`Physio_Leg_Rig`) & `0° -> 120°` flexion animation

Usage:
  blender --background --python blender/generate_physiotherapy_leg.py
  blender --background --python blender/generate_physiotherapy_leg.py -- --mobile
"""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Euler


REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(REPO_ROOT, "public", "models")


def make_mat(name, color, roughness=0.45, metallic=0.0, alpha=1.0, emission=None, coat=0.0):
    mat = bpy.data.materials.new(name=name)
    if not mat.use_nodes:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if coat > 0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if alpha < 1.0 and "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    if emission and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = 0.42
    return mat


def create_loft(name, rings, seg, mat):
    """Create a smooth organic loft along bone-space Y axis (from head -Y to tail 0)."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    ring_verts = []
    for y, rx, rz, oz in rings:
        verts = []
        for i in range(seg):
            a = (2.0 * math.pi * i) / seg
            verts.append(bm.verts.new((math.cos(a) * rx, y, oz + math.sin(a) * rz)))
        ring_verts.append(verts)
    for r in range(len(ring_verts) - 1):
        v0, v1 = ring_verts[r], ring_verts[r + 1]
        for i in range(seg):
            ni = (i + 1) % seg
            bm.faces.new((v0[i], v1[i], v1[ni], v0[ni]))
    bm.faces.new(ring_verts[0][::-1])
    bm.faces.new(ring_verts[-1])
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.materials.append(mat)
    return obj


def build_armature():
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0.95))
    arm_obj = bpy.context.active_object
    arm_obj.name = "Physio_Leg_Rig"
    eb = arm_obj.data.edit_bones

    hip_bone = eb[0]
    hip_bone.name = "Thigh"
    hip_bone.head = (0, 0, 0)
    hip_bone.tail = (0, 0, -0.9)

    shin_bone = eb.new("Shin")
    shin_bone.head = (0, 0, -0.9)
    shin_bone.tail = (0, 0, -1.75)
    shin_bone.parent = hip_bone
    shin_bone.use_connect = True

    foot_bone = eb.new("Foot")
    foot_bone.head = (0, 0, -1.75)
    foot_bone.tail = (0, 0.35, -1.80)
    foot_bone.parent = shin_bone
    foot_bone.use_connect = True

    bpy.ops.object.mode_set(mode="OBJECT")
    return arm_obj


def attach_limb_part(obj, arm_obj, bone_name):
    obj.parent = arm_obj
    obj.parent_type = "BONE"
    obj.parent_bone = bone_name
    return obj


def build_and_export(mobile_lod=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = 160
    scene.render.fps = 30

    seg = 12 if mobile_lod else 28
    ring = 8 if mobile_lod else 18

    mat_limb = make_mat("Anatomical_Slate", (0.83, 0.88, 0.94), roughness=0.30, alpha=0.86, coat=0.45)
    mat_joint = make_mat("Knee_Teal_Accent", (0.06, 0.46, 0.43), roughness=0.20, emission=(0.11, 0.65, 0.61), coat=0.6)
    mat_bone = make_mat("Inner_Bone", (0.93, 0.90, 0.84), roughness=0.42)

    arm = build_armature()

    # Contoured Thigh (bone-space Y: -0.90 hip -> 0.0 knee)
    thigh = create_loft(
        "Upper_Leg",
        [
            (-0.88, 0.21, 0.22, 0.0),
            (-0.62, 0.195, 0.21, 0.01),
            (-0.34, 0.17, 0.18, 0.01),
            (-0.08, 0.145, 0.15, 0.0),
        ],
        seg,
        mat_limb,
    )
    attach_limb_part(thigh, arm, "Thigh")

    # Sculpted Knee Capsule + Patella cap + ROM Ring
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=0.142, location=(0, 0, 0))
    knee_cap = bpy.context.active_object
    for p in knee_cap.data.polygons:
        p.use_smooth = True
    knee_cap.data.materials.append(mat_joint)
    attach_limb_part(knee_cap, arm, "Thigh")

    bpy.ops.mesh.primitive_uv_sphere_add(segments=max(10, seg // 2), ring_count=max(8, ring // 2), radius=0.068, location=(0, 0.02, 0.135))
    patella = bpy.context.active_object
    patella.scale = (0.92, 1.08, 0.48)
    for p in patella.data.polygons:
        p.use_smooth = True
    patella.data.materials.append(mat_bone)
    attach_limb_part(patella, arm, "Thigh")

    bpy.ops.mesh.primitive_torus_add(
        major_segments=seg, minor_segments=max(6, ring // 2), major_radius=0.32, minor_radius=0.013, location=(0, 0, 0)
    )
    rom_ring = bpy.context.active_object
    rom_ring.rotation_euler = (0, math.radians(90), 0)
    for p in rom_ring.data.polygons:
        p.use_smooth = True
    rom_ring.data.materials.append(mat_joint)
    attach_limb_part(rom_ring, arm, "Thigh")

    # Contoured Shin with gastrocnemius calf curve (bone-space Y: -0.85 knee -> 0.0 ankle)
    shin = create_loft(
        "Lower_Leg",
        [
            (-0.82, 0.135, 0.14, 0.0),
            (-0.58, 0.145, 0.165, -0.025),
            (-0.32, 0.115, 0.125, -0.015),
            (-0.06, 0.088, 0.092, 0.0),
        ],
        seg,
        mat_limb,
    )
    attach_limb_part(shin, arm, "Shin")

    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=0.092, location=(0, 0, 0))
    ankle = bpy.context.active_object
    for p in ankle.data.polygons:
        p.use_smooth = True
    ankle.data.materials.append(mat_joint)
    attach_limb_part(ankle, arm, "Shin")

    # Contoured anatomical foot
    foot = create_loft(
        "Foot_Segment",
        [
            (-0.36, 0.075, 0.055, 0.0),
            (-0.22, 0.082, 0.058, 0.01),
            (-0.06, 0.088, 0.044, -0.01),
            (0.05, 0.072, 0.030, -0.02),
        ],
        max(10, seg // 2),
        mat_bone,
    )
    attach_limb_part(foot, arm, "Foot")

    # Preserved Knee flexion animation (0° -> 60° -> 90° -> 120° -> 10°)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="POSE")
    pb_shin = arm.pose.bones["Shin"]
    pb_shin.rotation_mode = "XYZ"

    stages = [
        (1, 0.0),
        (40, 60.0),
        (80, 90.0),
        (120, 120.0),
        (160, 10.0),
    ]
    for frame, deg in stages:
        pb_shin.rotation_euler = Euler((-math.radians(deg), 0, 0), "XYZ")
        pb_shin.keyframe_insert(data_path="rotation_euler", frame=frame)

    bpy.ops.object.mode_set(mode="OBJECT")

    os.makedirs(OUT_DIR, exist_ok=True)
    suffix = "-mobile.glb" if mobile_lod else ".glb"
    out_path = os.path.join(OUT_DIR, f"physiotherapy-leg{suffix}")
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
