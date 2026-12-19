'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

interface SmoothScrollContextValue {
  getLenis: () => Lenis | null;
  stop: () => void;
  start: () => void;
  scrollTo: (target: string | number | HTMLElement, immediate?: boolean) => void;
  isReducedMotion: boolean;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  getLenis: () => null,
  stop: () => {},
  start: () => {},
  scrollTo: () => {},
  isReducedMotion: false,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

/**
 * Wires Lenis smooth scrolling directly into GSAP's ticker & ScrollTrigger.
 * Automatically bypasses Lenis scroll hijacking when `prefers-reduced-motion` is enabled.
 */
export default function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const isReducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Respect OS accessibility preference: keep native instant scroll when reduced motion is active
    if (isReducedMotion) {
      lenisRef.current = null;
      ScrollTrigger.refresh();
      return;
    }

    // Initialize Lenis with slow, weighty luxury inertia (lerp 0.085 ≈ smooth power3 deceleration)
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
      autoRaf: false, // Driven manually by gsap.ticker below for frame-perfect ScrollTrigger sync
    });

    lenisRef.current = lenis;

    // Notify ScrollTrigger on every Lenis virtual scroll frame
    lenis.on('scroll', ScrollTrigger.update);

    // Feed GSAP's RAF ticker time (seconds -> milliseconds) into Lenis
    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    // Prevent GSAP from skipping frames on heavy 3D/canvas paint spikes during scroll
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isReducedMotion]);

  const getLenis = useCallback(() => lenisRef.current, []);
  const stop = useCallback(() => lenisRef.current?.stop(), []);
  const start = useCallback(() => lenisRef.current?.start(), []);
  const scrollTo = useCallback(
    (target: string | number | HTMLElement, immediate = false) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { immediate: immediate || isReducedMotion });
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'auto' });
      } else if (target instanceof HTMLElement) {
        target.scrollIntoView({ behavior: 'auto' });
      }
    },
    [isReducedMotion]
  );

  const value = useMemo<SmoothScrollContextValue>(
    () => ({
      getLenis,
      stop,
      start,
      scrollTo,
      isReducedMotion,
    }),
    [getLenis, stop, start, scrollTo, isReducedMotion]
  );

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}
