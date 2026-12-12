import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ClinicalLighting, createRoundedPanelGeometry } from './SceneShell';

interface ClinicalDashboard3DProps {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
  adherencePct: number;
  standaloneCamera?: boolean;
  standaloneLighting?: boolean;
}

/**
 * Spatial 3D Glassmorphic Clinical Monitoring Console (pure Three.js, zero drei bloat).
 */
export const ClinicalDashboard3D: React.FC<ClinicalDashboard3DProps> = ({
  progressRef,
  isMobile,
  reducedMotion,
  adherencePct,
  standaloneCamera = true,
  standaloneLighting = true,
}) => {
  const boardRef = useRef<THREE.Group>(null);
  const frontCardRef = useRef<THREE.Group>(null);
  const sideCardRef = useRef<THREE.Group>(null);
  const barsRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  const resources = useMemo(() => {
    const chassisGeo = createRoundedPanelGeometry(3.6, 2.15, 0.14, 0.08);
    const leftCardGeo = createRoundedPanelGeometry(1.55, 0.86, 0.09, 0.04);
    const rightCardGeo = createRoundedPanelGeometry(1.48, 1.22, 0.09, 0.04);

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: '#0B2545',
      roughness: 0.2,
      metalness: 0.48,
      clearcoat: 0.7,
      transparent: true,
      opacity: 0.94,
    });
    const glassCardMat = new THREE.MeshPhysicalMaterial({
      color: '#F0FDFA',
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });
    const tealBarMat = new THREE.MeshStandardMaterial({
      color: '#14b8a6',
      emissive: '#0F766E',
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.2,
    });
    const gridRingMat = new THREE.MeshBasicMaterial({
      color: '#2dd4bf',
      transparent: true,
      opacity: 0.28,
    });
    return { chassisGeo, leftCardGeo, rightCardGeo, frameMat, glassCardMat, tealBarMat, gridRingMat };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(resources).forEach((r) => r.dispose());
    };
  }, [resources]);

  const weeklyBars = [0.42, 0.55, 0.62, 0.74, 0.81, 0.88, Math.max(0.35, adherencePct / 100)];

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const t = state.clock.elapsedTime;
    const damp = (cur: number, target: number) =>
      reducedMotion ? target : THREE.MathUtils.damp(cur, target, 5, delta);

    if (boardRef.current) {
      const pointerX = reducedMotion ? 0 : state.pointer.x * 0.14;
      const pointerY = reducedMotion ? 0 : state.pointer.y * 0.09;
      boardRef.current.rotation.y = damp(boardRef.current.rotation.y, -0.22 + p * 0.44 + pointerX);
      boardRef.current.rotation.x = damp(boardRef.current.rotation.x, 0.08 - p * 0.08 - pointerY);
      boardRef.current.position.y = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.04;
    }

    if (frontCardRef.current) {
      frontCardRef.current.position.z = damp(frontCardRef.current.position.z, 0.22 + p * 0.16);
    }
    if (sideCardRef.current) {
      sideCardRef.current.position.z = damp(sideCardRef.current.position.z, 0.32 + p * 0.2);
    }
    if (barsRef.current) {
      barsRef.current.children.forEach((child, idx) => {
        const targetScaleY = weeklyBars[idx] * (0.45 + 0.55 * Math.min(1, p * 1.6 + 0.35));
        child.scale.y = damp(child.scale.y, targetScaleY);
      });
    }
    if (standaloneCamera) {
      camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(4.65, 4.1, p));
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <>
      {standaloneLighting && <ClinicalLighting dark isMobile={isMobile} />}
      <group ref={boardRef} scale={isMobile ? 0.76 : 0.94}>
        <mesh geometry={resources.chassisGeo} material={resources.frameMat} />

        <mesh material={resources.gridRingMat} position={[0, 0, -0.14]}>
          <ringGeometry args={[1.85, 1.88, isMobile ? 32 : 64]} />
        </mesh>

        {/* 3D Recovery Trend Bar Graph */}
        <group ref={barsRef} position={[-1.42, -0.68, 0.12]}>
          {weeklyBars.map((val, idx) => (
            <mesh key={idx} position={[idx * 0.24, val * 0.32, 0]} material={resources.tealBarMat}>
              <boxGeometry args={[0.14, 0.65, 0.08]} />
            </mesh>
          ))}
        </group>

        {/* Elevated Left Glass Plane + 3D Adherence Ring & Telemetry Bars */}
        <group ref={frontCardRef as React.RefObject<THREE.Group>} position={[-0.86, 0.44, 0.22]}>
          <mesh geometry={resources.leftCardGeo} material={resources.glassCardMat} />
          <mesh position={[-0.42, 0, 0.05]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.2, 0.028, 12, 32, Math.PI * 2 * Math.max(0.35, adherencePct / 100)]} />
            <meshBasicMaterial color="#2DD4BF" />
          </mesh>
          <mesh position={[-0.42, 0, 0.04]}>
            <ringGeometry args={[0.18, 0.22, 32]} />
            <meshBasicMaterial color="#1e3a5f" transparent opacity={0.45} />
          </mesh>
          {[0.58, 0.46, 0.68].map((w, i) => (
            <mesh key={i} position={[0.18, 0.14 - i * 0.14, 0.05]}>
              <boxGeometry args={[w, 0.055, 0.02]} />
              <meshBasicMaterial color={i === 0 ? '#5eead4' : '#94a3b8'} transparent opacity={i === 0 ? 0.9 : 0.45} />
            </mesh>
          ))}
        </group>

        {/* Elevated Right Glass Plane + 3D RAG Triage Indicators */}
        <group ref={sideCardRef as React.RefObject<THREE.Group>} position={[0.92, -0.02, 0.32]}>
          <mesh geometry={resources.rightCardGeo} material={resources.glassCardMat} />
          {[
            { color: '#fb7185', y: 0.3, w: 0.72 },
            { color: '#fbbf24', y: 0.0, w: 0.88 },
            { color: '#34d399', y: -0.3, w: 0.98 },
          ].map((row, idx) => (
            <group key={idx} position={[0, row.y, 0.05]}>
              <mesh position={[-0.46, 0, 0]}>
                <sphereGeometry args={[0.055, 16, 16]} />
                <meshBasicMaterial color={row.color} />
              </mesh>
              <mesh position={[0.08, 0, 0]}>
                <boxGeometry args={[row.w, 0.07, 0.02]} />
                <meshBasicMaterial color={row.color} transparent opacity={0.55} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </>
  );
};
