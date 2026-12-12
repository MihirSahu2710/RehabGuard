import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { ClinicalLighting, getModelManifest, SoftContactShadow } from './SceneShell';

interface PhysiotherapyLegSceneProps {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
  manualRomDeg?: number | null;
  standaloneCamera?: boolean;
  standaloneLighting?: boolean;
  romBadgeRef?: React.MutableRefObject<HTMLDivElement | null>;
  romTextRef?: React.MutableRefObject<HTMLSpanElement | null>;
}

/**
 * Rigged 3D Lower-Limb Physiotherapy Scene (Blender GLB + tactile 0°-120° ROM + procedural fallback).
 */
export const PhysiotherapyLegScene: React.FC<PhysiotherapyLegSceneProps> = ({
  progressRef,
  isMobile,
  reducedMotion,
  manualRomDeg = null,
  standaloneCamera = true,
  standaloneLighting = true,
  romBadgeRef,
  romTextRef,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const shinPivotRef = useRef<THREE.Group>(null);
  const footPivotRef = useRef<THREE.Group>(null);
  const romFillRef = useRef<THREE.Mesh>(null);
  const glbGroupRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const maxDurRef = useRef(1);
  const hasGlbRef = useRef(false);
  const smoothedProgressRef = useRef(0.35);
  const { camera, size } = useThree();
  const romWorldVec = useMemo(() => new THREE.Vector3(0.45, 0.12, 0.2), []);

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
    const rawP =
      manualRomDeg !== null && manualRomDeg !== undefined
        ? THREE.MathUtils.clamp(manualRomDeg / 120, 0, 1)
        : THREE.MathUtils.clamp(progressRef.current, 0, 1);

    smoothedProgressRef.current = reducedMotion
      ? rawP
      : THREE.MathUtils.damp(smoothedProgressRef.current, rawP, 9, delta);

    const p = smoothedProgressRef.current;
    const flexionDeg = p * 120; // 0° extension -> 120° target functional flexion
    const flexionRad = THREE.MathUtils.degToRad(flexionDeg);

    if (hasGlbRef.current && mixerRef.current) {
      mixerRef.current.setTime(p * maxDurRef.current * 0.75);
      if (glbGroupRef.current) {
        const targetRotY = -0.25 + p * 0.22;
        glbGroupRef.current.rotation.y = reducedMotion
          ? targetRotY
          : THREE.MathUtils.damp(glbGroupRef.current.rotation.y, targetRotY, 6, delta);
      }
      if (standaloneCamera) {
        const dampCam = (cur: number, target: number) =>
          reducedMotion ? target : THREE.MathUtils.damp(cur, target, 5, delta);
        camera.position.x = dampCam(camera.position.x, THREE.MathUtils.lerp(-0.22, 0.28, p));
        camera.position.z = dampCam(camera.position.z, THREE.MathUtils.lerp(3.85, 3.45, p));
        camera.lookAt(0.05, 0.05, 0);
      }
      if (romTextRef?.current) {
        romTextRef.current.textContent = `${Math.round(flexionDeg)}° ROM`;
      }
      if (romBadgeRef?.current) {
        romWorldVec.set(0.48, 0.1, 0.2).project(camera);
        const x = (romWorldVec.x * 0.5 + 0.5) * size.width;
        const y = (-romWorldVec.y * 0.5 + 0.5) * size.height;
        romBadgeRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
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
    if (romTextRef?.current) {
      const shownDeg = Math.round(
        THREE.MathUtils.radToDeg(Math.abs(shinPivotRef.current?.rotation.z ?? flexionRad))
      );
      romTextRef.current.textContent = `${shownDeg}° ROM`;
    }
    if (romBadgeRef?.current) {
      romWorldVec.set(0.48, 0.1, 0.2).project(camera);
      const x = (romWorldVec.x * 0.5 + 0.5) * size.width;
      const y = (-romWorldVec.y * 0.5 + 0.5) * size.height;
      romBadgeRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  });

  return (
    <>
      {standaloneLighting && (
        <>
          <ClinicalLighting dark={false} isMobile={isMobile} />
          <SoftContactShadow position={[0.05, -0.95, 0]} scale={[2.2, 1.4, 1]} opacity={0.18} />
        </>
      )}
      <group ref={glbGroupRef} />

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
