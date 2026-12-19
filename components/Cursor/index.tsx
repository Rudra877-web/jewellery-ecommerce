'use client';

import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { gsap, LUXURY_EASE } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const FINE_POINTER_QUERY = '(pointer: fine) and (hover: hover)';

function subscribePointer(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia(FINE_POINTER_QUERY);
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getPointerSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

/**
 * Luxury Storefront Custom Cursor:
 * - Gold inner precision dot (#c9a45c) + smooth lagging champagne ring (#f1dcd0)
 * - Displays "View" pill over products & collections ([data-cursor="view"] or /product/ /category/ cards)
 * - Smooth magnetic attraction on [data-magnetic] controls
 * - Automatically disabled on touch devices and when prefers-reduced-motion is active
 */
export default function CustomCursor() {
  const isFinePointer = useSyncExternalStore(subscribePointer, getPointerSnapshot, () => false);
  const reducedMotion = useReducedMotion();

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const activeMagneticRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isFinePointer || reducedMotion) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    let isVisible = false;
    let currentMode: 'default' | 'pointer' | 'view' = 'default';

    // Initialize off-screen at scale 0 until first pointer move
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.6 });
    gsap.set(label, { opacity: 0, scale: 0.8 });

    /**
     * QuickTo Cursor Followers (GPU translate only)
     * - Dot: responsive crisp follow (0.14s power3.out)
     * - Ring: fluid trailing inertia (0.46s power3.out)
     */
    const moveDotX = gsap.quickTo(dot, 'x', { duration: 0.14, ease: LUXURY_EASE.smooth });
    const moveDotY = gsap.quickTo(dot, 'y', { duration: 0.14, ease: LUXURY_EASE.smooth });
    const moveRingX = gsap.quickTo(ring, 'x', { duration: 0.46, ease: LUXURY_EASE.smooth });
    const moveRingY = gsap.quickTo(ring, 'y', { duration: 0.46, ease: LUXURY_EASE.smooth });

    const setCursorMode = (mode: 'default' | 'pointer' | 'view') => {
      if (currentMode === mode) return;
      currentMode = mode;

      if (mode === 'view') {
        gsap.to(dot, { scale: 0, opacity: 0, duration: 0.25, ease: LUXURY_EASE.smooth });
        gsap.to(ring, {
          scale: 2.05,
          backgroundColor: 'rgba(10, 10, 10, 0.84)',
          borderColor: 'rgba(201, 164, 92, 0.9)',
          duration: 0.35,
          ease: LUXURY_EASE.smooth,
        });
        gsap.to(label, { opacity: 1, scale: 1, duration: 0.3, ease: LUXURY_EASE.smooth });
      } else if (mode === 'pointer') {
        gsap.to(dot, { scale: 1.45, opacity: 1, duration: 0.25, ease: LUXURY_EASE.smooth });
        gsap.to(ring, {
          scale: 1.35,
          backgroundColor: 'rgba(201, 164, 92, 0.08)',
          borderColor: 'rgba(201, 164, 92, 0.75)',
          duration: 0.32,
          ease: LUXURY_EASE.smooth,
        });
        gsap.to(label, { opacity: 0, scale: 0.8, duration: 0.2, ease: LUXURY_EASE.smooth });
      } else {
        gsap.to(dot, { scale: 1, opacity: 1, duration: 0.25, ease: LUXURY_EASE.smooth });
        gsap.to(ring, {
          scale: 1,
          backgroundColor: 'transparent',
          borderColor: 'rgba(241, 220, 208, 0.45)',
          duration: 0.35,
          ease: LUXURY_EASE.smooth,
        });
        gsap.to(label, { opacity: 0, scale: 0.8, duration: 0.2, ease: LUXURY_EASE.smooth });
      }
    };

    const releaseMagnetic = (el: HTMLElement | null) => {
      if (!el) return;
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.65,
        ease: LUXURY_EASE.smooth,
        overwrite: 'auto',
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isVisible) {
        isVisible = true;
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
        gsap.to([dot, ring], { opacity: 1, scale: 1, duration: 0.35, ease: LUXURY_EASE.smooth });
      }

      moveDotX(e.clientX);
      moveDotY(e.clientY);
      moveRingX(e.clientX);
      moveRingY(e.clientY);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // 1. Magnetic Pull on [data-magnetic] controls
      const magneticEl = target.closest('[data-magnetic]') as HTMLElement | null;
      if (activeMagneticRef.current && activeMagneticRef.current !== magneticEl) {
        releaseMagnetic(activeMagneticRef.current);
      }
      activeMagneticRef.current = magneticEl;

      if (magneticEl) {
        const rect = magneticEl.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        const maxShift = 10;
        gsap.to(magneticEl, {
          x: Math.max(-maxShift, Math.min(maxShift, relX * maxShift)),
          y: Math.max(-maxShift, Math.min(maxShift, relY * maxShift)),
          duration: 0.4,
          ease: LUXURY_EASE.smooth,
          overwrite: 'auto',
        });
      }

      // 2. Cursor contextual label ("View" over product/category cards vs pointer over links/buttons)
      const viewTrigger = target.closest(
        '[data-cursor="view"], a[href^="/product/"], a[href^="/category/"]'
      );
      if (viewTrigger && !target.closest('nav') && !target.closest('[data-cursor="default"]')) {
        setCursorMode('view');
        return;
      }

      const pointerTrigger = target.closest('a, button, [role="button"], [data-cursor="pointer"]');
      if (pointerTrigger) {
        setCursorMode('pointer');
        return;
      }

      setCursorMode('default');
    };

    const handleMouseLeaveWindow = () => {
      isVisible = false;
      releaseMagnetic(activeMagneticRef.current);
      activeMagneticRef.current = null;
      gsap.to([dot, ring], { opacity: 0, duration: 0.25, ease: LUXURY_EASE.smooth });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeaveWindow);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeaveWindow);
      releaseMagnetic(activeMagneticRef.current);
      activeMagneticRef.current = null;
    };
  }, [isFinePointer, reducedMotion]);

  if (!isFinePointer || reducedMotion) {
    return null;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[95] overflow-hidden">
      {/* Trailing Champagne Ring + Contextual "View" Label */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-9 h-9 rounded-full border border-[#f1dcd0]/45 flex items-center justify-center will-change-transform"
      >
        <span
          ref={labelRef}
          className="text-[7px] font-semibold uppercase tracking-[0.22em] text-[#c9a45c] select-none"
        >
          View
        </span>
      </div>

      {/* Precision Gold Center Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-[#c9a45c] shadow-[0_0_12px_rgba(201,164,92,0.85)] will-change-transform"
      />
    </div>
  );
}
