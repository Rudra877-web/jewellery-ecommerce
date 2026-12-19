'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Center, Environment, Lightformer, MeshReflectorMaterial, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { RING_GLB_PATH } from './detectRingAsset';
import {
  CAMERA_Z,
  INITIAL_ROTATION_Y,
  RING_BASE_HEIGHT,
  RING_POSITION_Y,
  ZOOM_END,
  getResponsiveRingScale,
} from './ProceduralRing';

interface GlbRingModelProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion?: boolean;
  isMobile?: boolean;
}

/**
 * Renders /public/models/ring.glb using the exact same framing constants, responsive scale,
 * Y-axis-only 360° pivot rotation, clamped zoom, and floor reflection as ProceduralRing.
 */
export default function GlbRingModel({
  progressRef,
  reducedMotion = false,
  isMobile = false,
}: GlbRingModelProps) {
  const gltf = useGLTF(RING_GLB_PATH, true);
  const groupRef = useRef<THREE.Group>(null);
  const smoothProgressRef = useRef(0);
  const size = useThree((state) => state.size);

  const effectiveScale = useMemo(
    () => getResponsiveRingScale(size.width, size.height),
    [size.width, size.height]
  );

  // Normalize arbitrary GLB geometry height to RING_BASE_HEIGHT so swapping models keeps identical layout
  const { clonedScene, normalizedMultiplier } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        const nameLower = (child.name || '').toLowerCase();
        if (nameLower.includes('diamond') || nameLower.includes('stone') || nameLower.includes('gem')) {
          child.material = new THREE.MeshPhysicalMaterial({
            color: '#ffffff',
            transmission: 0.96,
            ior: 2.417,
            thickness: 1.5,
            roughness: 0.02,
            iridescence: 0.45,
            envMapIntensity: 2.6,
          });
        }
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const boxSize = new THREE.Vector3();
    box.getSize(boxSize);
    const maxDim = Math.max(boxSize.x, boxSize.y, boxSize.z, 0.001);
    const fitMultiplier = RING_BASE_HEIGHT / maxDim;

    return { clonedScene: clone, normalizedMultiplier: fitMultiplier };
  }, [gltf.scene]);

  useEffect(() => {
    return () => {
      useGLTF.clear(RING_GLB_PATH);
    };
  }, []);

  const floorY = RING_POSITION_Y - (RING_BASE_HEIGHT * 0.5) * effectiveScale - 0.02;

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

    if (groupRef.current) {
      const idleMicroYaw = reducedMotion ? 0 : Math.sin(elapsed * 0.5) * 0.08 * (1 - p);
      // Strictly rotate around vertical Y-axis so the top gem stays upright
      groupRef.current.rotation.y = INITIAL_ROTATION_Y + p * Math.PI * 2 + idleMicroYaw;
      groupRef.current.rotation.x = 0;
      groupRef.current.rotation.z = 0;
    }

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
      <ambientLight intensity={0.4} color="#f1dcd0" />
      <spotLight position={[4.5, 7, 5]} angle={0.4} penumbra={0.85} intensity={4.5} color="#fff6e8" castShadow={!isMobile} />
      <spotLight position={[-5, 4.5, -3.5]} angle={0.5} penumbra={1} intensity={2.8} color="#c9a45c" />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4} color="#fff8ef" scale={[6, 2, 1]} position={[0, 4, -2]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#c9a45c" scale={[4, 1.5, 1]} position={[-4, 2, 2]} target={[0, 0, 0]} />
      </Environment>

      <group ref={groupRef} position={[0, RING_POSITION_Y, 0]} scale={effectiveScale}>
        <Center>
          <primitive object={clonedScene} scale={normalizedMultiplier} />
        </Center>
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floorY, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <MeshReflectorMaterial
          blur={isMobile ? [180, 60] : [320, 90]}
          resolution={isMobile ? 256 : 512}
          mixBlur={1}
          mixStrength={18}
          roughness={0.38}
          color="#080706"
          metalness={0.65}
          mirror={0.45}
        />
      </mesh>
    </>
  );
}
