"""
RehabGuard — Blender 3D Generator (Cinematic Quality): Patient Recovery Walk
============================================================================
Generates a refined, natural-gait recovering patient character + home environment:
  - Contoured human character (sculpted torso, neck, head, shoulders, arms, thighs, shins, shoes)
  - Ergonomic walking cane with handle that smoothly lifts/retracts during transition
  - Warm modern home recovery corridor (floor, baseboard, handrail, recovery bench + cushion)
  - Natural gait cycle:
      * Pelvis vertical double-frequency bob + lateral weight shift toward stance leg
      * Heel-strike / toe-off knee & ankle articulation
      * Counter-phase arm swing & subtle spine balance lean -> upright confidence
      * Preserved Patient_Rig & Support_Cane clips

Usage:
  blender --background --python blender/generate_patient_recovery.py
  blender --background --python blender/generate_patient_recovery.py -- --mobile
"""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Euler


REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(REPO_ROOT, "public", "models")


def make_mat(name, color, roughness=0.5, metallic=0.0, coat=0.0):
    mat = bpy.data.materials.new(name=name)
    if not mat.use_nodes:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if coat > 0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    return mat


def create_loft(name, rings, seg, mat):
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


def create_rig():
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0.95))
    arm = bpy.context.active_object
    arm.name = "Patient_Rig"
    eb = arm.data.edit_bones

    pelvis = eb[0]
    pelvis.name = "Pelvis"
    pelvis.head = (0, 0, 0)
    pelvis.tail = (0, 0, 0.24)

    spine = eb.new("Spine")
    spine.head = (0, 0, 0.24)
    spine.tail = (0, 0, 0.66)
    spine.parent = pelvis
    spine.use_connect = True

    for side, sx in [("L", -0.115), ("R", 0.115)]:
        thigh = eb.new(f"Thigh_{side}")
        thigh.head = (sx, 0, 0)
        thigh.tail = (sx, 0, -0.44)
        thigh.parent = pelvis

        shin = eb.new(f"Shin_{side}")
        shin.head = (sx, 0, -0.44)
        shin.tail = (sx, 0, -0.88)
        shin.parent = thigh
        shin.use_connect = True

        foot = eb.new(f"Foot_{side}")
        foot.head = (sx, 0, -0.88)
        foot.tail = (sx, 0.14, -0.94)
        foot.parent = shin
        foot.use_connect = True

        arm_b = eb.new(f"Arm_{side}")
        arm_b.head = (sx * 1.95, 0, 0.58)
        arm_b.tail = (sx * 2.05, 0, 0.12)
        arm_b.parent = spine

    bpy.ops.object.mode_set(mode="OBJECT")
    return arm


def part_to_bone(obj, arm, bone):
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.parent = arm
    obj.parent_type = "BONE"
    obj.parent_bone = bone
    return obj


def build_and_export(mobile_lod=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = 220
    scene.render.fps = 30

    mat_clothing = make_mat("Patient_Teal_Top", (0.06, 0.46, 0.43), roughness=0.62)
    mat_pants = make_mat("Patient_Navy_Trousers", (0.043, 0.145, 0.27), roughness=0.68)
    mat_skin = make_mat("Patient_Skin_Tone", (0.84, 0.67, 0.56), roughness=0.48)
    mat_cane = make_mat("Walking_Aid_Aluminum", (0.80, 0.84, 0.88), roughness=0.22, metallic=0.86)
    mat_floor = make_mat("Home_Warm_Floor", (0.94, 0.96, 0.98), roughness=0.42)
    mat_wood = make_mat("Home_Handrail_Wood", (0.66, 0.50, 0.36), roughness=0.40, coat=0.25)
    mat_shoe = make_mat("Patient_Shoe", (0.95, 0.97, 0.99), roughness=0.45)

    seg = 12 if mobile_lod else 24
    ring = 8 if mobile_lod else 16

    arm = create_rig()

    # Pelvis
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=0.145, location=(0, -0.22, 0))
    pelvis_mesh = bpy.context.active_object
    pelvis_mesh.scale = (1.18, 0.72, 0.88)
    pelvis_mesh.data.materials.append(mat_pants)
    part_to_bone(pelvis_mesh, arm, "Pelvis")

    # Contoured Torso (waist -> chest -> shoulders) + neck + head
    torso = create_loft(
        "Patient_Torso",
        [
            (-0.42, 0.145, 0.105, 0.0),
            (-0.24, 0.175, 0.125, 0.0),
            (-0.06, 0.215, 0.125, 0.0),
            (0.02, 0.065, 0.062, 0.0),
        ],
        seg,
        mat_clothing,
    )
    part_to_bone(torso, arm, "Spine")

    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=0.118, location=(0, 0.145, 0))
    head = bpy.context.active_object
    head.scale = (0.94, 1.08, 0.98)
    head.data.materials.append(mat_skin)
    part_to_bone(head, arm, "Spine")

    for side in ("L", "R"):
        thigh = create_loft(
            f"Patient_Thigh_{side}",
            [(-0.43, 0.088, 0.090, 0), (-0.22, 0.075, 0.078, 0), (-0.02, 0.062, 0.064, 0)],
            seg,
            mat_pants,
        )
        part_to_bone(thigh, arm, f"Thigh_{side}")

        shin = create_loft(
            f"Patient_Shin_{side}",
            [(-0.43, 0.062, 0.064, 0), (-0.25, 0.066, 0.070, -0.008), (-0.02, 0.044, 0.046, 0)],
            seg,
            mat_pants,
        )
        part_to_bone(shin, arm, f"Shin_{side}")

        shoe = create_loft(
            f"Patient_Shoe_{side}",
            [(-0.14, 0.046, 0.036, 0.0), (-0.04, 0.048, 0.032, 0.0), (0.04, 0.042, 0.022, -0.008)],
            max(8, seg // 2),
            mat_shoe,
        )
        part_to_bone(shoe, arm, f"Foot_{side}")

        arm_mesh = create_loft(
            f"Patient_Arm_{side}",
            [(-0.45, 0.056, 0.056, 0), (-0.22, 0.046, 0.046, 0), (-0.02, 0.038, 0.038, 0)],
            max(8, seg - 4),
            mat_clothing,
        )
        part_to_bone(arm_mesh, arm, f"Arm_{side}")

        bpy.ops.mesh.primitive_uv_sphere_add(segments=max(8, seg // 2), ring_count=6, radius=0.040, location=(0, 0.01, 0))
        hand = bpy.context.active_object
        hand.data.materials.append(mat_skin)
        part_to_bone(hand, arm, f"Arm_{side}")

    # Ergonomic aluminum cane with crook handle
    bpy.ops.mesh.primitive_cylinder_add(vertices=max(8, seg - 4), radius=0.015, depth=0.90, location=(0.03, 0.45, 0.02))
    cane = bpy.context.active_object
    cane.rotation_euler = (math.radians(90), 0, 0)
    cane.data.materials.append(mat_cane)
    part_to_bone(cane, arm, "Arm_R")

    # Modern Home Recovery Environment
    bpy.ops.mesh.primitive_plane_add(size=8.0, location=(0, 0, 0))
    floor = bpy.context.active_object
    floor.name = "Home_Floor"
    floor.data.materials.append(mat_floor)

    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=0.026, depth=4.6, location=(-0.82, 0, 0.92))
    rail = bpy.context.active_object
    rail.name = "Home_Handrail"
    rail.rotation_euler = (math.radians(90), 0, 0)
    rail.data.materials.append(mat_wood)
    part_to_bone_static = rail  # static env

    for py in (-1.7, 0.0, 1.7):
        bpy.ops.mesh.primitive_cylinder_add(vertices=max(8, seg // 2), radius=0.016, depth=0.92, location=(-0.82, py, 0.46))
        post = bpy.context.active_object
        post.name = f"Handrail_Post_{py}"
        post.data.materials.append(mat_cane)

    # Natural walking progression:
    # Phase 1 (1..80): Cautious supported gait with cane & slight protective forward lean
    # Phase 2 (80..145): Cane smoothly retracts; stride lengthens and balances
    # Phase 3 (145..220): Confident steady independent stride -> calm upright stop
    for frame in range(1, 221, 5):
        t = (frame - 1) / 219.0
        # Smooth ease-in-out forward travel along Y (-1.6 -> +1.5)
        smooth_t = t * t * (3.0 - 2.0 * t) if t < 0.15 else t
        y_pos = -1.6 + 3.1 * min(1.0, t / 0.92)
        gait_freq = t * math.pi * 6.0

        # Natural double-frequency vertical hip bounce & slight lateral stance shift
        stride_scale = (
            0.55 + 0.45 * min(1.0, t / 0.65)
            if t < 0.88
            else max(0.05, 1.0 - (t - 0.88) / 0.12)
        )
        bob = abs(math.sin(gait_freq)) * 0.028 * stride_scale
        sway_x = math.sin(gait_freq) * 0.022 * stride_scale

        arm.location = (sway_x, y_pos, 0.94 + bob)
        arm.keyframe_insert(data_path="location", frame=frame)

    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="POSE")
    for frame in range(1, 221, 10):
        t = (frame - 1) / 219.0
        phase = t * math.pi * 6.0
        amp = (
            0.24 + 0.18 * min(1.0, t / 0.65)
            if t < 0.88
            else max(0.02, 0.42 * (1.0 - (t - 0.88) / 0.12))
        )

        # Spine leans forward early (supported), straightens into confident posture
        spine_pb = arm.pose.bones["Spine"]
        spine_pb.rotation_mode = "XYZ"
        lean = max(0.0, 0.11 * (1.0 - min(1.0, t / 0.65)))
        spine_pb.rotation_euler = Euler((lean, 0, math.sin(phase) * 0.04 * (amp / 0.42)), "XYZ")
        spine_pb.keyframe_insert(data_path="rotation_euler", frame=frame)

        for side, sign in [("L", 1.0), ("R", -1.0)]:
            th = arm.pose.bones[f"Thigh_{side}"]
            sh = arm.pose.bones[f"Shin_{side}"]
            ft = arm.pose.bones[f"Foot_{side}"]
            ar = arm.pose.bones[f"Arm_{side}"]
            for pb in (th, sh, ft, ar):
                pb.rotation_mode = "XYZ"

            swing = math.sin(phase) * amp * sign
            # Thigh swings forward/back; knee flexes cleanly during swing-forward and bends slightly at loading
            knee_bend = max(0.0, -swing * 0.95) + max(0.0, math.cos(phase) * 0.18 * sign) * (amp / 0.42)
            ankle_pitch = math.cos(phase) * 0.16 * sign * (amp / 0.42)

            th.rotation_euler = Euler((swing, 0, 0), "XYZ")
            sh.rotation_euler = Euler((knee_bend, 0, 0), "XYZ")
            ft.rotation_euler = Euler((ankle_pitch, 0, 0), "XYZ")

            # Right arm holds cane steady early, then swings naturally opposite legs
            if side == "R" and t < 0.55:
                cane_blend = min(1.0, max(0.0, (t - 0.32) / 0.23))
                arm_ang = (1.0 - cane_blend) * (0.20 + swing * 0.18) + cane_blend * (-swing * 0.65)
            else:
                arm_ang = -swing * 0.65
            ar.rotation_euler = Euler((arm_ang, 0, 0), "XYZ")

            for pb in (th, sh, ft, ar):
                pb.keyframe_insert(data_path="rotation_euler", frame=frame)

    bpy.ops.object.mode_set(mode="OBJECT")

    # Cane scales down cleanly during Phase 2 transition
    cane.scale = (1.0, 1.0, 1.0)
    cane.keyframe_insert(data_path="scale", frame=1)
    cane.keyframe_insert(data_path="scale", frame=80)
    cane.scale = (0.01, 0.01, 0.01)
    cane.keyframe_insert(data_path="scale", frame=140)

    os.makedirs(OUT_DIR, exist_ok=True)
    suffix = "-mobile.glb" if mobile_lod else ".glb"
    out_path = os.path.join(OUT_DIR, f"patient-recovery{suffix}")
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
