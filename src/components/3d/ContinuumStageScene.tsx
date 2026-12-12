import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioEnvironment } from './SceneShell';
import { ContinuumBackdrop, CursorResponsiveParticles } from './ContinuumShaders';
import {
  AnatomyLayer,
  HERO_KNEE_LABELS,
  KneeJointScene,
  KneeSceneMode,
} from './KneeJointModel';
import { PhysiotherapyLegScene } from './PhysiotherapyLegScene';
import { CareNetworkScene, CareNodeId } from './CareNetworkScene';
import { ClinicalDashboard3D } from './ClinicalDashboard3D';
import { PatientRecoveryScene } from './PatientRecoveryScene';

export interface ContinuumStageProps {
  storyProgressRef: React.MutableRefObject<number>;
  activeChapter: number;
  isMobile: boolean;
  reducedMotion: boolean;
  anatomyLayer: AnatomyLayer;
  surgeryOverrideProgress: number | null;
  manualRomDeg: number | null;
  activeCareNode: CareNodeId;
  onSelectCareNode: (id: CareNodeId) => void;
  adherencePct: number;
  homeStageOverride: number | null;
  kneeLabelRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
  romBadgeRef: React.MutableRefObject<HTMLDivElement | null>;
  romTextRef: React.MutableRefObject<HTMLSpanElement | null>;
  careLabelRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
}

function bandProgress(p: number, start: number, end: number): number {
  if (end <= start) return 0;
  return THREE.MathUtils.clamp((p - start) / (end - start), 0, 1);
}

/**
 * Dynamic studio + key/rim lighting that smoothly morphs from dark surgical theater
 * to luminous warm architectural morning light during Chapter 6 (Home Recovery).
 */
const ContinuumLighting: React.FC<{
  brightRef: React.MutableRefObject<number>;
  isMobile: boolean;
}> = ({ brightRef, isMobile }) => {
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const darkGround = useMemo(() => new THREE.Color('#0B2545'), []);
  const lightGround = useMemo(() => new THREE.Color('#cbd5e1'), []);
  const darkSky = useMemo(() => new THREE.Color('#dff6ff'), []);
  const lightSky = useMemo(() => new THREE.Color('#ffffff'), []);

  useFrame(() => {
    const b = brightRef.current;
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(0.55, 0.85, b);
      hemiRef.current.color.copy(darkSky).lerp(lightSky, b);
      hemiRef.current.groundColor.copy(darkGround).lerp(lightGround, b);
    }
    if (rimRef.current) {
      rimRef.current.intensity = THREE.MathUtils.lerp(1.55, 0.85, b);
    }
  });

  return (
    <>
      <StudioEnvironment intensity={isMobile ? 0.52 : 0.72} />
      <hemisphereLight ref={hemiRef} intensity={0.55} color="#dff6ff" groundColor="#0B2545" />
      <directionalLight position={[4.5, 6.5, 5.5]} intensity={1.45} color="#ffffff" />
      <directionalLight ref={rimRef} position={[-4.5, 2.5, -3.5]} intensity={1.55} color="#2DD4BF" />
      {!isMobile && (
        <pointLight position={[0.4, -2.2, 3.2]} intensity={0.9} distance={14} color="#0F766E" />
      )}
    </>
  );
};

export const ContinuumStageScene: React.FC<ContinuumStageProps> = ({
  storyProgressRef,
  activeChapter,
  isMobile,
  reducedMotion,
  anatomyLayer,
  surgeryOverrideProgress,
  manualRomDeg,
  activeCareNode,
  onSelectCareNode,
  adherencePct,
  homeStageOverride,
  kneeLabelRefs,
  romBadgeRef,
  romTextRef,
  careLabelRefs,
}) => {
  const { camera } = useThree();
  const brightRef = useRef(0);

  // Per-chapter normalized [0..1] progress refs updated every frame without React re-renders
  const kneeSubRef = useRef(0);
  const physioSubRef = useRef(0);
  const careSubRef = useRef(0);
  const dashSubRef = useRef(0);
  const homeSubRef = useRef(0);

  // Stage transition container groups for seamless spatial crane handoffs
  const kneeGroupRef = useRef<THREE.Group>(null);
  const physioGroupRef = useRef<THREE.Group>(null);
  const careGroupRef = useRef<THREE.Group>(null);
  const dashGroupRef = useRef<THREE.Group>(null);
  const homeGroupRef = useRef<THREE.Group>(null);

  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(storyProgressRef.current, 0, 1);

    // Chapter timeline breakpoints along p [0..1]
    // 0.00–0.14: Hero
    // 0.14–0.28: Anatomical Exploration
    // 0.28–0.44: Orthopedic Surgery
    // 0.44–0.60: Physiotherapy
    // 0.60–0.74: Connected Care
    // 0.74–0.87: Clinical Monitoring
    // 0.87–1.00: Home Recovery
    const heroT = bandProgress(p, 0.0, 0.14);
    const anatT = bandProgress(p, 0.14, 0.28);
    const surgT = bandProgress(p, 0.28, 0.44);
    const physT = bandProgress(p, 0.44, 0.6);
    const careT = bandProgress(p, 0.6, 0.74);
    const dashT = bandProgress(p, 0.74, 0.87);
    const homeT = bandProgress(p, 0.87, 1.0);

    // Drive sub-scene progress refs cleanly
    kneeSubRef.current =
      p < 0.14 ? heroT : p < 0.28 ? anatT : surgT;
    physioSubRef.current = physT;
    careSubRef.current = careT;
    dashSubRef.current = dashT;
    homeSubRef.current = homeT;

    // Bright environment transition factor (0 = dark anatomical studio -> 1 = sunlit home recovery)
    const targetBright = THREE.MathUtils.smoothstep(p, 0.81, 0.91);
    brightRef.current = reducedMotion
      ? targetBright
      : THREE.MathUtils.damp(brightRef.current, targetBright, 6, delta);

    const damp = (cur: number, target: number, lambda = 6) =>
      reducedMotion ? target : THREE.MathUtils.damp(cur, target, lambda, delta);

    // Subtle pointer camera parallax across desktop continuum
    const ptrX = reducedMotion || isMobile ? 0 : state.pointer.x * 0.2;
    const ptrY = reducedMotion || isMobile ? 0 : state.pointer.y * 0.11;

    // Desktop frames models slightly toward the right stage so left-hand copy stays open
    const stageBiasX = isMobile ? 0 : -0.68;

    // Continuous unified camera flight across all 7 chapters
    let camX = stageBiasX;
    let camY = 0.15;
    let camZ = isMobile ? 5.1 : 4.25;
    let lookX = stageBiasX;
    let lookY = 0.02;

    if (p < 0.14) {
      camX = stageBiasX + THREE.MathUtils.lerp(0.18, -0.05, heroT);
      camY = THREE.MathUtils.lerp(isMobile ? 0.04 : 0.24, 0.08, heroT);
      camZ = (isMobile ? 5.45 : 4.35) - heroT * 0.85;
      lookY = THREE.MathUtils.lerp(isMobile ? -0.18 : 0.06, 0.02, heroT);
    } else if (p < 0.28) {
      camX = stageBiasX + THREE.MathUtils.lerp(-0.05, 0.22, anatT);
      camY = THREE.MathUtils.lerp(0.08, 0.04, anatT);
      camZ = (isMobile ? 4.45 : 3.45) - Math.sin(anatT * Math.PI) * 0.35;
      lookY = 0.02;
    } else if (p < 0.44) {
      const explodePull = Math.sin(Math.min(1, surgT * 1.15) * Math.PI) * 0.55;
      camX = stageBiasX + Math.sin(surgT * Math.PI) * 0.36;
      camY = THREE.MathUtils.lerp(0.06, 0.12, surgT);
      camZ = (isMobile ? 4.95 : 4.05) + explodePull - surgT * 0.45;
      lookY = 0.02;
    } else if (p < 0.6) {
      camX = stageBiasX + THREE.MathUtils.lerp(-0.18, 0.25, physT);
      camY = THREE.MathUtils.lerp(0.1, -0.02, physT);
      camZ = (isMobile ? 4.75 : 3.72) - physT * 0.3;
      lookY = 0.04;
    } else if (p < 0.74) {
      const careBiasX = isMobile ? 0 : -0.46;
      camX = careBiasX + THREE.MathUtils.lerp(-0.1, 0.1, careT);
      camY = 0.12;
      camZ = (isMobile ? 5.65 : 5.05) - careT * 0.4;
      lookX = careBiasX;
      lookY = 0.04;
    } else if (p < 0.87) {
      camX = stageBiasX + THREE.MathUtils.lerp(0.1, -0.1, dashT);
      camY = THREE.MathUtils.lerp(0.12, 0.08, dashT);
      camZ = (isMobile ? 5.25 : 4.4) - dashT * 0.35;
      lookY = 0.02;
    } else {
      const effHomeP = homeStageOverride !== null ? homeStageOverride : homeT;
      const trackX = THREE.MathUtils.lerp(-1.25, 1.15, Math.min(1, effHomeP / 0.92));
      const homeBiasX = isMobile ? 0 : -0.78;
      camX = homeBiasX + trackX * 0.42;
      camY = THREE.MathUtils.lerp(1.06, 0.96, effHomeP);
      camZ = (isMobile ? 5.75 : 4.95) - effHomeP * 0.32;
      lookX = homeBiasX + trackX * 0.32;
      lookY = 0.72;
    }

    camera.position.x = damp(camera.position.x, camX + ptrX, 5.5);
    camera.position.y = damp(camera.position.y, camY + ptrY, 5.5);
    camera.position.z = damp(camera.position.z, camZ, 5.5);
    lookTarget.x = damp(lookTarget.x, lookX, 5.5);
    lookTarget.y = damp(lookTarget.y, lookY, 5.5);
    lookTarget.z = 0;
    camera.lookAt(lookTarget);

    // Smooth vertical crane entrances/exits between progressive mounted chapters
    if (kneeGroupRef.current) {
      const exitT = bandProgress(p, 0.41, 0.48);
      kneeGroupRef.current.position.y = damp(kneeGroupRef.current.position.y, exitT * 3.8, 7);
      kneeGroupRef.current.scale.setScalar(damp(kneeGroupRef.current.scale.x, 1 - exitT * 0.4, 7));
    }
    if (physioGroupRef.current) {
      const inT = bandProgress(p, 0.41, 0.47);
      const outT = bandProgress(p, 0.58, 0.64);
      const yPos = (1 - inT) * -3.6 + outT * 3.6;
      physioGroupRef.current.position.y = damp(physioGroupRef.current.position.y, yPos, 7);
      physioGroupRef.current.visible = inT > 0.01 && outT < 0.99;
    }
    if (careGroupRef.current) {
      const inT = bandProgress(p, 0.57, 0.63);
      const outT = bandProgress(p, 0.72, 0.78);
      const yPos = (1 - inT) * -3.6 + outT * 3.6;
      careGroupRef.current.position.y = damp(careGroupRef.current.position.y, yPos, 7);
      careGroupRef.current.visible = inT > 0.01 && outT < 0.99;
    }
    if (dashGroupRef.current) {
      const inT = bandProgress(p, 0.71, 0.77);
      const outT = bandProgress(p, 0.85, 0.9);
      const yPos = (1 - inT) * -3.6 + outT * 3.6;
      dashGroupRef.current.position.y = damp(dashGroupRef.current.position.y, yPos, 7);
      dashGroupRef.current.visible = inT > 0.01 && outT < 0.99;
    }
    if (homeGroupRef.current) {
      const inT = bandProgress(p, 0.84, 0.9);
      const yPos = (1 - inT) * -3.4;
      homeGroupRef.current.position.y = damp(homeGroupRef.current.position.y, yPos, 7);
      homeGroupRef.current.visible = inT > 0.01;
    }
  });

  const kneeMode: KneeSceneMode =
    activeChapter >= 2 ? 'surgery' : activeChapter === 1 ? 'problem' : 'hero';

  return (
    <>
      <ContinuumBackdrop
        progressRef={storyProgressRef}
        brightRef={brightRef}
        reducedMotion={reducedMotion}
      />
      <CursorResponsiveParticles
        count={isMobile ? 20 : 62}
        spread={7}
        brightRef={brightRef}
        reducedMotion={reducedMotion}
      />
      <ContinuumLighting brightRef={brightRef} isMobile={isMobile} />

      {/* Progressive GLB Chapter 0-2: Anatomical Knee + Layer Inspector + Exploded Implant */}
      {activeChapter <= 3 && (
        <group ref={kneeGroupRef}>
          <KneeJointScene
            mode={kneeMode}
            progressRef={kneeSubRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            anatomyLayer={anatomyLayer}
            surgeryOverrideProgress={surgeryOverrideProgress}
            showScanline={activeChapter >= 1}
            standaloneCamera={false}
            standaloneLighting={false}
            labelRefs={activeChapter <= 1 ? kneeLabelRefs : undefined}
          />
        </group>
      )}

      {/* Progressive GLB Chapter 3: Rigged Lower Limb Physiotherapy (0°–120°) */}
      {activeChapter >= 2 && activeChapter <= 4 && (
        <group ref={physioGroupRef} position={[0, -3.6, 0]}>
          <PhysiotherapyLegScene
            progressRef={physioSubRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            manualRomDeg={manualRomDeg}
            standaloneCamera={false}
            standaloneLighting={false}
            romBadgeRef={romBadgeRef}
            romTextRef={romTextRef}
          />
        </group>
      )}

      {/* Chapter 4: Spatial Connected Care Constellation */}
      {activeChapter >= 3 && activeChapter <= 5 && (
        <group ref={careGroupRef} position={[0, -3.6, 0]}>
          <CareNetworkScene
            progressRef={careSubRef}
            activeNode={activeCareNode}
            onSelectNode={onSelectCareNode}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            standaloneCamera={false}
            standaloneLighting={false}
            labelRefs={careLabelRefs}
          />
        </group>
      )}

      {/* Chapter 5: Floating 3D Clinical Monitoring Space */}
      {activeChapter >= 4 && activeChapter <= 6 && (
        <group ref={dashGroupRef} position={[0, -3.6, 0]}>
          <ClinicalDashboard3D
            progressRef={dashSubRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            adherencePct={adherencePct}
            standaloneCamera={false}
            standaloneLighting={false}
          />
        </group>
      )}

      {/* Progressive GLB Chapter 6: Bright Architectural Home Recovery */}
      {activeChapter >= 5 && (
        <group ref={homeGroupRef} position={[0, -3.4, 0]}>
          <PatientRecoveryScene
            progressRef={homeSubRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            stageOverrideProgress={homeStageOverride}
            standaloneCamera={false}
            standaloneLighting={false}
          />
        </group>
      )}
    </>
  );
};

export { HERO_KNEE_LABELS };
