import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { ClinicalLighting, getModelManifest, SoftContactShadow } from './SceneShell';

interface PatientRecoverySceneProps {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
  stageOverrideProgress?: number | null;
  standaloneCamera?: boolean;
  standaloneLighting?: boolean;
}

/**
 * Home Recovery 3D Scene:
 * - Articulated patient figure walking from supported aid (cane) -> steady gait -> confident upright arrival
 * - Modern minimalist home recovery environment (warm floor, timber handrail, rest bench)
 */
export const PatientRecoveryScene: React.FC<PatientRecoverySceneProps> = ({
  progressRef,
  isMobile,
  reducedMotion,
  stageOverrideProgress = null,
  standaloneCamera = true,
  standaloneLighting = true,
}) => {
  const patientRef = useRef<THREE.Group>(null);
  const torsoGroupRef = useRef<THREE.Group>(null);
  const leftThighRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightThighRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const caneRef = useRef<THREE.Group>(null);
  const arrivalRingRef = useRef<THREE.Mesh>(null);
  const shadowGroupRef = useRef<THREE.Group>(null);
  const glbGroupRef = useRef<THREE.Group>(null);
  const fallbackRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const maxDurRef = useRef(1);
  const hasGlbRef = useRef(false);

  const { camera } = useThree();
  const seg = isMobile ? 12 : 20;

  useEffect(() => {
    let active = true;
    getModelManifest().then((manifest) => {
      if (!active || !manifest?.generated || !manifest.models?.['patient-recovery']) return;
      const url = isMobile
        ? manifest.models['patient-recovery'].mobile
        : manifest.models['patient-recovery'].desktop;
      const loader = new GLTFLoader();
      const draco = new DRACOLoader();
      draco.setDecoderPath('/draco/');
      loader.setDRACOLoader(draco);
      loader.load(
        url,
        (gltf) => {
          if (!active || !glbGroupRef.current) return;
          hasGlbRef.current = true;
          if (fallbackRef.current) fallbackRef.current.visible = false;
          gltf.scene.rotation.y = -Math.PI / 2;
          gltf.scene.position.set(0, -0.05, 0);
          gltf.scene.scale.setScalar(0.95);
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
        () => draco.dispose()
      );
    });
    return () => {
      active = false;
      mixerRef.current?.stopAllAction();
    };
  }, [isMobile]);

  const mats = useMemo(() => {
    return {
      tealTop: new THREE.MeshStandardMaterial({ color: '#0F766E', roughness: 0.58 }),
      navyPants: new THREE.MeshStandardMaterial({ color: '#0B2545', roughness: 0.65 }),
      skin: new THREE.MeshStandardMaterial({ color: '#dfb89f', roughness: 0.52 }),
      shoe: new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 }),
      cane: new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.25, metalness: 0.8 }),
      floor: new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.72 }),
      wood: new THREE.MeshStandardMaterial({ color: '#b48a64', roughness: 0.48 }),
      sofa: new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.78 }),
      tealRing: new THREE.MeshBasicMaterial({ color: '#0F766E', transparent: true, opacity: 0.55 }),
    };
  }, []);

  useEffect(() => {
    return () => Object.values(mats).forEach((m) => m.dispose());
  }, [mats]);

  const smoothedProgressRef = useRef(0.15);

  useFrame((_, delta) => {
    const rawP =
      stageOverrideProgress !== null && stageOverrideProgress !== undefined
        ? THREE.MathUtils.clamp(stageOverrideProgress, 0, 1)
        : THREE.MathUtils.clamp(progressRef.current, 0, 1);

    smoothedProgressRef.current = reducedMotion
      ? rawP
      : THREE.MathUtils.damp(smoothedProgressRef.current, rawP, 10, delta);
    const p = smoothedProgressRef.current;

    const damp = (cur: number, target: number) =>
      reducedMotion ? target : THREE.MathUtils.damp(cur, target, 7, delta);

    if (hasGlbRef.current && mixerRef.current) {
      mixerRef.current.setTime(p * maxDurRef.current);
      const trackX = THREE.MathUtils.lerp(-1.5, 1.4, Math.min(1, p / 0.92));
      if (shadowGroupRef.current) {
        shadowGroupRef.current.position.x = damp(shadowGroupRef.current.position.x, trackX);
      }
      if (standaloneCamera) {
        camera.position.x = damp(camera.position.x, trackX * 0.38);
        camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(4.85, 4.3, p));
        camera.position.y = damp(camera.position.y, THREE.MathUtils.lerp(1.08, 0.95, p));
        camera.lookAt(trackX * 0.28, 0.72, 0);
      }
      return;
    }

    // Walk path from X = -1.65 (supported start) to X = +1.55 (confident recovery)
    const walkX = THREE.MathUtils.lerp(-1.65, 1.55, p);
    const gaitCycle = p * Math.PI * 6;
    const strideAmp = p < 0.88 ? THREE.MathUtils.lerp(0.24, 0.46, Math.min(1, p / 0.75)) : THREE.MathUtils.lerp(0.46, 0.02, (p - 0.88) / 0.12);
    const leanForward = THREE.MathUtils.lerp(0.14, 0.0, Math.min(1, p / 0.65));

    if (patientRef.current) {
      patientRef.current.position.x = damp(patientRef.current.position.x, walkX);
      patientRef.current.position.y = damp(
        patientRef.current.position.y,
        Math.abs(Math.sin(gaitCycle)) * 0.035 * (strideAmp / 0.46)
      );
    }
    if (torsoGroupRef.current) {
      torsoGroupRef.current.rotation.z = damp(torsoGroupRef.current.rotation.z, -leanForward);
    }

    const leftSwing = Math.sin(gaitCycle) * strideAmp;
    const rightSwing = -Math.sin(gaitCycle) * strideAmp;

    if (leftThighRef.current && leftShinRef.current) {
      leftThighRef.current.rotation.z = damp(leftThighRef.current.rotation.z, leftSwing);
      leftShinRef.current.rotation.z = damp(
        leftShinRef.current.rotation.z,
        -Math.max(0, leftSwing * 0.85)
      );
    }
    if (rightThighRef.current && rightShinRef.current) {
      rightThighRef.current.rotation.z = damp(rightThighRef.current.rotation.z, rightSwing);
      rightShinRef.current.rotation.z = damp(
        rightShinRef.current.rotation.z,
        -Math.max(0, rightSwing * 0.85)
      );
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = damp(leftArmRef.current.rotation.z, -leftSwing * 0.65);
    }
    if (rightArmRef.current) {
      const armReach = p < 0.4 ? 0.25 + leftSwing * 0.25 : -rightSwing * 0.65;
      rightArmRef.current.rotation.z = damp(rightArmRef.current.rotation.z, armReach);
    }

    // Walking cane gradually lifts & disappears as patient gains independent confidence
    if (caneRef.current) {
      const caneScale = p < 0.35 ? 1 : p < 0.6 ? THREE.MathUtils.lerp(1, 0.01, (p - 0.35) / 0.25) : 0.01;
      caneRef.current.visible = caneScale > 0.04;
      caneRef.current.scale.setScalar(damp(caneRef.current.scale.x, caneScale));
    }

    if (arrivalRingRef.current) {
      const ringAlpha = p > 0.72 ? THREE.MathUtils.clamp((p - 0.72) / 0.25, 0.15, 0.7) : 0.15;
      mats.tealRing.opacity = ringAlpha;
    }

    // Gentle camera tracking across the recovery walk
    if (standaloneCamera) {
      camera.position.x = damp(camera.position.x, walkX * 0.35);
      camera.lookAt(walkX * 0.25, 0.78, 0);
    }
  });

  return (
    <>
      {standaloneLighting && <ClinicalLighting dark={false} isMobile={isMobile} />}
      <group ref={shadowGroupRef} position={[-1.5, -0.04, 0]}>
        <SoftContactShadow position={[0, 0, 0]} scale={[1.15, 0.75, 1]} opacity={0.28} />
      </group>
      {/* Shared architectural sunlit plinth visible under both GLB & procedural characters */}
      <group position={[0, -0.055, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
          <planeGeometry args={[9.5, 4.8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.68} metalness={0.02} />
        </mesh>
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.9, 0.055]} />
          <meshBasicMaterial color="#0F766E" transparent opacity={0.28} />
        </mesh>
      </group>
      <group ref={glbGroupRef} />

      {/* Modern Minimalist Home Recovery Environment (Procedural fallback) */}
      <group ref={fallbackRef} position={[0, -0.05, 0]}>
        <mesh material={mats.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[8.5, 4.2]} />
        </mesh>
        {/* Subtle home recovery path line */}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.8, 0.06]} />
          <meshBasicMaterial color="#0F766E" transparent opacity={0.25} />
        </mesh>
        {/* Arrival milestone ring */}
        <mesh ref={arrivalRingRef} material={mats.tealRing} position={[1.55, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.32, 0.38, isMobile ? 24 : 48]} />
        </mesh>

        {/* Home Wall Handrail */}
        <mesh material={mats.wood} position={[0, 0.88, -0.78]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 4.2, 12]} />
        </mesh>
        {[-1.5, 0, 1.5].map((x) => (
          <mesh key={x} material={mats.cane} position={[x, 0.44, -0.78]}>
            <cylinderGeometry args={[0.018, 0.018, 0.88, 8]} />
          </mesh>
        ))}

        {/* Minimalist Home Rest Bench silhouette */}
        <group position={[-2.1, 0.24, -0.45]}>
          <mesh material={mats.sofa}>
            <boxGeometry args={[0.85, 0.14, 0.46]} />
          </mesh>
          <mesh material={mats.wood} position={[-0.36, -0.14, 0]}>
            <boxGeometry args={[0.06, 0.22, 0.4]} />
          </mesh>
          <mesh material={mats.wood} position={[0.36, -0.14, 0]}>
            <boxGeometry args={[0.06, 0.22, 0.4]} />
          </mesh>
        </group>

        {/* Articulated Patient Character */}
        <group ref={patientRef} position={[-1.65, 0, 0]}>
          {/* Pelvis */}
          <mesh material={mats.navyPants} position={[0, 0.88, 0]}>
            <sphereGeometry args={[0.13, seg, seg]} />
          </mesh>

          {/* Torso + Head + Arms */}
          <group ref={torsoGroupRef} position={[0, 0.92, 0]}>
            <mesh material={mats.tealTop} position={[0, 0.26, 0]} scale={[0.82, 1.1, 1.15]}>
              <cylinderGeometry args={[0.14, 0.12, 0.46, seg]} />
            </mesh>
            {/* Head */}
            <mesh material={mats.skin} position={[0.01, 0.64, 0]}>
              <sphereGeometry args={[0.125, seg, seg]} />
            </mesh>

            {/* Left Arm */}
            <group ref={leftArmRef} position={[0, 0.44, -0.18]}>
              <mesh material={mats.tealTop} position={[0, -0.2, 0]}>
                <cylinderGeometry args={[0.048, 0.04, 0.42, 10]} />
              </mesh>
              <mesh material={mats.skin} position={[0, -0.43, 0]}>
                <sphereGeometry args={[0.042, 10, 10]} />
              </mesh>
            </group>

            {/* Right Arm + Walking Cane */}
            <group ref={rightArmRef} position={[0, 0.44, 0.18]}>
              <mesh material={mats.tealTop} position={[0, -0.2, 0]}>
                <cylinderGeometry args={[0.048, 0.04, 0.42, 10]} />
              </mesh>
              <mesh material={mats.skin} position={[0, -0.43, 0]}>
                <sphereGeometry args={[0.042, 10, 10]} />
              </mesh>
              <group ref={caneRef} position={[0.06, -0.44, 0.04]}>
                <mesh material={mats.cane} position={[0, -0.45, 0]}>
                  <cylinderGeometry args={[0.016, 0.014, 0.92, 10]} />
                </mesh>
                <mesh material={mats.navyPants} position={[-0.03, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.018, 0.018, 0.12, 8]} />
                </mesh>
              </group>
            </group>
          </group>

          {/* Left Leg */}
          <group ref={leftThighRef} position={[0, 0.86, -0.09]}>
            <mesh material={mats.navyPants} position={[0, -0.21, 0]}>
              <cylinderGeometry args={[0.072, 0.058, 0.42, 12]} />
            </mesh>
            <group ref={leftShinRef} position={[0, -0.43, 0]}>
              <mesh material={mats.navyPants} position={[0, -0.21, 0]}>
                <cylinderGeometry args={[0.055, 0.042, 0.42, 12]} />
              </mesh>
              <mesh material={mats.shoe} position={[0.05, -0.42, 0]}>
                <boxGeometry args={[0.18, 0.07, 0.09]} />
              </mesh>
            </group>
          </group>

          {/* Right Leg */}
          <group ref={rightThighRef} position={[0, 0.86, 0.09]}>
            <mesh material={mats.navyPants} position={[0, -0.21, 0]}>
              <cylinderGeometry args={[0.072, 0.058, 0.42, 12]} />
            </mesh>
            <group ref={rightShinRef} position={[0, -0.43, 0]}>
              <mesh material={mats.navyPants} position={[0, -0.21, 0]}>
                <cylinderGeometry args={[0.055, 0.042, 0.42, 12]} />
              </mesh>
              <mesh material={mats.shoe} position={[0.05, -0.42, 0]}>
                <boxGeometry args={[0.18, 0.07, 0.09]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </>
  );
};
