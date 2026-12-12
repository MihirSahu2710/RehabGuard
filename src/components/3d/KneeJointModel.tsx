import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import {
  ClinicalLighting,
  getModelManifest,
  SoftContactShadow,
  SubtleParticles,
} from './SceneShell';
import { applyScanlineShader, ScanlineUniforms } from './ContinuumShaders';

export type KneeSceneMode = 'hero' | 'problem' | 'surgery';
export type AnatomyLayer = 'all' | 'bone' | 'soft' | 'implant';

export const HERO_KNEE_LABELS: Array<{
  id: string;
  layer: AnatomyLayer;
  label: string;
  detail: string;
  localPos: [number, number, number];
}> = [
  {
    id: 'femur',
    layer: 'bone',
    label: 'Femoral Condyles',
    detail: 'Articular weight-bearing surfaces resurfaced during total knee arthroplasty.',
    localPos: [-0.26, 0.34, 0.14],
  },
  {
    id: 'patella',
    layer: 'bone',
    label: 'Patella & Track',
    detail: 'Guides quadriceps extension force smoothly across the trochlear groove.',
    localPos: [0.08, 0.16, 0.42],
  },
  {
    id: 'cartilage',
    layer: 'soft',
    label: 'Meniscus & Cartilage',
    detail: 'Shock-absorbing cartilage; early post-op inflammation peaks here in Days 3–21.',
    localPos: [0.28, -0.04, 0.12],
  },
  {
    id: 'tibia',
    layer: 'bone',
    label: 'Tibial Plateau',
    detail: 'Load-bearing baseplate aligned for early weight-bearing and gait milestones.',
    localPos: [-0.25, -0.34, 0.12],
  },
];

type MeshCategory = 'bone' | 'soft' | 'implant';

function classifyMeshName(name: string): MeshCategory {
  if (name.startsWith('Implant_')) return 'implant';
  if (name.includes('Cartilage') || name.includes('Ligament')) return 'soft';
  return 'bone';
}

interface KneeJointSceneProps {
  mode: KneeSceneMode;
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
  anatomyLayer?: AnatomyLayer;
  surgeryOverrideProgress?: number | null;
  showScanline?: boolean;
  standaloneCamera?: boolean;
  standaloneLighting?: boolean;
  labelRefs?: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
}

/**
 * Anatomical 3D Human Knee Joint + Total Knee Replacement (TKR) Implant.
 * Supports layer filtering (All / Bone / Soft Tissue / Implant),
 * radial implant explosion, animated GLSL teal scanline, and procedural fallback.
 */
export const KneeJointScene: React.FC<KneeJointSceneProps> = ({
  mode,
  progressRef,
  isMobile,
  reducedMotion,
  anatomyLayer = 'all',
  surgeryOverrideProgress = null,
  showScanline = false,
  standaloneCamera = true,
  standaloneLighting = true,
  labelRefs,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const femurRef = useRef<THREE.Group>(null);
  const tibiaRef = useRef<THREE.Group>(null);
  const patellaRef = useRef<THREE.Group>(null);
  const cartilageRef = useRef<THREE.Group>(null);
  const ligamentsRef = useRef<THREE.Group>(null);
  const implantRef = useRef<THREE.Group>(null);
  const femImplantRef = useRef<THREE.Group>(null);
  const polyImplantRef = useRef<THREE.Mesh>(null);
  const tibImplantRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const glbGroupRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const maxDurRef = useRef(1);
  const hasGlbRef = useRef(false);

  const glbCategorizedRef = useRef<{
    allMeshes: Array<{ obj: THREE.Object3D; category: MeshCategory; mats: THREE.Material[] }>;
    implantParts: Record<string, THREE.Object3D>;
    basePos: Map<string, THREE.Vector3>;
  }>({
    allMeshes: [],
    implantParts: {},
    basePos: new Map(),
  });

  const scanUniforms = useMemo<ScanlineUniforms>(
    () => ({
      uScanY: { value: 0 },
      uScanIntensity: { value: 0 },
    }),
    []
  );

  const { camera, size } = useThree();
  const projVec = useMemo(() => new THREE.Vector3(), []);
  const seg = isMobile ? 14 : 28;

  // Blender-exported GLB loader (active when manifest.generated === true)
  useEffect(() => {
    let active = true;
    const clonedMaterials: THREE.Material[] = [];

    getModelManifest().then((manifest) => {
      if (!active || !manifest?.generated || !manifest.models?.['knee-joint']) return;
      const url = isMobile
        ? manifest.models['knee-joint'].mobile
        : manifest.models['knee-joint'].desktop;
      const loader = new GLTFLoader();
      const draco = new DRACOLoader();
      draco.setDecoderPath('/draco/');
      loader.setDRACOLoader(draco);
      loader.load(
        url,
        (gltf) => {
          if (!active || !glbGroupRef.current) {
            draco.dispose();
            return;
          }
          hasGlbRef.current = true;
          if (rootRef.current) rootRef.current.visible = false;

          const allMeshes: Array<{
            obj: THREE.Object3D;
            category: MeshCategory;
            mats: THREE.Material[];
          }> = [];
          const implantParts: Record<string, THREE.Object3D> = {};
          const basePos = new Map<string, THREE.Vector3>();

          gltf.scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              const category = classifyMeshName(obj.name);
              const rawMats = Array.isArray(obj.material) ? obj.material : [obj.material];
              const ownedMats = rawMats.map((m) => {
                const cloned = m.clone();
                cloned.userData.__baseOpacity = cloned.opacity ?? 1;
                cloned.userData.__baseTransparent = cloned.transparent;
                applyScanlineShader(cloned, scanUniforms);
                clonedMaterials.push(cloned);
                return cloned;
              });
              obj.material = Array.isArray(obj.material) ? ownedMats : ownedMats[0];
              allMeshes.push({ obj, category, mats: ownedMats });
              basePos.set(obj.name, obj.position.clone());
              if (category === 'implant') {
                implantParts[obj.name] = obj;
              }
            }
          });

          glbCategorizedRef.current = { allMeshes, implantParts, basePos };

          glbGroupRef.current.clear();
          glbGroupRef.current.add(gltf.scene);
          if (gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(gltf.scene);
            let maxDur = 0;
            gltf.animations.forEach((clip) => {
              maxDur = Math.max(maxDur, clip.duration);
              mixer.clipAction(clip).play();
            });
            maxDurRef.current = maxDur || 1;
            mixer.setTime(0);
            mixerRef.current = mixer;
          }
          draco.dispose();
        },
        undefined,
        () => {
          draco.dispose();
        }
      );
    });

    return () => {
      active = false;
      mixerRef.current?.stopAllAction();
      clonedMaterials.forEach((m) => m.dispose());
    };
  }, [isMobile, scanUniforms]);

  // Procedural anatomical geometries & clinical PBR materials (fallback + shared layer logic)
  const resources = useMemo(() => {
    const boneMat = new THREE.MeshStandardMaterial({
      color: '#ede7db',
      roughness: 0.42,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
    });
    const boneShadeMat = new THREE.MeshStandardMaterial({
      color: '#ded5c5',
      roughness: 0.48,
      metalness: 0.03,
      transparent: true,
      opacity: 1,
    });
    const cartilageMat = new THREE.MeshPhysicalMaterial({
      color: '#14b8a6',
      emissive: '#0F766E',
      emissiveIntensity: 0.25,
      roughness: 0.18,
      metalness: 0.05,
      transparent: true,
      opacity: 0.86,
      clearcoat: 0.6,
    });
    const ligamentMat = new THREE.MeshStandardMaterial({
      color: '#d8c2b8',
      roughness: 0.56,
      metalness: 0.02,
      transparent: true,
      opacity: 0.92,
    });
    const cobaltChromeMat = new THREE.MeshStandardMaterial({
      color: '#e5eef6',
      emissive: '#1e3a5f',
      emissiveIntensity: 0.16,
      roughness: 0.22,
      metalness: 0.65,
      transparent: true,
      opacity: 1,
    });
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: '#c4d4e3',
      emissive: '#0F766E',
      emissiveIntensity: 0.1,
      roughness: 0.28,
      metalness: 0.58,
      transparent: true,
      opacity: 1,
    });
    const polyInsertMat = new THREE.MeshStandardMaterial({
      color: '#f0fdfa',
      roughness: 0.22,
      metalness: 0.06,
      transparent: true,
      opacity: 1,
    });

    [boneMat, boneShadeMat, cartilageMat, cobaltChromeMat, titaniumMat, polyInsertMat].forEach((m) =>
      applyScanlineShader(m, scanUniforms)
    );

    const createLigamentTube = (points: THREE.Vector3[], radius: number) =>
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), isMobile ? 10 : 18, radius, 8, false);

    const aclGeo = createLigamentTube(
      [new THREE.Vector3(-0.08, 0.22, -0.05), new THREE.Vector3(0, 0.02, 0.02), new THREE.Vector3(0.08, -0.2, 0.08)],
      0.028
    );
    const pclGeo = createLigamentTube(
      [new THREE.Vector3(0.08, 0.22, 0.06), new THREE.Vector3(0, 0, -0.02), new THREE.Vector3(-0.07, -0.2, -0.09)],
      0.03
    );
    const mclGeo = createLigamentTube(
      [new THREE.Vector3(-0.41, 0.28, 0), new THREE.Vector3(-0.44, 0, 0.02), new THREE.Vector3(-0.38, -0.32, 0)],
      0.026
    );
    const lclGeo = createLigamentTube(
      [new THREE.Vector3(0.41, 0.28, -0.03), new THREE.Vector3(0.43, 0, -0.05), new THREE.Vector3(0.37, -0.32, -0.08)],
      0.024
    );

    const femurShaftGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.24, 0.0),
        new THREE.Vector2(0.21, 0.24),
        new THREE.Vector2(0.19, 0.6),
        new THREE.Vector2(0.22, 1.05),
        new THREE.Vector2(0.24, 1.25),
      ],
      seg
    );

    const tibiaShaftGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.22, 0.0),
        new THREE.Vector2(0.19, -0.28),
        new THREE.Vector2(0.17, -0.68),
        new THREE.Vector2(0.2, -1.15),
      ],
      seg
    );

    return {
      boneMat,
      boneShadeMat,
      cartilageMat,
      ligamentMat,
      cobaltChromeMat,
      titaniumMat,
      polyInsertMat,
      aclGeo,
      pclGeo,
      mclGeo,
      lclGeo,
      femurShaftGeo,
      tibiaShaftGeo,
    };
  }, [isMobile, scanUniforms, seg]);

  useEffect(() => {
    return () => {
      Object.values(resources).forEach((r) => {
        if ('dispose' in r && typeof r.dispose === 'function') r.dispose();
      });
    };
  }, [resources]);

  useFrame((state, delta) => {
    const rawP = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const effP =
      mode === 'surgery' && surgeryOverrideProgress !== null && surgeryOverrideProgress !== undefined
        ? THREE.MathUtils.clamp(surgeryOverrideProgress, 0, 1)
        : rawP;

    const elapsed = state.clock.elapsedTime;
    const damp = (cur: number, target: number, lambda = 6) =>
      reducedMotion ? target : THREE.MathUtils.damp(cur, target, lambda, delta);

    // Update clinical scanline sweep shader uniform
    const targetScanIntensity = showScanline || mode === 'surgery' ? (mode === 'surgery' ? 0.9 : 0.45) : 0;
    scanUniforms.uScanIntensity.value = damp(scanUniforms.uScanIntensity.value, targetScanIntensity, 6);
    scanUniforms.uScanY.value = reducedMotion ? 0 : Math.sin(elapsed * 1.45) * 0.62;

    const showImplantByLayer = anatomyLayer === 'implant';
    const wantImplant = showImplantByLayer || (mode === 'surgery' && effP > 0.28);

    // Subtle radial arc separation factor during exploded stage
    const radialExplode =
      mode === 'surgery'
        ? Math.sin(THREE.MathUtils.clamp((effP - 0.18) / 0.62, 0, 1) * Math.PI)
        : 0;

    // ------------------------------------------------------------------
    // BLENDER GLB PATH
    // ------------------------------------------------------------------
    if (hasGlbRef.current && mixerRef.current && glbGroupRef.current) {
      if (mode === 'surgery') {
        mixerRef.current.setTime(effP * maxDurRef.current);
      } else if (showImplantByLayer) {
        // Reveal implant cleanly in hero/problem when inspector selects Implant layer
        mixerRef.current.setTime(0.76 * maxDurRef.current);
      } else {
        mixerRef.current.setTime(0);
      }

      // Layer visibility/opacity interpolation
      glbCategorizedRef.current.allMeshes.forEach(({ obj, category, mats }) => {
        if (category === 'implant') {
          obj.visible = wantImplant;
        } else {
          obj.visible = true;
        }

        let targetAlphaMul = 1;
        if (anatomyLayer === 'bone') {
          targetAlphaMul = category === 'bone' ? 1 : 0.08;
        } else if (anatomyLayer === 'soft') {
          targetAlphaMul = category === 'soft' ? 1 : category === 'bone' ? 0.14 : 0;
        } else if (anatomyLayer === 'implant') {
          targetAlphaMul = category === 'implant' ? 1 : 0.14;
        }

        mats.forEach((m) => {
          const baseOp = (m.userData.__baseOpacity as number | undefined) ?? 1;
          const targetOp = baseOp * targetAlphaMul;
          m.transparent = targetOp < 0.99 || Boolean(m.userData.__baseTransparent);
          m.opacity = damp(m.opacity, targetOp, 8);
          m.depthWrite = m.opacity > 0.35;
        });
      });

      // Add curved radial separation flare on implant components during Exploded stage
      if (mode === 'surgery' && radialExplode > 0.01) {
        const femImp = glbCategorizedRef.current.implantParts['Implant_Femoral_Component'];
        const polyImp = glbCategorizedRef.current.implantParts['Implant_Poly_Insert'];
        const tibImp = glbCategorizedRef.current.implantParts['Implant_Tibial_Tray'];
        if (femImp) {
          femImp.position.x += Math.sin(radialExplode * 1.2) * 0.22 * radialExplode;
          femImp.position.y += radialExplode * 0.14;
        }
        if (polyImp) {
          polyImp.position.x -= Math.sin(radialExplode * 1.2) * 0.28 * radialExplode;
          polyImp.position.y += radialExplode * 0.08;
        }
        if (tibImp) {
          tibImp.position.x += Math.sin(radialExplode * 1.2) * 0.18 * radialExplode;
          tibImp.position.y -= radialExplode * 0.12;
        }
      }

      const mouseRotY = !reducedMotion ? state.pointer.x * (mode === 'hero' ? 0.34 : 0.2) : 0;
      const mouseRotX = !reducedMotion ? -state.pointer.y * (mode === 'hero' ? 0.18 : 0.1) : 0;

      if (mode === 'surgery') {
        glbGroupRef.current.rotation.y = damp(glbGroupRef.current.rotation.y, -0.32 + effP * 1.35 + mouseRotY, 5);
        glbGroupRef.current.rotation.x = damp(glbGroupRef.current.rotation.x, 0.1 - effP * 0.08 + mouseRotX, 5);
        if (standaloneCamera) {
          const explodePull = radialExplode * 0.55;
          camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(4.35, 3.2, effP) + explodePull, 5);
          camera.position.x = damp(camera.position.x, Math.sin(effP * Math.PI) * 0.42, 5);
          camera.lookAt(0, 0, 0);
        }
      } else {
        const targetRotY = (reducedMotion ? 0.35 : elapsed * 0.22 + effP * 1.15) + mouseRotY;
        glbGroupRef.current.rotation.y = damp(glbGroupRef.current.rotation.y, targetRotY, 5);
        glbGroupRef.current.rotation.x = damp(glbGroupRef.current.rotation.x, 0.08 - effP * 0.12 + mouseRotX, 5);
        glbGroupRef.current.position.y =
          mode === 'hero' && !reducedMotion ? Math.sin(elapsed * 1.1) * 0.045 : 0;

        if (standaloneCamera) {
          if (mode === 'hero') {
            camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(4.35, 2.75, effP), 5);
            camera.position.x = damp(
              camera.position.x,
              THREE.MathUtils.lerp(0.22, -0.14, effP) + (reducedMotion ? 0 : state.pointer.x * 0.16),
              5
            );
            camera.position.y = damp(
              camera.position.y,
              THREE.MathUtils.lerp(0.2, 0.02, effP) + (reducedMotion ? 0 : state.pointer.y * 0.1),
              5
            );
            camera.lookAt(0, 0, 0);
          } else {
            camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(3.9, 3.2, effP), 5);
            camera.position.x = damp(camera.position.x, THREE.MathUtils.lerp(-0.32, 0.38, effP), 5);
            camera.lookAt(0, 0, 0);
          }
        }
      }

      if (labelRefs?.current && !isMobile) {
        glbGroupRef.current.updateMatrixWorld();
        HERO_KNEE_LABELS.forEach((lbl) => {
          const el = labelRefs.current[lbl.id];
          if (!el) return;
          projVec.set(...lbl.localPos).applyMatrix4(glbGroupRef.current!.matrixWorld).project(camera);
          const x = (projVec.x * 0.5 + 0.5) * size.width;
          const y = (-projVec.y * 0.5 + 0.5) * size.height;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = projVec.z < 1 ? '1' : '0';
        });
      }
      return;
    }

    // ------------------------------------------------------------------
    // PROCEDURAL ANATOMICAL FALLBACK PATH
    // ------------------------------------------------------------------
    if (!rootRef.current) return;

    // Layer filtering for procedural materials
    const boneAlpha = anatomyLayer === 'all' || anatomyLayer === 'bone' ? 1 : 0.12;
    const softAlpha = anatomyLayer === 'all' || anatomyLayer === 'soft' ? 0.88 : 0.08;
    const implantAlpha = wantImplant ? (anatomyLayer === 'implant' || mode === 'surgery' ? 1 : 0.9) : 0;

    resources.boneMat.opacity = damp(resources.boneMat.opacity, boneAlpha, 8);
    resources.boneShadeMat.opacity = damp(resources.boneShadeMat.opacity, boneAlpha, 8);
    resources.cartilageMat.opacity = damp(resources.cartilageMat.opacity, softAlpha, 8);
    resources.ligamentMat.opacity = damp(resources.ligamentMat.opacity, softAlpha, 8);
    resources.cobaltChromeMat.opacity = damp(resources.cobaltChromeMat.opacity, implantAlpha, 8);
    resources.titaniumMat.opacity = damp(resources.titaniumMat.opacity, implantAlpha, 8);
    resources.polyInsertMat.opacity = damp(resources.polyInsertMat.opacity, implantAlpha, 8);

    if (mode !== 'surgery') {
      const targetRotY = (reducedMotion ? 0.35 : elapsed * 0.24 + effP * 1.1) + (reducedMotion ? 0 : state.pointer.x * 0.25);
      rootRef.current.rotation.y = damp(rootRef.current.rotation.y, targetRotY, 5);
      rootRef.current.rotation.x = damp(rootRef.current.rotation.x, 0.08 - effP * 0.14, 5);
      rootRef.current.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.045;
      if (implantRef.current) {
        implantRef.current.visible = showImplantByLayer;
        implantRef.current.scale.setScalar(1);
      }
      if (standaloneCamera) {
        camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(4.25, 2.75, effP), 5);
        camera.position.y = damp(camera.position.y, THREE.MathUtils.lerp(0.18, 0.02, effP), 5);
        camera.lookAt(0, 0, 0);
      }
      if (haloRef.current) {
        const s = 1 + (reducedMotion ? 0 : Math.sin(elapsed * 2.2) * 0.05);
        haloRef.current.scale.set(s, s, 1);
      }
      return;
    }

    // Surgery 4-stage timeline + curved radial explosion
    const explodeT =
      effP < 0.25
        ? 0
        : effP < 0.55
        ? (effP - 0.25) / 0.3
        : effP < 0.8
        ? 1 - ((effP - 0.55) / 0.25) * 0.4
        : THREE.MathUtils.lerp(0.6, 0.0, Math.min(1, (effP - 0.8) / 0.14));

    const implantSeatT = effP < 0.34 ? 0 : THREE.MathUtils.clamp((effP - 0.34) / 0.46, 0, 1);

    rootRef.current.rotation.y = damp(rootRef.current.rotation.y, -0.3 + effP * Math.PI * 1.45, 5);
    rootRef.current.rotation.x = damp(rootRef.current.rotation.x, 0.12 - effP * 0.1, 5);

    if (standaloneCamera) {
      camera.position.z = damp(
        camera.position.z,
        effP < 0.5
          ? THREE.MathUtils.lerp(4.4, 3.85, effP * 2) + radialExplode * 0.4
          : THREE.MathUtils.lerp(3.85, 3.25, (effP - 0.5) * 2),
        5
      );
      camera.lookAt(0, 0, 0);
    }

    if (femurRef.current) femurRef.current.position.y = damp(femurRef.current.position.y, explodeT * 0.58, 6);
    if (tibiaRef.current) tibiaRef.current.position.y = damp(tibiaRef.current.position.y, -explodeT * 0.54, 6);
    if (patellaRef.current) {
      patellaRef.current.position.z = damp(patellaRef.current.position.z, explodeT * 0.52, 6);
      patellaRef.current.position.x = damp(patellaRef.current.position.x, -explodeT * 0.22, 6);
    }
    if (cartilageRef.current) {
      cartilageRef.current.scale.setScalar(damp(cartilageRef.current.scale.x, 1 + explodeT * 0.14, 6));
    }

    if (implantRef.current && femImplantRef.current && polyImplantRef.current && tibImplantRef.current) {
      implantRef.current.visible = wantImplant;
      const scaleIn = THREE.MathUtils.clamp(implantSeatT * 2.2, 0.01, 1);
      implantRef.current.scale.setScalar(damp(implantRef.current.scale.x, scaleIn, 7));

      const offset = (1 - implantSeatT) * 0.95;
      femImplantRef.current.position.set(radialExplode * 0.22, 0.22 + offset * 0.65, offset * 0.45);
      polyImplantRef.current.position.set(-radialExplode * 0.26, -0.04, offset * 0.9);
      tibImplantRef.current.position.set(radialExplode * 0.18, -0.15 - offset * 0.65, offset * 0.45);
    }
  });

  return (
    <>
      {standaloneLighting && (
        <>
          <ClinicalLighting dark={mode !== 'problem'} isMobile={isMobile} />
          {mode === 'problem' && (
            <SoftContactShadow position={[0, -1.2, 0]} scale={[2.1, 2.1, 1]} opacity={0.22} />
          )}
          {mode === 'hero' && (
            <SubtleParticles count={isMobile ? 16 : 40} spread={5.5} reducedMotion={reducedMotion} />
          )}
        </>
      )}

      {/* Blender GLB root */}
      <group ref={glbGroupRef} />

      {/* Procedural anatomical fallback */}
      <group ref={rootRef} scale={mode === 'hero' ? 1.05 : 1.0}>
        <group ref={femurRef}>
          <mesh geometry={resources.femurShaftGeo} material={resources.boneMat} position={[0, 0.36, 0]} />
          <mesh material={resources.boneMat} position={[-0.19, 0.22, -0.03]} scale={[0.88, 1.02, 1.24]}>
            <sphereGeometry args={[0.24, seg, seg]} />
          </mesh>
          <mesh material={resources.boneMat} position={[0.19, 0.22, -0.03]} scale={[0.88, 1.02, 1.24]}>
            <sphereGeometry args={[0.24, seg, seg]} />
          </mesh>
          <mesh material={resources.boneShadeMat} position={[0, 0.27, 0.1]} scale={[1.15, 0.72, 0.75]}>
            <sphereGeometry args={[0.19, seg, seg]} />
          </mesh>
        </group>

        <group ref={tibiaRef}>
          <mesh geometry={resources.tibiaShaftGeo} material={resources.boneMat} position={[0, -0.35, 0]} />
          <mesh material={resources.boneShadeMat} position={[0, -0.23, 0]} scale={[1.12, 0.42, 0.92]}>
            <cylinderGeometry args={[0.36, 0.26, 0.5, seg]} />
          </mesh>
          <mesh material={resources.boneShadeMat} position={[0.32, -0.78, -0.1]}>
            <cylinderGeometry args={[0.068, 0.056, 1.05, isMobile ? 10 : 16]} />
          </mesh>
          <mesh material={resources.boneMat} position={[0.32, -0.26, -0.1]} scale={[1, 1.2, 1]}>
            <sphereGeometry args={[0.095, isMobile ? 10 : 16, isMobile ? 10 : 16]} />
          </mesh>
        </group>

        <group ref={patellaRef}>
          <mesh material={resources.boneMat} position={[0, 0.14, 0.38]} scale={[1.05, 1.18, 0.45]}>
            <sphereGeometry args={[0.16, seg, seg]} />
          </mesh>
        </group>

        <group ref={cartilageRef}>
          <mesh
            material={resources.cartilageMat}
            position={[-0.18, -0.05, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[1, 1.15, 0.65]}
          >
            <torusGeometry args={[0.16, 0.044, isMobile ? 8 : 14, seg]} />
          </mesh>
          <mesh
            material={resources.cartilageMat}
            position={[0.18, -0.05, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[1, 1.15, 0.65]}
          >
            <torusGeometry args={[0.16, 0.044, isMobile ? 8 : 14, seg]} />
          </mesh>
          <mesh material={resources.cartilageMat} position={[-0.19, 0.06, 0.02]} scale={[0.84, 0.38, 1.1]}>
            <sphereGeometry args={[0.2, isMobile ? 10 : 18, isMobile ? 10 : 18]} />
          </mesh>
          <mesh material={resources.cartilageMat} position={[0.19, 0.06, 0.02]} scale={[0.84, 0.38, 1.1]}>
            <sphereGeometry args={[0.2, isMobile ? 10 : 18, isMobile ? 10 : 18]} />
          </mesh>
        </group>

        <group ref={ligamentsRef}>
          <mesh geometry={resources.aclGeo} material={resources.ligamentMat} />
          <mesh geometry={resources.pclGeo} material={resources.ligamentMat} />
          <mesh geometry={resources.mclGeo} material={resources.ligamentMat} />
          <mesh geometry={resources.lclGeo} material={resources.ligamentMat} />
        </group>

        <group ref={implantRef} visible={false}>
          <group ref={femImplantRef} position={[0, 0.22, 0]}>
            <mesh material={resources.cobaltChromeMat} position={[-0.19, -0.03, -0.01]} scale={[0.92, 0.95, 1.24]}>
              <sphereGeometry args={[0.225, seg, seg, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58]} />
            </mesh>
            <mesh material={resources.cobaltChromeMat} position={[0.19, -0.03, -0.01]} scale={[0.92, 0.95, 1.24]}>
              <sphereGeometry args={[0.225, seg, seg, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58]} />
            </mesh>
            <mesh material={resources.cobaltChromeMat} position={[0, 0.02, 0.09]} scale={[1.35, 0.72, 0.75]}>
              <boxGeometry args={[0.24, 0.22, 0.16]} />
            </mesh>
          </group>

          <mesh ref={polyImplantRef} material={resources.polyInsertMat} position={[0, -0.04, 0]} scale={[1.08, 1, 0.88]}>
            <cylinderGeometry args={[0.33, 0.33, 0.085, seg]} />
          </mesh>

          <group ref={tibImplantRef} position={[0, -0.15, 0]}>
            <mesh material={resources.titaniumMat} scale={[1.1, 1, 0.9]}>
              <cylinderGeometry args={[0.34, 0.33, 0.065, seg]} />
            </mesh>
            <mesh material={resources.titaniumMat} position={[0, -0.25, 0]}>
              <cylinderGeometry args={[0.075, 0.045, 0.45, isMobile ? 10 : 18]} />
            </mesh>
          </group>
        </group>

        {(mode === 'problem' || mode === 'hero') && (
          <mesh ref={haloRef} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
            <torusGeometry args={[0.62, 0.01, 8, isMobile ? 28 : 56]} />
            <meshBasicMaterial
              color={mode === 'problem' ? '#0F766E' : '#2dd4bf'}
              transparent
              opacity={mode === 'problem' ? 0.5 : 0.35}
            />
          </mesh>
        )}
      </group>
    </>
  );
};
