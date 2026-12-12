import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei/web/Html';
import { RoundedBox } from '@react-three/drei/core/RoundedBox';
import * as THREE from 'three';
import { ClinicalLighting } from './SceneShell';

interface ClinicalDashboard3DProps {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
  adherencePct: number;
  walkMinutes: number;
  walkTarget: number;
  redAlerts: number;
  patientName: string;
  postOpDay: number;
}

/**
 * Bonus Floating 3D Clinical Monitoring Dashboard built directly in Three.js / R3F:
 * - Multi-plane beveled glass console + depth-offset telemetry cards
 * - Animated 3D recovery progression bars + pulsing RAG triage beacon
 * - Explicitly labeled as simulated demonstration MVP data
 */
export const ClinicalDashboard3D: React.FC<ClinicalDashboard3DProps> = ({
  progressRef,
  isMobile,
  reducedMotion,
  adherencePct,
  walkMinutes,
  walkTarget,
  redAlerts,
  patientName,
  postOpDay,
}) => {
  const boardRef = useRef<THREE.Group>(null);
  const frontCardRef = useRef<THREE.Group>(null);
  const sideCardRef = useRef<THREE.Group>(null);
  const barsRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  const materials = useMemo(() => {
    const frameMat = new THREE.MeshPhysicalMaterial({
      color: '#0B2545',
      roughness: 0.22,
      metalness: 0.42,
      clearcoat: 0.55,
      transparent: true,
      opacity: 0.94,
    });
    const glassCardMat = new THREE.MeshPhysicalMaterial({
      color: '#F0FDFA',
      roughness: 0.14,
      metalness: 0.04,
      transparent: true,
      opacity: 0.92,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    });
    const tealBarMat = new THREE.MeshStandardMaterial({
      color: '#0F766E',
      emissive: '#14b8a6',
      emissiveIntensity: 0.28,
      roughness: 0.25,
    });
    const gridRingMat = new THREE.MeshBasicMaterial({
      color: '#2dd4bf',
      transparent: true,
      opacity: 0.25,
    });
    return { frameMat, glassCardMat, tealBarMat, gridRingMat };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  const weeklyBars = [0.42, 0.55, 0.62, 0.74, 0.81, 0.88, Math.max(0.35, adherencePct / 100)];

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const t = state.clock.elapsedTime;
    const damp = (cur: number, target: number) =>
      reducedMotion ? target : THREE.MathUtils.damp(cur, target, 5, delta);

    if (boardRef.current) {
      const pointerX = reducedMotion ? 0 : state.pointer.x * 0.12;
      const pointerY = reducedMotion ? 0 : state.pointer.y * 0.08;
      boardRef.current.rotation.y = damp(boardRef.current.rotation.y, -0.22 + p * 0.44 + pointerX);
      boardRef.current.rotation.x = damp(boardRef.current.rotation.x, 0.08 - p * 0.08 - pointerY);
      boardRef.current.position.y = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.04;
    }

    if (frontCardRef.current) {
      frontCardRef.current.position.z = damp(frontCardRef.current.position.z, 0.24 + p * 0.14);
    }
    if (sideCardRef.current) {
      sideCardRef.current.position.z = damp(sideCardRef.current.position.z, 0.34 + p * 0.18);
    }
    if (barsRef.current) {
      barsRef.current.children.forEach((child, idx) => {
        const targetScaleY = weeklyBars[idx] * (0.45 + 0.55 * Math.min(1, p * 1.6 + 0.35));
        child.scale.y = damp(child.scale.y, targetScaleY);
      });
    }
    camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(4.55, 4.05, p));
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ClinicalLighting dark isMobile={isMobile} />
      <group ref={boardRef} scale={isMobile ? 0.78 : 0.94}>
        {/* Main Clinical Console Chassis */}
        <RoundedBox args={[3.55, 2.1, 0.09]} radius={0.12} smoothness={isMobile ? 2 : 4} material={materials.frameMat} />

        {/* Subtle holographic perimeter accent */}
        <mesh material={materials.gridRingMat} position={[0, 0, -0.14]}>
          <ringGeometry args={[1.82, 1.85, isMobile ? 32 : 64]} />
        </mesh>

        {/* 3D Recovery Trend Bar Graph embedded on lower-left dashboard plane */}
        <group ref={barsRef} position={[-1.42, -0.68, 0.12]}>
          {weeklyBars.map((val, idx) => (
            <mesh key={idx} position={[idx * 0.24, val * 0.32, 0]} material={materials.tealBarMat}>
              <boxGeometry args={[0.14, 0.65, 0.08]} />
            </mesh>
          ))}
        </group>

        {/* Elevated Left Telemetry Plane */}
        <group ref={frontCardRef} position={[-0.86, 0.44, 0.22]}>
          <RoundedBox args={[1.55, 0.84, 0.05]} radius={0.07} smoothness={2} material={materials.glassCardMat} />
          <Html transform distanceFactor={3.05} position={[0, 0, 0.04]} className="pointer-events-none select-none">
            <div className="w-44 rounded-xl bg-[#F0FDFA]/95 p-2.5 text-[#0B2545] shadow-sm">
              <p className="font-mono text-[8px] font-bold uppercase tracking-wider text-[#0F766E]">
                Simulated MVP • Day {postOpDay}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-extrabold">{patientName}</p>
              <div className="mt-1.5 flex items-baseline justify-between font-mono text-[10px]">
                <span className="text-slate-600">Adherence</span>
                <span className="font-extrabold text-[#0F766E]">{adherencePct}%</span>
              </div>
              <div className="mt-0.5 flex items-baseline justify-between font-mono text-[10px]">
                <span className="text-slate-600">Walk Goal</span>
                <span className="font-bold text-[#0B2545]">
                  {walkMinutes}/{walkTarget}m
                </span>
              </div>
            </div>
          </Html>
        </group>

        {/* Elevated Right Clinical Triage & Alerts Plane */}
        <group ref={sideCardRef} position={[0.92, -0.02, 0.32]}>
          <RoundedBox args={[1.45, 1.18, 0.05]} radius={0.07} smoothness={2} material={materials.glassCardMat} />
          <Html transform distanceFactor={3.05} position={[0, 0, 0.04]} className="pointer-events-none select-none">
            <div className="w-40 rounded-xl bg-white/95 p-2.5 text-[#0B2545] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[8px] font-bold uppercase text-slate-500">
                  RAG Triage
                </span>
                <span className="rounded-full bg-rose-100 px-1.5 py-0.5 font-mono text-[8px] font-bold text-rose-700">
                  {redAlerts} Alert{redAlerts === 1 ? '' : 's'}
                </span>
              </div>
              <ul className="mt-2 space-y-1.5 text-[9px] font-semibold">
                <li className="flex items-center justify-between rounded bg-[#F0FDFA] px-1.5 py-1">
                  <span>Daily Check-ins</span>
                  <span className="text-[#0F766E]">Synced</span>
                </li>
                <li className="flex items-center justify-between rounded bg-slate-50 px-1.5 py-1">
                  <span>PT Coordination</span>
                  <span className="text-[#0B2545]">Active</span>
                </li>
                <li className="flex items-center justify-between rounded bg-slate-50 px-1.5 py-1">
                  <span>6 PM Digest</span>
                  <span className="text-[#0F766E]">Ready</span>
                </li>
              </ul>
            </div>
          </Html>
        </group>
      </group>
    </>
  );
};
