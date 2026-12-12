import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ClinicalLighting, SubtleParticles } from './SceneShell';

export type CareNodeId = 'patient' | 'hospital' | 'physio' | 'family';

export const CARE_NODES: Array<{
  id: CareNodeId;
  label: string;
  role: string;
  pos: [number, number, number];
  color: string;
  summary: string;
}> = [
  {
    id: 'patient',
    label: 'Patient & Caregiver',
    role: 'Bedside QR Layer',
    pos: [0, 0.15, 0.2],
    color: '#2DD4BF',
    summary: 'Zero-login bedside QR logs daily exercises, walking minutes, pain, and swelling in under 45 seconds.',
  },
  {
    id: 'hospital',
    label: 'Hospital Surgical Team',
    role: 'Discharge Anchor',
    pos: [-1.55, 0.72, -0.35],
    color: '#60A5FA',
    summary: 'Anchors the 90-day protocol at discharge with pre-configured Red/Amber/Green clinical escalation rules.',
  },
  {
    id: 'physio',
    label: 'Physiotherapist',
    role: 'Mobility & ROM',
    pos: [1.55, 0.62, -0.25],
    color: '#14B8A6',
    summary: 'Tracks range-of-motion adherence, resolves Amber/Red flags, and updates prescribed exercises remotely.',
  },
  {
    id: 'family',
    label: 'Remote Family',
    role: '6:00 PM Digest',
    pos: [0.05, -0.95, 0.45],
    color: '#34D399',
    summary: 'Receives structured daily recovery rings, milestone charts, and a simulated 6:00 PM WhatsApp summary.',
  },
];

interface CareNetworkSceneProps {
  progressRef: React.MutableRefObject<number>;
  activeNode: CareNodeId;
  onSelectNode: (id: CareNodeId) => void;
  isMobile: boolean;
  reducedMotion: boolean;
  standaloneCamera?: boolean;
  standaloneLighting?: boolean;
  labelRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
}

export const CareNetworkScene: React.FC<CareNetworkSceneProps> = ({
  progressRef,
  activeNode,
  onSelectNode,
  isMobile,
  reducedMotion,
  standaloneCamera = true,
  standaloneLighting = true,
  labelRefs,
}) => {
  const networkRef = useRef<THREE.Group>(null);
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const nodeRefs = useRef<Record<string, THREE.Group | null>>({});
  const { camera, size } = useThree();
  const projVec = useMemo(() => new THREE.Vector3(), []);

  const connections = useMemo(() => {
    const pairs: Array<[number, number]> = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [2, 3],
    ];
    return pairs.map(([aIdx, bIdx]) => {
      const a = new THREE.Vector3(...CARE_NODES[aIdx].pos);
      const b = new THREE.Vector3(...CARE_NODES[bIdx].pos);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.z += 0.35;
      mid.y += 0.14;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const geo = new THREE.TubeGeometry(curve, isMobile ? 20 : 36, 0.016, 8, false);
      return { aId: CARE_NODES[aIdx].id, bId: CARE_NODES[bIdx].id, curve, geo };
    });
  }, [isMobile]);

  const mats = useMemo(() => {
    return {
      lineBase: new THREE.MeshBasicMaterial({ color: '#14b8a6', transparent: true, opacity: 0.35 }),
      lineActive: new THREE.MeshBasicMaterial({ color: '#5eead4', transparent: true, opacity: 0.9 }),
      pulse: new THREE.MeshBasicMaterial({ color: '#99f6e4' }),
      ring: new THREE.MeshBasicMaterial({ color: '#2dd4bf', transparent: true, opacity: 0.25 }),
    };
  }, []);

  useEffect(() => {
    return () => {
      connections.forEach((c) => c.geo.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [connections, mats]);

  useFrame((state, delta) => {
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const t = state.clock.elapsedTime;
    const damp = (cur: number, target: number) =>
      reducedMotion ? target : THREE.MathUtils.damp(cur, target, 5, delta);

    if (networkRef.current) {
      const mouseX = reducedMotion ? 0 : state.pointer.x * 0.18;
      const mouseY = reducedMotion ? 0 : state.pointer.y * 0.1;
      networkRef.current.rotation.y = damp(networkRef.current.rotation.y, -0.18 + p * 0.36 + mouseX);
      networkRef.current.rotation.x = damp(networkRef.current.rotation.x, 0.06 - mouseY);
    }

    if (standaloneCamera) {
      camera.position.z = damp(camera.position.z, THREE.MathUtils.lerp(4.6, 3.95, p));
      camera.lookAt(0, 0, 0);
    }

    // Animate traveling pulses along curved spatial connections
    connections.forEach((conn, idx) => {
      const pulse = pulseRefs.current[idx];
      if (!pulse) return;
      const u = reducedMotion ? 0.5 : (t * 0.36 + idx * 0.21) % 1;
      conn.curve.getPoint(u, pulse.position);
    });

    // Update 2D projected coordinates for crisp DOM node badges
    CARE_NODES.forEach((node) => {
      const group = nodeRefs.current[node.id];
      const el = labelRefs.current[node.id];
      if (!group || !el) return;
      group.getWorldPosition(projVec);
      projVec.project(camera);
      const x = (projVec.x * 0.5 + 0.5) * size.width;
      const y = (-projVec.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -140%)`;
      el.style.opacity = projVec.z < 1 ? '1' : '0';
    });
  });

  return (
    <>
      {standaloneLighting && (
        <>
          <ClinicalLighting dark isMobile={isMobile} />
          <SubtleParticles count={isMobile ? 16 : 36} spread={6} reducedMotion={reducedMotion} />
        </>
      )}

      <group ref={networkRef} scale={isMobile ? 0.78 : 1}>
        {/* Orbital spatial halo */}
        <mesh material={mats.ring} rotation={[Math.PI / 2.4, 0.15, 0]}>
          <torusGeometry args={[1.65, 0.008, 8, isMobile ? 36 : 64]} />
        </mesh>

        {/* Curved spatial connections + traveling telemetry pulses */}
        {connections.map((conn, idx) => {
          const highlighted = conn.aId === activeNode || conn.bId === activeNode;
          return (
            <React.Fragment key={`${conn.aId}-${conn.bId}`}>
              <mesh geometry={conn.geo} material={highlighted ? mats.lineActive : mats.lineBase} />
              <mesh
                ref={(el) => {
                  pulseRefs.current[idx] = el;
                }}
                material={mats.pulse}
              >
                <sphereGeometry args={[highlighted ? 0.042 : 0.028, 10, 10]} />
              </mesh>
            </React.Fragment>
          );
        })}

        {/* Stakeholder 3D Spatial Nodes */}
        {CARE_NODES.map((node) => {
          const isSelected = activeNode === node.id;
          return (
            <group
              key={node.id}
              ref={(el) => {
                nodeRefs.current[node.id] = el;
              }}
              position={node.pos}
              onClick={(e) => {
                e.stopPropagation();
                onSelectNode(node.id);
              }}
            >
              <mesh scale={isSelected ? 1.25 : 1}>
                <sphereGeometry args={[node.id === 'patient' ? 0.2 : 0.145, 24, 24]} />
                <meshPhysicalMaterial
                  color={node.color}
                  emissive={node.color}
                  emissiveIntensity={isSelected ? 0.55 : 0.25}
                  roughness={0.2}
                  metalness={0.2}
                  clearcoat={0.7}
                />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.24, 0.27, 32]} />
                <meshBasicMaterial
                  color={node.color}
                  transparent
                  opacity={isSelected ? 0.85 : 0.28}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </>
  );
};
