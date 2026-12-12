import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface ScanlineUniforms {
  uScanY: { value: number };
  uScanIntensity: { value: number };
}

/**
 * Injects an animated horizontal clinical teal laser scanline into any standard/physical material
 * via onBeforeCompile while preserving Blender PBR reflections, roughness, and transparency.
 */
export function applyScanlineShader(mat: THREE.Material, uniforms: ScanlineUniforms): void {
  if (mat.userData.__rgScanlineApplied) return;
  mat.userData.__rgScanlineApplied = true;
  mat.customProgramCacheKey = () => 'rg-scanline-v1';

  const prevCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    if (prevCompile) prevCompile(shader, renderer);
    shader.uniforms.uScanY = uniforms.uScanY;
    shader.uniforms.uScanIntensity = uniforms.uScanIntensity;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vRgWorldPos;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vec4 rgWorldPosition = vec4(transformed, 1.0);
         #ifdef USE_INSTANCING
           rgWorldPosition = instanceMatrix * rgWorldPosition;
         #endif
         rgWorldPosition = modelMatrix * rgWorldPosition;
         vRgWorldPos = rgWorldPosition.xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uScanY;
         uniform float uScanIntensity;
         varying vec3 vRgWorldPos;`
      )
      .replace(
        '#include <dithering_fragment>',
        `float rgDist = abs(vRgWorldPos.y - uScanY);
         float rgBand = smoothstep(0.11, 0.0, rgDist);
         float rgCore = smoothstep(0.018, 0.0, rgDist);
         vec3 rgTeal = vec3(0.176, 0.831, 0.749);
         vec3 rgMint = vec3(0.941, 0.992, 0.980);
         gl_FragColor.rgb += (rgTeal * rgBand * 0.65 + rgMint * rgCore * 0.95) * uScanIntensity;
         #include <dithering_fragment>`
      );
  };
  mat.needsUpdate = true;
}

const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const BACKDROP_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uBright;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 p = (vUv - 0.5) * aspect;
    vec2 ptr = uPointer * 0.35 * aspect;

    // Subtle organic wave drift modulated by continuum progress
    float waveA = noise(p * 2.4 + vec2(uTime * 0.07, -uTime * 0.05) + uProgress * 1.8);
    float waveB = noise(p * 4.5 - vec2(uTime * 0.09, uTime * 0.04) - ptr * 0.8);
    float caustic = smoothstep(0.28, 0.88, waveA * 0.62 + waveB * 0.38);

    // Subtle interactive cursor glow & clinical telemetry halo rings
    float ptrDist = length(p - ptr);
    float ptrGlow = exp(-ptrDist * 2.6) * 0.32;

    float centerDist = length(p - vec2(0.18 * (1.0 - uProgress * 0.5), 0.0));
    float radialDepth = exp(-centerDist * 1.45);
    float fineRing = smoothstep(0.012, 0.0, abs(fract(centerDist * 2.2 - uProgress * 0.8) - 0.5)) * 0.08;

    // Dark anatomical environment (#061529 -> #0B2545 -> #0F766E accents)
    vec3 abyss = vec3(0.024, 0.082, 0.161);
    vec3 navy = vec3(0.043, 0.145, 0.271);
    vec3 teal = vec3(0.059, 0.463, 0.431);
    vec3 glowTeal = vec3(0.176, 0.831, 0.749);

    vec3 darkCol = mix(abyss, navy, clamp(radialDepth * 0.85 + vUv.y * 0.28, 0.0, 1.0));
    darkCol += teal * caustic * (0.28 + radialDepth * 0.36);
    darkCol += glowTeal * (ptrGlow * 0.42 + fineRing * (1.0 - uBright));

    // Bright architectural home recovery palette (#F0FDFA -> #F8FAFC)
    vec3 mintWarm = vec3(0.941, 0.992, 0.980);
    vec3 slateLight = vec3(0.973, 0.980, 0.988);
    vec3 sunWash = vec3(0.995, 0.985, 0.955);

    vec3 lightCol = mix(mintWarm, slateLight, smoothstep(0.1, 0.9, vUv.y));
    lightCol = mix(lightCol, sunWash, clamp(radialDepth * 0.45 + caustic * 0.15, 0.0, 0.65));
    lightCol -= vec3(0.03, 0.01, 0.0) * fineRing * uBright * 0.6;

    // Soft vignette on dark scenes, clean luminous edges on light scenes
    float vig = smoothstep(1.35, 0.28, length(p));
    darkCol *= mix(0.68, 1.04, vig);

    vec3 finalCol = mix(darkCol, lightCol, uBright);
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

export const ContinuumBackdrop: React.FC<{
  progressRef: React.MutableRefObject<number>;
  brightRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}> = ({ progressRef, brightRef, reducedMotion }) => {
  const { size, pointer } = useThree();
  const smoothPtr = useRef(new THREE.Vector2(0, 0));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uBright: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(1280, 720) },
    }),
    []
  );

  useFrame((_, delta) => {
    if (!reducedMotion) {
      uniforms.uTime.value += delta;
      smoothPtr.current.x = THREE.MathUtils.damp(smoothPtr.current.x, pointer.x, 4, delta);
      smoothPtr.current.y = THREE.MathUtils.damp(smoothPtr.current.y, pointer.y, 4, delta);
    } else {
      smoothPtr.current.set(0, 0);
    }
    uniforms.uProgress.value = progressRef.current;
    uniforms.uBright.value = brightRef.current;
    uniforms.uPointer.value.copy(smoothPtr.current);
    uniforms.uResolution.value.set(size.width, size.height);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={BACKDROP_VERT}
        fragmentShader={BACKDROP_FRAG}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
};

const PARTICLE_VERT = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uReduced;
  uniform vec2 uPointer;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float t = uTime * (1.0 - uReduced);

    // Gentle orbital float
    pos.y += sin(t * 0.55 + aPhase) * 0.14;
    pos.x += cos(t * 0.35 + aPhase * 1.3) * 0.10;

    // Subtle cursor-responsive displacement field
    vec2 ptrWorld = uPointer * vec2(2.6, 1.5);
    vec2 diff = pos.xy - ptrWorld;
    float dist = length(diff);
    float influence = exp(-dist * 0.95) * (1.0 - uReduced);
    pos.xy += normalize(diff + vec2(0.0001)) * influence * 0.28;
    pos.z += influence * 0.32;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((38.0 * aScale) / max(1.0, -mvPos.z), 2.5, 18.0);
    vAlpha = 0.28 + 0.45 * sin(t * 0.8 + aPhase) * 0.5 + influence * 0.35;
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  uniform float uBright;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.04, d);
    vec3 colDark = vec3(0.369, 0.918, 0.831); // #5eead4 luminous teal
    vec3 colLight = vec3(0.059, 0.463, 0.431); // #0F766E clinical teal
    vec3 col = mix(colDark, colLight, uBright);
    gl_FragColor = vec4(col, soft * vAlpha * mix(0.72, 0.35, uBright));
  }
`;

export const CursorResponsiveParticles: React.FC<{
  count?: number;
  spread?: number;
  brightRef?: React.MutableRefObject<number>;
  reducedMotion: boolean;
}> = ({ count = 56, spread = 6.5, brightRef, reducedMotion }) => {
  const { pointer } = useThree();
  const smoothPtr = useRef(new THREE.Vector2(0, 0));

  const { positions, scales, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count);
      const angle = i * 2.39996;
      const r = (0.35 + 0.65 * Math.sqrt(t)) * (spread * 0.5);
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = ((i % 9) - 4) * (spread / 10);
      pos[i * 3 + 2] = Math.sin(angle) * r * 0.55 - 0.6;
      sc[i] = 0.7 + (i % 5) * 0.25;
      ph[i] = i * 0.73;
    }
    return { positions: pos, scales: sc, phases: ph };
  }, [count, spread]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReduced: { value: reducedMotion ? 1 : 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uBright: { value: 0 },
    }),
    [reducedMotion]
  );

  useFrame((_, delta) => {
    if (!reducedMotion) {
      uniforms.uTime.value += delta;
      smoothPtr.current.x = THREE.MathUtils.damp(smoothPtr.current.x, pointer.x, 4.5, delta);
      smoothPtr.current.y = THREE.MathUtils.damp(smoothPtr.current.y, pointer.y, 4.5, delta);
    }
    uniforms.uReduced.value = reducedMotion ? 1 : 0;
    uniforms.uPointer.value.copy(smoothPtr.current);
    uniforms.uBright.value = brightRef ? brightRef.current : 0;
  });

  useEffect(() => {
    return () => {
      // Geometry buffer cleanup is handled by R3F on unmount
    };
  }, []);

  return (
    <points renderOrder={-50}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aScale" count={count} array={scales} itemSize={1} />
        <bufferAttribute attach="attributes-aPhase" count={count} array={phases} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={PARTICLE_VERT}
        fragmentShader={PARTICLE_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
