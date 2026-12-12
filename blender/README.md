# RehabGuard Blender 3D Asset Pipeline

This directory contains headless Blender Python (`bpy`) scripts that generate and export optimized, Draco-compressed `.glb` assets into `public/models/` for RehabGuard's 3D scroll experience.

## Models

| Script | Output Assets | Animation Clips & Features |
| :--- | :--- | :--- |
| `generate_knee_joint.py` | `knee-joint.glb`, `knee-joint-mobile.glb` | Femur, tibia, fibula head, patella, menisci/cartilage, ACL/PCL/MCL/LCL ligaments, TKR implant (CoCr femoral shell, UHMWPE insert, titanium tibial tray) + exploded/reassembly animation. |
| `generate_physiotherapy_leg.py` | `physiotherapy-leg.glb`, `physiotherapy-leg-mobile.glb` | Rigged upper/lower leg, knee articulation capsule, foot, ROM indicator arc + `0° -> 120°` flexion/extension animation. |
| `generate_patient_recovery.py` | `patient-recovery.glb`, `patient-recovery-mobile.glb` | Rigged recovering patient figure, walking cane aid, modern home floor & handrail + supported-to-independent gait progression. |

## Generating the GLB Files (Requires Blender 3.6+ / 4.x)

```bash
chmod +x blender/export_all.sh
./blender/export_all.sh
```

Or individually:

```bash
blender --background --python blender/generate_knee_joint.py
blender --background --python blender/generate_knee_joint.py -- --mobile
blender --background --python blender/generate_physiotherapy_leg.py
blender --background --python blender/generate_physiotherapy_leg.py -- --mobile
blender --background --python blender/generate_patient_recovery.py
blender --background --python blender/generate_patient_recovery.py -- --mobile
```

> **Note:** Until `blender` is executed on a machine with Blender installed to populate `public/models/*.glb`, the RehabGuard frontend automatically renders matching procedural Three.js / React Three Fiber medical models and seamlessly upgrades to the Blender `.glb` clips when those files are present.
