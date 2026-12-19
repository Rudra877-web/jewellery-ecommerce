'use client';

import React, { Suspense, useEffect, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { Canvas } from '@react-three/fiber';
import { detectRingAssetMode, RingAssetMode } from './detectRingAsset';
import { CAMERA_FOV, CAMERA_Z, RING_POSITION_Y } from './ProceduralRing';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

// Code-split heavy 3D / sequence renderers so only the resolved asset path loads
const ProceduralRingScene = dynamic(() => import('./ProceduralRing'), { ssr: false });
const GlbRingModel = dynamic(() => import('./GlbRingModel'), { ssr: false });
const SequenceRingCanvas = dynamic(() => import('./SequenceRingCanvas'), { ssr: false });

interface RingViewerProps {
  /** Reactive progress (0..1) driven externally by Hero GSAP ScrollTrigger scrub */
  progressRef: React.MutableRefObject<number>;
  /** Optional server-resolved asset mode to skip client HEAD probes & avoid 404 logs */
  initialAssetMode?: RingAssetMode;
  className?: string;
}

const MOBILE_QUERY = '(max-width: 767px)';

function subscribeMobile(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getMobileSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(MOBILE_QUERY).matches;
}

/**
 * Decoupled Full-Bleed Hero Ring Viewer.
 * Priority order resolved automatically at runtime:
 *   1. /public/models/ring.glb (React Three Fiber + PBR gold + diamond refraction)
 *   2. /public/ring-seq/frame_0001.webp .. frame_0120.webp (<canvas> scroll-scrub)
 *   3. Procedural Three.js / R3F 18K gold + brilliant-cut diamond ring placeholder
 */
export default function RingViewer({
  progressRef,
  initialAssetMode,
  className = '',
}: RingViewerProps) {
  const reducedMotion = useReducedMotion();
  const isMobile = useSyncExternalStore(subscribeMobile, getMobileSnapshot, () => false);
  const [assetMode, setAssetMode] = useState<RingAssetMode>(initialAssetMode ?? 'procedural');

  useEffect(() => {
    if (initialAssetMode) return;

    const controller = new AbortController();

    detectRingAssetMode(controller.signal)
      .then((mode) => {
        if (!controller.signal.aborted) {
          setAssetMode(mode);
        }
      })
      .catch(() => {});

    return () => {
      controller.abort();
    };
  }, [initialAssetMode]);

  if (assetMode === 'sequence') {
    return (
      <div className={`relative w-full h-full ${className}`} aria-label="Interactive 360 Ring Viewer">
        <SequenceRingCanvas progressRef={progressRef} />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full ${className}`} aria-label="Interactive 3D Solitaire Ring Viewer">
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{
          position: [0, 0.42, CAMERA_Z],
          fov: CAMERA_FOV,
          near: 0.1,
          far: 45,
        }}
        onCreated={({ camera }) => {
          camera.lookAt(0, RING_POSITION_Y, 0);
        }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      >
        <Suspense fallback={null}>
          {assetMode === 'glb' ? (
            <GlbRingModel
              progressRef={progressRef}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
            />
          ) : (
            <ProceduralRingScene
              progressRef={progressRef}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
            />
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
