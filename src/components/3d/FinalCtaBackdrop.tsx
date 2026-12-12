import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FinalCtaBackdropProps {
  reducedMotion: boolean;
}

export const FinalCtaBackdrop: React.FC<FinalCtaBackdropProps> = ({ reducedMotion }) => {
  const outerRing = useRef<THREE.Mesh>(null);
  const innerRing = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (outerRing.current) {
      outerRing.current.rotation.z += delta * 0.08;
      outerRing.current.rotation.x = Math.sin(Date.now() * 0.0003) * 0.18;
    }
    if (innerRing.current) {
      innerRing.current.rotation.z -= delta * 0.11;
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={1.1} color="#5eead4" />
      <group position={[0, 0, -1.2]}>
        <mesh ref={outerRing}>
          <torusGeometry args={[2.1, 0.015, 10, 64]} />
          <meshBasicMaterial color="#2dd4bf" transparent opacity={0.28} />
        </mesh>
        <mesh ref={innerRing} rotation={[0.4, 0.3, 0]}>
          <torusGeometry args={[1.45, 0.012, 10, 48]} />
          <meshBasicMaterial color="#99f6e4" transparent opacity={0.22} />
        </mesh>
      </group>
    </>
  );
};
