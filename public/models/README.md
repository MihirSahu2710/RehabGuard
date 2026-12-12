# RehabGuard 3D Models Directory

Place Blender-exported GLB files here by running `./blender/export_all.sh` on a workstation with Blender installed:

- `knee-joint.glb` / `knee-joint-mobile.glb`
- `physiotherapy-leg.glb` / `physiotherapy-leg-mobile.glb`
- `patient-recovery.glb` / `patient-recovery-mobile.glb`

The web app probes for these GLB assets at runtime (using Draco-enabled `GLTFLoader`) and falls back seamlessly to procedural Three.js / React Three Fiber anatomical meshes if `.glb` files have not been exported yet.
