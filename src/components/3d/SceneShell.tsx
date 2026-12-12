import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface DeviceProfile {
  isMobile: boolean;
  reducedMotion: boolean;
  webglSupported: boolean;
}

let cachedWebGL: boolean | null = null;
function detectWebGL(): boolean {
  if (cachedWebGL !== null) return cachedWebGL;
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    cachedWebGL = Boolean(gl);
  } catch {
    cachedWebGL = false;
  }
  return cachedWebGL;
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(() => ({
    isMobile: typeof window !== 'undefined' ? window.innerWidth < 768 : false,
    reducedMotion:
      typeof window !== 'undefined'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false,
    webglSupported: detectWebGL(),
  }));

  useEffect(() => {
    const mobileMQ = window.matchMedia('(max-width: 767px)');
    const motionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setProfile({
        isMobile: mobileMQ.matches,
        reducedMotion: motionMQ.matches,
        webglSupported: detectWebGL(),
      });
    };
    update();
    mobileMQ.addEventListener('change', update);
    motionMQ.addEventListener('change', update);
    return () => {
      mobileMQ.removeEventListener('change', update);
      motionMQ.removeEventListener('change', update);
    };
  }, []);

  return profile;
}

export interface ModelManifest {
  generated: boolean;
  models: Record<string, { desktop: string; mobile: string }>;
}

let manifestPromise: Promise<ModelManifest | null> | null = null;
export function getModelManifest(): Promise<ModelManifest | null> {
  if (!manifestPromise) {
    manifestPromise = fetch('/models/manifest.json')
      .then((res) => (res.ok ? (res.json() as Promise<ModelManifest>) : null))
      .catch(() => null);
  }
  return manifestPromise;
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Procedural Studio IBL using Three.js RoomEnvironment + PMREMGenerator.
 */
export const StudioEnvironment: React.FC<{ intensity?: number }> = ({ intensity = 0.65 }) => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const rt = pmrem.fromScene(room, 0.04);
    scene.environment = rt.texture;
    if ('environmentIntensity' in scene) {
      (scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity = intensity;
    }
    return () => {
      scene.environment = null;
      rt.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity]);

  return null;
};

export const ClinicalLighting: React.FC<{
  dark?: boolean;
  isMobile?: boolean;
}> = ({ dark = true, isMobile = false }) => (
  <>
    <StudioEnvironment intensity={dark ? (isMobile ? 0.48 : 0.68) : isMobile ? 0.55 : 0.78} />
    <hemisphereLight
      intensity={dark ? 0.5 : 0.68}
      color={dark ? '#e0f2fe' : '#ffffff'}
      groundColor={dark ? '#0B2545' : '#cbd5e1'}
    />
    <directionalLight
      position={[4.5, 6.5, 5.5]}
      intensity={dark ? 1.55 : 1.3}
      color="#ffffff"
      castShadow={false}
    />
    <directionalLight
      position={[-4.5, 2.5, -3.5]}
      intensity={dark ? 1.45 : 0.9}
      color="#2DD4BF"
    />
    {!isMobile && (
      <pointLight
        position={[0.5, -2.5, 3.2]}
        intensity={dark ? 0.95 : 0.5}
        distance={14}
        color="#0F766E"
      />
    )}
  </>
);

export const SoftContactShadow: React.FC<{
  position?: [number, number, number];
  scale?: [number, number, number];
  opacity?: number;
}> = ({ position = [0, -1.25, 0], scale = [1.8, 1.8, 1], opacity = 0.28 }) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
      g.addColorStop(0, 'rgba(11, 37, 69, 0.78)');
      g.addColorStop(0.45, 'rgba(11, 37, 69, 0.28)');
      g.addColorStop(1, 'rgba(11, 37, 69, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={scale}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
};

export const SubtleParticles: React.FC<{
  count?: number;
  spread?: number;
  reducedMotion?: boolean;
  color?: string;
}> = ({ count = 42, spread = 6, reducedMotion = false, color = '#5eead4' }) => {
  const ref = useRef<THREE.Points>(null);

  const { positions, texture } = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count);
      const angle = i * 2.39996;
      const radius = (0.35 + 0.65 * Math.sqrt(t)) * (spread * 0.5);
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = ((i % 7) - 3) * (spread / 7);
      arr[i * 3 + 2] = Math.sin(angle) * radius * 0.65 - 0.5;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.4, 'rgba(255,255,255,0.45)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 32);
    }
    const tex = new THREE.CanvasTexture(canvas);
    return { positions: arr, texture: tex };
  }, [count, spread]);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((_, delta) => {
    if (reducedMotion || !ref.current) return;
    ref.current.rotation.y += delta * 0.035;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.075}
        map={texture}
        color={color}
        transparent
        opacity={0.46}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

/** Build a rounded beveled 3D panel geometry without pulling external drei/three-stdlib helpers */
export function createRoundedPanelGeometry(width: number, height: number, radius: number, depth: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  geo.center();
  return geo;
}

interface SceneViewportProps {
  ariaLabel: string;
  className?: string;
  cameraPosition?: [number, number, number];
  fov?: number;
  fallback: React.ReactNode;
  children: React.ReactNode;
  eager?: boolean;
  overlay?: React.ReactNode;
}

export const SceneViewport: React.FC<SceneViewportProps> = ({
  ariaLabel,
  className = 'h-full w-full',
  cameraPosition = [0, 0.1, 4.1],
  fov = 38,
  fallback,
  children,
  eager = false,
  overlay,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isMobile, webglSupported } = useDeviceProfile();
  const [inView, setInView] = useState(eager);
  const [isActive, setIsActive] = useState(eager);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mountObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          mountObserver.disconnect();
        }
      },
      { rootMargin: '260px 0px' }
    );
    if (!eager) mountObserver.observe(el);

    const activeObserver = new IntersectionObserver(
      (entries) => {
        setIsActive(entries.some((e) => e.isIntersecting));
      },
      { rootMargin: '80px 0px' }
    );
    activeObserver.observe(el);

    return () => {
      mountObserver.disconnect();
      activeObserver.disconnect();
    };
  }, [eager]);

  if (!webglSupported) {
    return (
      <div ref={containerRef} className={`relative ${className}`} role="img" aria-label={ariaLabel}>
        {fallback}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative ${className}`} role="img" aria-label={ariaLabel}>
      {!inView ? (
        fallback
      ) : (
        <WebGLErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <Canvas
              frameloop={isActive ? 'always' : 'demand'}
              dpr={isMobile ? [1, 1.35] : [1, 2]}
              camera={{ position: cameraPosition, fov, near: 0.1, far: 50 }}
              gl={{
                antialias: !isMobile,
                alpha: true,
                powerPreference: 'high-performance',
              }}
              onCreated={({ gl }) => {
                gl.toneMapping = THREE.ACESFilmicToneMapping;
                gl.toneMappingExposure = 1.08;
              }}
            >
              {children}
            </Canvas>
            {overlay}
          </Suspense>
        </WebGLErrorBoundary>
      )}
    </div>
  );
};
