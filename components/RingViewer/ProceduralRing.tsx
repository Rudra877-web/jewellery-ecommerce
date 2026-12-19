'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

// ============================================================================
// FRAMING CONSTANTS (shared across ProceduralRing, GlbRingModel & RingViewer)
// ============================================================================
export const RING_SCALE = 1.0; // Base uniform scale (occupies ~60% desktop viewport height)
export const RING_POSITION_Y = -0.22; // Shifts ring center slightly below mid (~55% from top)
export const CAMERA_Z = 7.75; // Initial camera distance from ring center
export const CAMERA_FOV = 32; // Perspective field of view in degrees (30-35 editorial range)
export const INITIAL_ROTATION_Y = 0.52; // ~30 deg 3/4 front angle on initial load
export const ZOOM_END = 6.15; // Clamped closest camera Z at 100% scroll progress

// Local bounding height of ring geometry when centered at (0, 0, 0): spans [-1.33, +1.33]
export const RING_BASE_HEIGHT = 2.66;
export const RING_BASE_WIDTH = 2.3;
// Geometry vertical midpoint offset so rotating pivot is exact ring center (not base offset)
const GEOMETRY_CENTER_OFFSET_Y = -0.18;

/**
 * Computes responsive ring scale from the canvas container size (width x height),
 * keeping ring ~60% height on desktop, ~45% height on mobile, and never cropped laterally.
 */
export function getResponsiveRingScale(containerWidth: number, containerHeight: number): number {
  const safeW = Math.max(1, containerWidth);
  const safeH = Math.max(1, containerHeight);
  const aspect = safeW / safeH;
  const visibleHeightAtRest = 2 * CAMERA_Z * Math.tan((CAMERA_FOV * Math.PI) / 360);
  const visibleWidthAtRest = visibleHeightAtRest * aspect;

  if (safeW < 768 || aspect < 0.9) {
    // Portrait / Mobile: target ~45% height while fitting comfortably within 78% width
    const targetByHeight = (visibleHeightAtRest * 0.45) / RING_BASE_HEIGHT;
    const maxByWidth = (visibleWidthAtRest * 0.78) / RING_BASE_WIDTH;
    return THREE.MathUtils.clamp(Math.min(targetByHeight, maxByWidth), 0.48, 0.82) * RING_SCALE;
  }

  // Landscape / Desktop: target ~59% height while guarding ultra-narrow windows
  const maxByWidth = (visibleWidthAtRest * 0.72) / RING_BASE_WIDTH;
  return THREE.MathUtils.clamp(Math.min(RING_SCALE, maxByWidth), 0.65, 1.05);
}

interface ProceduralRingSceneProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion?: boolean;
  isMobile?: boolean;
}

/**
 * Procedural 18K gold + brilliant-cut diamond solitaire ring centered upright on its own pivot.
 * Rotates strictly around vertical Y-axis so the diamond always stays on top.
 */
export default function ProceduralRingScene({
  progressRef,
  reducedMotion = false,
  isMobile = false,
}: ProceduralRingSceneProps) {
  const ringGroupRef = useRef<THREE.Group>(null);
  const smoothProgressRef = useRef(0);
  const size = useThree((state) => state.size);

  const effectiveScale = useMemo(
    () => getResponsiveRingScale(size.width, size.height),
    [size.width, size.height]
  );

  // Bottom edge of the gold band in world space so reflective floor sits directly beneath it
  const floorY = RING_POSITION_Y - (RING_BASE_HEIGHT * 0.5) * effectiveScale - 0.02;

  const shoulderPaveAngles = useMemo(
    () => [-0.46, -0.36, -0.26, 0.26, 0.36, 0.46],
    []
  );

  const prongAngles = useMemo(
    () => [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75],
    []
  );

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const target = THREE.MathUtils.clamp(progressRef.current, 0, 1);

    smoothProgressRef.current = THREE.MathUtils.lerp(
      smoothProgressRef.current,
      target,
      reducedMotion ? 1 : 1 - Math.exp(-8 * clampedDelta)
    );

    const p = THREE.MathUtils.clamp(smoothProgressRef.current, 0, 1);
    const elapsed = state.clock.elapsedTime;

    if (ringGroupRef.current) {
      const idleMicroYaw = reducedMotion ? 0 : Math.sin(elapsed * 0.5) * 0.08 * (1 - p);

      // Rotate strictly around vertical Y-axis from slight 3/4 front angle through full 360°
      ringGroupRef.current.rotation.y = INITIAL_ROTATION_Y + p * Math.PI * 2 + idleMicroYaw;
      ringGroupRef.current.rotation.x = 0;
      ringGroupRef.current.rotation.z = 0;
    }

    // Clamped zoom toward diamond crown while keeping full ring framed without clipping
    const clampedZoomZ = THREE.MathUtils.clamp(
      THREE.MathUtils.lerp(CAMERA_Z, ZOOM_END, p),
      ZOOM_END,
      CAMERA_Z
    );
    const targetCamY = THREE.MathUtils.lerp(0.42, 0.32, p);
    const lookAtY = THREE.MathUtils.lerp(RING_POSITION_Y, RING_POSITION_Y + 0.16, p);

    state.camera.position.x = 0;
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      clampedZoomZ,
      1 - Math.exp(-6 * clampedDelta)
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetCamY,
      1 - Math.exp(-6 * clampedDelta)
    );
    state.camera.lookAt(0, lookAtY, 0);
  });

  return (
    <>
      <color attach="background" args={['#0a0a0a']} />
      <fog attach="fog" args={['#0a0a0a', 10, 22]} />

      {/* Warm studio lighting angled to reveal gold sheen & diamond fire */}
      <ambientLight intensity={0.38} color="#f1dcd0" />
      <spotLight
        position={[4.5, 7, 5]}
        angle={0.4}
        penumbra={0.85}
        intensity={4.5}
        color="#fff6e8"
        castShadow={!isMobile}
      />
      <spotLight position={[-5, 4.5, -3.5]} angle={0.5} penumbra={1} intensity={2.8} color="#c9a45c" />
      <pointLight position={[0, 3.2, 4.2]} intensity={1.9} color="#ffffff" />

      {/* Procedural Studio Softbox Environment (zero external network fetches) */}
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={4.5}
            color="#fff8ef"
            scale={[6, 2, 1]}
            position={[0, 4, -2]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={3}
            color="#c9a45c"
            scale={[4, 1.5, 1]}
            position={[-4, 2, 2]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#f1dcd0"
            scale={3.5}
            position={[3.5, 3, 2]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#ffffff"
            scale={[8, 0.45, 1]}
            position={[0, 1.5, 4]}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>

      {/* Ring Pivot Centered at (0, RING_POSITION_Y, 0) */}
      <group
        ref={ringGroupRef}
        position={[0, RING_POSITION_Y, 0]}
        scale={effectiveScale}
      >
        {/* Offset internal geometry so its visual bounding center aligns with (0, 0, 0) */}
        <group position={[0, GEOMETRY_CENTER_OFFSET_Y, 0]}>
          {/* Upright 18K Gold Comfort-Fit Band */}
          <mesh castShadow receiveShadow>
            <torusGeometry args={[1.02, 0.13, 42, 128]} />
            <meshPhysicalMaterial
              color="#d8b267"
              metalness={0.98}
              roughness={0.13}
              clearcoat={0.55}
              clearcoatRoughness={0.08}
              envMapIntensity={1.9}
            />
          </mesh>

          {/* Subtle Inner Comfort Rim */}
          <mesh>
            <torusGeometry args={[0.915, 0.025, 20, 96]} />
            <meshStandardMaterial color="#e5c782" metalness={0.96} roughness={0.18} envMapIntensity={1.6} />
          </mesh>

          {/* Shoulder Pavé Accents */}
          {shoulderPaveAngles.map((angle, i) => {
            const r = 1.13;
            const x = Math.sin(angle) * r;
            const y = Math.cos(angle) * r;
            return (
              <mesh key={i} position={[x, y, 0]} rotation={[0, 0, -angle]}>
                <octahedronGeometry args={[0.048, 0]} />
                <meshPhysicalMaterial
                  color="#ffffff"
                  transmission={0.9}
                  ior={2.4}
                  roughness={0.03}
                  thickness={0.35}
                  envMapIntensity={2.5}
                />
              </mesh>
            );
          })}

          {/* Cathedral Gallery & 4-Prong Solitaire Crown on TOP */}
          <group position={[0, 1.18, 0]}>
            <mesh position={[0, -0.06, 0]}>
              <cylinderGeometry args={[0.28, 0.19, 0.16, 24]} />
              <meshPhysicalMaterial
                color="#d8b267"
                metalness={0.98}
                roughness={0.14}
                envMapIntensity={1.8}
              />
            </mesh>

            {prongAngles.map((theta, idx) => {
              const dist = 0.255;
              const px = Math.cos(theta) * dist;
              const pz = Math.sin(theta) * dist;
              return (
                <group key={idx} position={[px, 0.09, pz]} rotation={[0, -theta, 0]}>
                  <mesh rotation={[0, 0, -0.22]}>
                    <cylinderGeometry args={[0.022, 0.038, 0.34, 12]} />
                    <meshStandardMaterial color="#e0be75" metalness={0.98} roughness={0.12} envMapIntensity={1.9} />
                  </mesh>
                  <mesh position={[0.035, 0.165, 0]}>
                    <sphereGeometry args={[0.028, 12, 12]} />
                    <meshStandardMaterial color="#e5c782" metalness={0.98} roughness={0.1} />
                  </mesh>
                </group>
              );
            })}

            {/* Brilliant-Cut Diamond: Upper Crown + Inverted Pavilion */}
            <group position={[0, 0.2, 0]}>
              <mesh position={[0, 0.065, 0]} castShadow>
                <cylinderGeometry args={[0.21, 0.35, 0.13, 16, 1]} />
                <meshPhysicalMaterial
                  color="#fdfefe"
                  transmission={0.96}
                  ior={2.417}
                  thickness={1.45}
                  roughness={0.015}
                  metalness={0}
                  reflectivity={1}
                  iridescence={0.48}
                  iridescenceIOR={1.8}
                  specularIntensity={1.6}
                  envMapIntensity={2.8}
                  flatShading
                />
              </mesh>
              <mesh position={[0, -0.145, 0]} rotation={[Math.PI, 0, 0]} castShadow>
                <coneGeometry args={[0.35, 0.29, 16, 1]} />
                <meshPhysicalMaterial
                  color="#f7fbff"
                  transmission={0.95}
                  ior={2.417}
                  thickness={1.6}
                  roughness={0.02}
                  metalness={0}
                  reflectivity={1}
                  iridescence={0.55}
                  iridescenceIOR={1.85}
                  specularIntensity={1.7}
                  envMapIntensity={2.9}
                  flatShading
                />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {/* Ambient Floating Gold Dust */}
      {!reducedMotion && (
        <Sparkles
          count={isMobile ? 14 : 30}
          scale={[6.5, 4.2, 4.5]}
          size={isMobile ? 1.3 : 1.8}
          speed={0.25}
          opacity={0.4}
          color="#c9a45c"
        />
      )}

      {/* Reflective Obsidian Floor placed directly beneath the ring band's bottom edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floorY, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <MeshReflectorMaterial
          blur={isMobile ? [180, 60] : [320, 90]}
          resolution={isMobile ? 256 : 512}
          mixBlur={1}
          mixStrength={18}
          roughness={0.38}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#080706"
          metalness={0.65}
          mirror={0.45}
        />
      </mesh>
    </>
  );
}
