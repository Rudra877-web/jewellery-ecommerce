'use client';

import React, { useEffect, useRef, useState } from 'react';
import { getSequenceFrameUrl, RING_SEQUENCE_COUNT } from './detectRingAsset';
import { CAMERA_Z, ZOOM_END } from './ProceduralRing';

interface SequenceRingCanvasProps {
  progressRef: React.MutableRefObject<number>;
  frameCount?: number;
}

/**
 * Apple-style scroll-scrubbed <canvas> sequence player framed identically to the R3F viewer:
 * centered slightly below vertical middle (~55% top), ~60% height desktop / ~45% mobile,
 * and clamped zoom matching CAMERA_Z -> ZOOM_END.
 */
export default function SequenceRingCanvas({
  progressRef,
  frameCount = RING_SEQUENCE_COUNT,
}: SequenceRingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const lastStateKeyRef = useRef<string>('');
  const [loadedCount, setLoadedCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadedImages: HTMLImageElement[] = new Array(frameCount);
    let count = 0;

    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = getSequenceFrameUrl(i);
      img.onload = () => {
        if (!active) return;
        count += 1;
        setLoadedCount(count);
      };
      img.onerror = () => {
        if (!active) return;
        count += 1;
        setLoadedCount(count);
      };
      loadedImages[i - 1] = img;
    }

    framesRef.current = loadedImages;

    return () => {
      active = false;
    };
  }, [frameCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      lastStateKeyRef.current = '';
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const maxZoomRatio = Math.min(1.3, CAMERA_Z / ZOOM_END);

    const drawFrame = () => {
      const clamped = Math.max(0, Math.min(1, progressRef.current));
      const frameIdx = Math.min(frameCount - 1, Math.floor(clamped * (frameCount - 1)));
      const zoomBucket = Math.round(clamped * 200);
      const stateKey = `${frameIdx}-${zoomBucket}`;
      const img = framesRef.current[frameIdx];

      if (img && img.complete && img.naturalWidth > 0 && lastStateKeyRef.current !== stateKey) {
        const cw = canvas.width;
        const ch = canvas.height;
        const isPortrait = cw < ch || cw < 768 * (Math.min(window.devicePixelRatio || 1, 2));
        const heightTargetRatio = isPortrait ? 0.45 : 0.6;
        const zoomFactor = 1 + clamped * (maxZoomRatio - 1);

        const baseScale = Math.min(
          (cw * 0.78) / img.naturalWidth,
          (ch * heightTargetRatio) / img.naturalHeight
        );
        const scale = baseScale * zoomFactor;
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = (cw - dw) * 0.5;
        // Center ring slightly below middle (~55% top) and shift upward slightly on zoom toward diamond
        const centerY = ch * (0.55 - clamped * 0.03);
        const dy = centerY - dh * 0.5;

        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, dx, dy, dw, dh);
        lastStateKeyRef.current = stateKey;
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [frameCount, progressRef]);

  const progressPct = Math.round((loadedCount / frameCount) * 100);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <canvas ref={canvasRef} className="w-full h-full block" />
      {loadedCount < frameCount && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#0a0a0a]/80 border border-[#c9a45c]/30 text-[10px] tracking-widest uppercase text-[#c9a45c]">
          Preparing Atelier View {progressPct}%
        </div>
      )}
    </div>
  );
}
