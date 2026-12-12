import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { ClinicalLighting, getModelManifest, SoftContactShadow, SubtleParticles } from './SceneShell';

export type KneeSceneMode = 'hero' | 'problem' | 'surgery';

export const HERO_KNEE_LABELS: Array<{
  id: string;
  label: string;
  detail: string;
  localPos: [number, number, number];
}> = [
  {
    id: 'femur',
    label: 'Femoral Condyles',
    detail: 'Articular weight-bearing surfaces resurfaced during total knee arthroplasty.',
    localPos: [-0.26, 0.34, 0.14],
  },
  {
    id: 'patella',
    label: 'Patella & Track',
    detail: 'Guides quadriceps extension force smoothly across the trochlear groove.',
    localPos: [0.08, 0.16, 0.42],
  },
  {
    id: 'cartilage',
    label: 'Meniscus & Cartilage',
    detail: 'Shock-absorbing cartilage; early post-op inflammation peaks here in Days 3–21.',
    localPos: [0.28, -0.04, 0.12],
  },
  {
    id: 'tibia',
    label: 'Tibial Plateau',
    detail: 'Load-bearing baseplate aligned for early weight-bearing and gait milestones.',
    localPos: [-0.25, -0.34, 0.12],
  },
];

interface KneeJointSceneProps {
  mode: KneeSceneMode;
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
  labelRefs?: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
}

/**
 * Anatomical 3D Human Knee Joint + Total Knee Replacement (TKR) Implant.
 * Automatically checks /models/manifest.json for Blender-exported GLB clips
 * and falls back seamlessly to multi-part procedural anatomical geometry.
 */
export const KneeJointScene: React.FC<KneeJointSceneProps> = ({
  mode,
  progressRef,
  isMobile,
  reducedMotion,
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
  const implantNodesRef = useRef<THREE.Object3D[]>([]);
  const hasGlbRef = useRef(false);

  const { camera, size } = useThree();
  const projVec = useMemo(() => new THREE.Vector3(), []);
  const seg = isMobile ? 14 : 28;

  // Blender-exported GLB loader (active when manifest.generated === true)
  useEffect(() => {
    let active = true;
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
          if (!active || !glbGroupRef.current) return;
          hasGlbRef.current = true;
          if (rootRef.current) rootRef.current.visible = false;

          const foundImplants: THREE.Object3D[] = [];
          gltf.scene.traverse((obj) => {
            if (obj.name.startsWith('Implant_')) {
              foundImplants.push(obj);
              if (mode !== 'surgery') obj.visible = false;
            }
          });
          implantNodesRef.current = foundImplants;

          glbGroupRef.current.clear();
          glbGroupRef.current.add(gltf.scene);
          if (gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(gltf.scene);
            let maxDur = 0;
            gltf.animations.forEach((clip) => {
              maxDur = Math.max(maxDur, clip.duration);
              const action = mixer.clipAction(clip);
              action.play();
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
    };
  }, [isMobile, mode]);

  // Procedural anatomical geometries & clinical PBR materials
  const resources = useMemo(() => {
    const boneMat = new THREE.MeshStandardMaterial({
      color: '#ede7db',
      roughness: 0.42,
      metalness: 0.04,
    });
    const boneShadeMat = new THREE.MeshStandardMaterial({
      color: '#ded5c5',
      roughness: 0.48,
      metalness: 0.03,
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
    });
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: '#c4d4e3',
      emissive: '#0F766E',
      emissiveIntensity: 0.1,
      roughness: 0.28,
      metalness: 0.58,
    });
    const polyInsertMat = new THREE.MeshStandardMaterial({
      color: '#f0fdfa',
      roughness: 0.22,
      metalness: 0.06,
    });

    const createLigamentTube = (points: THREE.Vector3[], radius: number) =>
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), isMobile ? 10 : 18, radius, 8, false);

    const aclGeo = createLigamentTube(
      [new THREE.Vector3(-0.08, 0.22, -0.05), new THREE.Vector3(0.0, 0.02, 0.02), new THREE.Vector3(0.08, -0.20, 0.08)],
      0.028
    );
    const pclGeo = createLigamentTube(
      [new THREE.Vector3(0.08, 0.22, 0.06), new THREE.Vector3(0.0, 0.0, -0.02), new THREE.Vector3(-0.07, -0.20, -0.09)],
      0.03
    );
    const mclGeo = createLigamentTube(
      [new THREE.Vector3(-0.41, 0.28, 0.0), new THREE.Vector3(-0.44, 0.0, 0.02), new THREE.Vector3(-0.38, -0.32, 0.0)],
      0.026
    );
    const lclGeo = createLigamentTube(
      [new THREE.Vector3(0.41, 0.28, -0.03), new THREE.Vector3(0.43, 0.0, -0.05), new THREE.Vector3(0.37, -0.32, -0.08)],
      0.024
    );

    // Tapered femur & tibia shaft lathe profiles
    const femurProfile = [
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.21, 0.24),
      new THREE.Vector2(0.19, 0.60),
      new THREE.Vector2(0.22, 1.05),
      new THREE.Vector2(0.24, 1.25),
    ];
    const femurShaftGeo = new THREE.LatheGeometry(femurProfile, seg);

    const tibiaProfile = [
      new THREE.Vector2(0.22, 0.0),
      new THREE.Vector2(0.19, -0.28),
      new THREE.Vector2(0.17, -0.68),
      new THREE.Vector2(0.20, -1.15),
    ];
    const tibiaShaftGeo = new THREE.LatheGeometry(tibiaProfile, seg);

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
  }, [isMobile, seg]);

  useEffect(() => {
    return () => {
      Object.values(resources).forEach((r) => {
        if ('dispose' in r && typeof r.dispose === 'function') r.dispose();
      });
    };
  }, [resources]);

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const elapsed = state.clock.elapsedTime;
    const damp = (cur: number, target: number, lambda = 6) =>
      reducedMotion ? target : THREE.MathUtils.damp(cur, target, lambda, delta);

    // If Blender GLB is mounted, scrub its animation clips and run cinematic camera dolly
    if (hasGlbRef.current && mixerRef.current && glbGroupRef.current) {
      if (mode === 'surgery') {
        mixerRef.current.setTime(p * maxDurRef.current);
        implantNodesRef.current.forEach((n) => {
          n.visible = p > 0.35;
        });
        glbGroupRef.current.rotation.y = damp(glbGroupRef.current.rotation.y, -0.28 + p * 0.95, 5);
        glbGroupRef.current.rotation.x = damp(glbGroupRef.current.rotation.x, 0.1 - p * 0.08, 5);
        // Pull back slightly during exploded view (0.35..0.60), then dolly closer into reconstructed joint
        const explodePull = Math.sin(Math.min(1, p * 1.25) * Math.PI) * 0.45;
        camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(4.35, 3.25, p) + explodePull, 5);
        camera.position.x = damp(camera.position.x, Math.sin(p * Math.PI) * 0.35, 5);
        camera.lookAt(0, 0, 0);
      } else {
        mixerRef.current.setTime(0);
        implantNodesRef.current.forEach((n) => {
          n.visible = false;
        });
        const mouseRotY = mode === 'hero' && !reducedMotion ? state.pointer.x * 0.34 : 0;
        const mouseRotX = mode === 'hero' && !reducedMotion ? -state.pointer.y * 0.18 : 0;
        const targetRotY = (reducedMotion ? 0.35 : elapsed * 0.22 + p * 1.15) + mouseRotY;
        glbGroupRef.current.rotation.y = damp(glbGroupRef.current.rotation.y, targetRotY, 5);
        glbGroupRef.current.rotation.x = damp(glbGroupRef.current.rotation.x, 0.08 - p * 0.12 + mouseRotX, 5);
        if (mode === 'hero') {
          glbGroupRef.current.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.05;
          camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(4.35, 2.68, p), 5);
          camera.position.x = damp(camera.position.x, THREE.MathUtils.lerp(0.22, -0.16, p) + (reducedMotion ? 0 : state.pointer.x * 0.16), 5);
          camera.position.y = damp(camera.position.y, THREE.MathUtils.lerp(0.22, 0.02, p) + (reducedMotion ? 0 : state.pointer.y * 0.1), 5);
          camera.lookAt(0, 0, 0);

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
        } else {
          // Problem mode: smooth orbital inspection around joint meniscus space
          camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(3.9, 3.2, p), 5);
          camera.position.x = damp(camera.position.x, THREE.MathUtils.lerp(-0.32, 0.38, p), 5);
          camera.lookAt(0, 0, 0);
        }
      }
      return;
    }

    if (!rootRef.current) return;

    if (mode === 'hero') {
      const targetRotY = reducedMotion ? 0.35 : elapsed * 0.24 + p * 1.1;
      const targetRotX = 0.08 - p * 0.14;
      rootRef.current.rotation.y = reducedMotion ? targetRotY : THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, 5, delta);
      rootRef.current.rotation.x = damp(rootRef.current.rotation.x, targetRotX, 5);
      rootRef.current.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.05;

      // Zoom closer into the knee joint as user scrolls down hero
      camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(4.25, 2.75, p), 5);
      camera.position.y = damp(camera.position.y, THREE.MathUtils.lerp(0.18, 0.02, p), 5);
      camera.lookAt(0, 0, 0);

      if (implantRef.current) implantRef.current.visible = false;
      return;
    }

    if (mode === 'problem') {
      const targetRotY = reducedMotion ? -0.35 : -0.35 + Math.sin(elapsed * 0.45) * 0.25 + p * 0.95;
      rootRef.current.rotation.y = damp(rootRef.current.rotation.y, targetRotY, 5);
      rootRef.current.rotation.x = damp(rootRef.current.rotation.x, 0.1, 5);
      if (femurRef.current) femurRef.current.position.y = damp(femurRef.current.position.y, 0.05 + p * 0.06, 5);
      if (tibiaRef.current) tibiaRef.current.position.y = damp(tibiaRef.current.position.y, -0.05 - p * 0.06, 5);
      if (haloRef.current) {
        const s = 1 + (reducedMotion ? 0 : Math.sin(elapsed * 2.2) * 0.05);
        haloRef.current.scale.set(s, s, 1);
      }
      if (implantRef.current) implantRef.current.visible = false;
      return;
    }

    // mode === 'surgery': 4-stage scroll timeline
    // 0.00-0.25: Intact native joint
    // 0.25-0.55: Exploded anatomical view
    // 0.55-0.82: Implant glides into position
    // 0.82-1.00: Reassembled reconstructed knee
    const explodeT =
      p < 0.25
        ? 0
        : p < 0.55
        ? (p - 0.25) / 0.3
        : p < 0.80
        ? 1 - ((p - 0.55) / 0.25) * 0.4
        : THREE.MathUtils.lerp(0.6, 0.0, Math.min(1, (p - 0.80) / 0.14));

    const implantSeatT = p < 0.38 ? 0 : THREE.MathUtils.clamp((p - 0.38) / 0.42, 0, 1);
    const cartilageAlpha = p < 0.45 ? 0.86 : THREE.MathUtils.clamp(0.86 * (1 - (p - 0.45) / 0.25), 0.08, 0.86);

    rootRef.current.rotation.y = damp(rootRef.current.rotation.y, -0.3 + p * Math.PI * 1.45, 5);
    rootRef.current.rotation.x = damp(rootRef.current.rotation.x, 0.12 - p * 0.1, 5);

    camera.position.z = damp(
      camera.position.z,
      p < 0.5 ? THREE.MathUtils.lerp(4.4, 3.8, p * 2) : THREE.MathUtils.lerp(3.8, 3.25, (p - 0.5) * 2),
      5
    );
    camera.lookAt(0, 0, 0);

    if (femurRef.current) femurRef.current.position.y = damp(femurRef.current.position.y, explodeT * 0.58, 6);
    if (tibiaRef.current) tibiaRef.current.position.y = damp(tibiaRef.current.position.y, -explodeT * 0.54, 6);
    if (patellaRef.current) {
      patellaRef.current.position.z = damp(patellaRef.current.position.z, explodeT * 0.52, 6);
      patellaRef.current.position.x = damp(patellaRef.current.position.x, -explodeT * 0.18, 6);
    }
    if (cartilageRef.current) {
      cartilageRef.current.scale.setScalar(damp(cartilageRef.current.scale.x, 1 + explodeT * 0.14, 6));
      resources.cartilageMat.opacity = cartilageAlpha;
    }
    if (ligamentsRef.current) {
      resources.ligamentMat.opacity = p < 0.48 ? 0.92 : THREE.MathUtils.lerp(0.92, 0.42, implantSeatT);
    }

    if (implantRef.current && femImplantRef.current && polyImplantRef.current && tibImplantRef.current) {
      implantRef.current.visible = implantSeatT > 0.02;
      const scaleIn = THREE.MathUtils.clamp(implantSeatT * 2.2, 0.01, 1);
      implantRef.current.scale.setScalar(damp(implantRef.current.scale.x, scaleIn, 7));

      const offset = (1 - implantSeatT) * 0.95;
      femImplantRef.current.position.set(0, 0.22 + offset * 0.65, offset * 0.45);
      polyImplantRef.current.position.set(0, -0.04, offset * 0.9);
      tibImplantRef.current.position.set(0, -0.15 - offset * 0.65, offset * 0.45);
    }
  });

  return (
    <>
      <ClinicalLighting dark={mode !== 'problem'} isMobile={isMobile} />
      {mode === 'problem' && <SoftContactShadow position={[0, -1.2, 0]} scale={[2.1, 2.1, 1]} opacity={0.22} />}
      {mode === 'hero' && (
        <SubtleParticles count={isMobile ? 16 : 40} spread={5.5} reducedMotion={reducedMotion} />
      )}

      {/* Optional Blender GLB node (populated only if public/models/manifest.json generated=true) */}
      <group ref={glbGroupRef} />

      <group ref={rootRef} scale={mode === 'hero' ? 1.05 : 1.0}>
        {/* FEMUR */}
        <group ref={femurRef}>
          <mesh geometry={resources.femurShaftGeo} material={resources.boneMat} position={[0, 0.36, 0]} />
          {/* Medial & lateral femoral condyles */}
          <mesh material={resources.boneMat} position={[-0.19, 0.22, -0.03]} scale={[0.88, 1.02, 1.24]}>
            <sphereGeometry args={[0.24, seg, seg]} />
          </mesh>
          <mesh material={resources.boneMat} position={[0.19, 0.22, -0.03]} scale={[0.88, 1.02, 1.24]}>
            <sphereGeometry args={[0.24, seg, seg]} />
          </mesh>
          {/* Patellar trochlear bridge */}
          <mesh material={resources.boneShadeMat} position={[0, 0.27, 0.10]} scale={[1.15, 0.72, 0.75]}>
            <sphereGeometry args={[0.19, seg, seg]} />
          </mesh>
        </group>

        {/* TIBIA & FIBULA HEAD */}
        <group ref={tibiaRef}>
          <mesh geometry={resources.tibiaShaftGeo} material={resources.boneMat} position={[0, -0.35, 0]} />
          {/* Tibial plateau */}
          <mesh material={resources.boneShadeMat} position={[0, -0.23, 0]} scale={[1.12, 0.42, 0.92]}>
            <cylinderGeometry args={[0.36, 0.26, 0.5, seg]} />
          </mesh>
          {/* Fibula head + shaft */}
          <mesh material={resources.boneShadeMat} position={[0.32, -0.78, -0.10]}>
            <cylinderGeometry args={[0.068, 0.056, 1.05, isMobile ? 10 : 16]} />
          </mesh>
          <mesh material={resources.boneMat} position={[0.32, -0.26, -0.10]} scale={[1, 1.2, 1]}>
            <sphereGeometry args={[0.095, isMobile ? 10 : 16, isMobile ? 10 : 16]} />
          </mesh>
        </group>

        {/* PATELLA */}
        <group ref={patellaRef}>
          <mesh material={resources.boneMat} position={[0, 0.14, 0.38]} scale={[1.05, 1.18, 0.45]}>
            <sphereGeometry args={[0.16, seg, seg]} />
          </mesh>
        </group>

        {/* CARTILAGE & MENISCI */}
        <group ref={cartilageRef}>
          <mesh material={resources.cartilageMat} position={[-0.18, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.15, 0.65]}>
            <torusGeometry args={[0.16, 0.044, isMobile ? 8 : 14, seg]} />
          </mesh>
          <mesh material={resources.cartilageMat} position={[0.18, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.15, 0.65]}>
            <torusGeometry args={[0.16, 0.044, isMobile ? 8 : 14, seg]} />
          </mesh>
          {/* Thin femoral articular cartilage sheen */}
          <mesh material={resources.cartilageMat} position={[-0.19, 0.06, 0.02]} scale={[0.84, 0.38, 1.1]}>
            <sphereGeometry args={[0.20, isMobile ? 10 : 18, isMobile ? 10 : 18]} />
          </mesh>
          <mesh material={resources.cartilageMat} position={[0.19, 0.06, 0.02]} scale={[0.84, 0.38, 1.1]}>
            <sphereGeometry args={[0.20, isMobile ? 10 : 18, isMobile ? 10 : 18]} />
          </mesh>
        </group>

        {/* LIGAMENTS (ACL, PCL, MCL, LCL) */}
        <group ref={ligamentsRef}>
          <mesh geometry={resources.aclGeo} material={resources.ligamentMat} />
          <mesh geometry={resources.pclGeo} material={resources.ligamentMat} />
          <mesh geometry={resources.mclGeo} material={resources.ligamentMat} />
          <mesh geometry={resources.lclGeo} material={resources.ligamentMat} />
        </group>

        {/* TKR ORTHOPEDIC IMPLANT ASSEMBLY */}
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

        {/* Clinical telemetry ring for problem/hero */}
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
