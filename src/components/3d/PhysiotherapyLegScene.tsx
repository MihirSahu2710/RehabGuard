import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei/web/Html';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { ClinicalLighting, getModelManifest, SoftContactShadow } from './SceneShell';

interface PhysiotherapyLegSceneProps {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
}

/**
 * Rigged 3D Lower-Limb Physiotherapy Scene:
 * - Upper thigh + hip anchor
 * - Articulated knee capsule + patellar highlight
 * - Lower leg + foot flexing smoothly 0° -> 120° synchronized with scroll
 * - 3D Range-of-Motion (ROM) visual protractor arc & milestone markers
 */
export const PhysiotherapyLegScene: React.FC<PhysiotherapyLegSceneProps> = ({
  progressRef,
  isMobile,
  reducedMotion,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const shinPivotRef = useRef<THREE.Group>(null);
  const footPivotRef = useRef<THREE.Group>(null);
  const romFillRef = useRef<THREE.Mesh>(null);
  const romLabelRef = useRef<HTMLSpanElement>(null);
  const glbGroupRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const maxDurRef = useRef(1);
  const hasGlbRef = useRef(false);
  const { camera } = useThree();

  const seg = isMobile ? 14 : 24;

  useEffect(() => {
    let active = true;
    getModelManifest().then((manifest) => {
      if (!active || !manifest?.generated || !manifest.models?.['physiotherapy-leg']) return;
      const url = isMobile
        ? manifest.models['physiotherapy-leg'].mobile
        : manifest.models['physiotherapy-leg'].desktop;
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
          gltf.scene.rotation.y = Math.PI / 2 - 0.25;
          gltf.scene.position.set(0.05, 0.22, 0);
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

  const resources = useMemo(() => {
    const limbShellMat = new THREE.MeshPhysicalMaterial({
      color: '#dce7f3',
      roughness: 0.35,
      metalness: 0.05,
      transparent: true,
      opacity: 0.72,
      clearcoat: 0.35,
    });
    const innerBoneMat = new THREE.MeshStandardMaterial({
      color: '#f2ece1',
      roughness: 0.42,
      metalness: 0.04,
    });
    const tealJointMat = new THREE.MeshStandardMaterial({
      color: '#0F766E',
      emissive: '#14b8a6',
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.15,
    });
    const trackArcMat = new THREE.MeshBasicMaterial({
      color: '#cbd5e1',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const activeArcMat = new THREE.MeshBasicMaterial({
      color: '#0F766E',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });

    const thighGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.145, 0.0),
        new THREE.Vector2(0.185, 0.38),
        new THREE.Vector2(0.24, 0.95),
        new THREE.Vector2(0.26, 1.18),
      ],
      seg
    );
    const shinGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.14, 0.0),
        new THREE.Vector2(0.155, -0.32),
        new THREE.Vector2(0.115, -0.82),
        new THREE.Vector2(0.095, -1.08),
      ],
      seg
    );
    return { limbShellMat, innerBoneMat, tealJointMat, trackArcMat, activeArcMat, thighGeo, shinGeo };
  }, [seg]);

  useEffect(() => {
    return () => {
      Object.values(resources).forEach((r) => {
        if ('dispose' in r && typeof r.dispose === 'function') r.dispose();
      });
    };
  }, [resources]);

  useFrame((_, delta) => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const flexionDeg = p * 120; // 0° extension -> 120° target functional flexion
    const flexionRad = THREE.MathUtils.degToRad(flexionDeg);

    if (hasGlbRef.current && mixerRef.current) {
      // Blender clip runs 0 -> 120 deg in frames 1..120 of 160 (first 75% of clip)
      mixerRef.current.setTime(p * maxDurRef.current * 0.75);
      // Smooth camera orbit synchronized with knee flexion
      const dampCam = (cur: number, target: number) =>
        reducedMotion ? target : THREE.MathUtils.damp(cur, target, 5, delta);
      camera.position.x = dampCam(camera.position.x, THREE.MathUtils.lerp(-0.22, 0.28, p));
      camera.position.z = dampCam(camera.position.z, THREE.MathUtils.lerp(3.85, 3.45, p));
      camera.lookAt(0.05, 0.05, 0);
      if (romLabelRef.current) {
        romLabelRef.current.textContent = `${Math.round(flexionDeg)}° ROM`;
      }
      return;
    }

    if (shinPivotRef.current) {
      shinPivotRef.current.rotation.z = reducedMotion
        ? -flexionRad
        : THREE.MathUtils.damp(shinPivotRef.current.rotation.z, -flexionRad, 8, delta);
    }
    if (footPivotRef.current) {
      // Natural ankle dorsiflexion compensation during deep knee bend
      const ankleTarget = THREE.MathUtils.degToRad(flexionDeg * 0.14);
      footPivotRef.current.rotation.z = reducedMotion
        ? ankleTarget
        : THREE.MathUtils.damp(footPivotRef.current.rotation.z, ankleTarget, 8, delta);
    }
    if (rootRef.current) {
      const targetRotY = -0.35 + p * 0.25;
      rootRef.current.rotation.y = reducedMotion
        ? targetRotY
        : THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, 5, delta);
    }
    if (romFillRef.current) {
      const currentArc = Math.max(0.04, (Math.abs(shinPivotRef.current?.rotation.z ?? flexionRad) / Math.PI) * 1.5);
      romFillRef.current.scale.set(1, 1, 1);
      romFillRef.current.rotation.z = -Math.PI / 2 - currentArc * 0.5;
    }
    if (romLabelRef.current) {
      const shownDeg = Math.round(
        THREE.MathUtils.radToDeg(Math.abs(shinPivotRef.current?.rotation.z ?? flexionRad))
      );
      romLabelRef.current.textContent = `${shownDeg}° ROM`;
    }
  });

  return (
    <>
      <ClinicalLighting dark={false} isMobile={isMobile} />
      <SoftContactShadow position={[0.05, -0.95, 0]} scale={[2.2, 1.4, 1]} opacity={0.18} />
      <group ref={glbGroupRef} />

      <Html position={[0.62, 0.12, 0.25]} center distanceFactor={6}>
        <span
          ref={romLabelRef}
          className="pointer-events-none select-none whitespace-nowrap rounded-full border border-[#E2E8F0] bg-white/95 px-2.5 py-1 font-mono text-[11px] font-bold text-[#0B2545] shadow-sm"
        >
          0° ROM
        </span>
      </Html>

      <group ref={rootRef} position={[0.15, 0.28, 0]} rotation={[0.04, -0.35, 0]}>
        {/* Upper Leg (Thigh held horizontally/angled slightly forward for clear flexion demo) */}
        <group rotation={[0, 0, 0.22]}>
          <mesh geometry={resources.thighGeo} material={resources.limbShellMat} />
          <mesh material={resources.innerBoneMat} position={[0, 0.56, 0]}>
            <cylinderGeometry args={[0.068, 0.085, 1.05, isMobile ? 10 : 16]} />
          </mesh>

          {/* Knee joint articulation sphere + patella */}
          <mesh material={resources.tealJointMat} position={[0, 0, 0]}>
            <sphereGeometry args={[0.145, seg, seg]} />
          </mesh>
          <mesh material={resources.innerBoneMat} position={[0.14, 0.04, 0]} scale={[0.45, 1.1, 0.9]}>
            <sphereGeometry args={[0.08, isMobile ? 10 : 16, isMobile ? 10 : 16]} />
          </mesh>

          {/* Visual 3D Range-Of-Motion (ROM) Protractor Ring */}
          <group position={[0, 0, 0.24]}>
            <mesh material={resources.trackArcMat} rotation={[0, 0, -Math.PI * 1.18]}>
              <ringGeometry args={[0.36, 0.41, isMobile ? 24 : 48, 1, 0, Math.PI * 0.72]} />
            </mesh>
            <mesh ref={romFillRef} material={resources.activeArcMat} rotation={[0, 0, -Math.PI / 2]}>
              <torusGeometry args={[0.385, 0.012, 8, isMobile ? 20 : 40, Math.PI * 0.66]} />
            </mesh>
            {/* Milestone notches at 60°, 90°, 120° */}
            {[60, 90, 120].map((deg) => {
              const rad = -Math.PI / 2 - THREE.MathUtils.degToRad(deg);
              return (
                <mesh
                  key={deg}
                  position={[Math.cos(rad) * 0.44, Math.sin(rad) * 0.44, 0]}
                >
                  <sphereGeometry args={[0.018, 8, 8]} />
                  <meshBasicMaterial color="#0B2545" />
                </mesh>
              );
            })}
          </group>

          {/* Articulated Lower Leg + Foot */}
          <group ref={shinPivotRef} position={[0, 0, 0]}>
            <mesh geometry={resources.shinGeo} material={resources.limbShellMat} />
            <mesh material={resources.innerBoneMat} position={[0, -0.52, 0]}>
              <cylinderGeometry args={[0.068, 0.052, 0.96, isMobile ? 10 : 16]} />
            </mesh>

            {/* Ankle joint */}
            <mesh material={resources.tealJointMat} position={[0, -1.08, 0]}>
              <sphereGeometry args={[0.095, isMobile ? 10 : 16, isMobile ? 10 : 16]} />
            </mesh>

            {/* Foot */}
            <group ref={footPivotRef} position={[0, -1.12, 0]}>
              <mesh material={resources.innerBoneMat} position={[0.13, -0.05, 0]} scale={[1.85, 0.55, 0.85]}>
                <boxGeometry args={[0.2, 0.14, 0.14]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </>
  );
};
