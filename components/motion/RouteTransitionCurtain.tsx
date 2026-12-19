'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

// Expo.inOut sweep for the curtain cover, Expo.out for the exit lift
const CURTAIN_EASE_IN = [0.76, 0, 0.24, 1] as const;
const CURTAIN_EASE_OUT = [0.16, 1, 0.3, 1] as const;

/**
 * Gold Curtain Wipe Route Transition.
 * Triggers cleanly on storefront client-side navigation using Framer Motion AnimatePresence.
 * Only animates `transform` and `opacity`; skipped on initial page mount and reduced motion.
 */
export default function RouteTransitionCurtain() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();

  const lastPathRef = useRef<string | null>(pathname);
  const [transitionState, setTransitionState] = useState<{
    id: number;
    active: boolean;
  }>({ id: 0, active: false });

  useEffect(() => {
    if (!pathname || pathname === lastPathRef.current) return;
    lastPathRef.current = pathname;

    if (reducedMotion || pathname.startsWith('/admin')) return;

    let hideTimer: number | undefined;
    const rafId = window.requestAnimationFrame(() => {
      setTransitionState((prev) => ({ id: prev.id + 1, active: true }));
      hideTimer = window.setTimeout(() => {
        setTransitionState((prev) => ({ ...prev, active: false }));
      }, 360);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, [pathname, reducedMotion]);

  return (
    <AnimatePresence>
      {transitionState.active && !reducedMotion && (
        <motion.div
          key={`curtain-${transitionState.id}`}
          aria-hidden="true"
          // Enter sweeps rapidly up from the bottom edge; exit lifts smoothly upward off-screen
          initial={{ y: '100%', opacity: 0.98 }}
          animate={{
            y: '0%',
            opacity: 1,
            transition: { duration: 0.32, ease: CURTAIN_EASE_IN },
          }}
          exit={{
            y: '-100%',
            opacity: 0.96,
            transition: { duration: 0.56, ease: CURTAIN_EASE_OUT },
          }}
          className="fixed inset-0 z-[75] pointer-events-none flex flex-col justify-between bg-[#0a0a0a] will-change-transform"
        >
          {/* Top hairline brushed-gold leading edge */}
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#c9a45c] to-transparent shadow-[0_0_24px_rgba(201,164,92,0.8)]" />

          {/* Subtle luxury atelier monogram at transition zenith */}
          <div className="flex flex-col items-center justify-center gap-2 select-none">
            <span className="font-serif text-2xl sm:text-3xl tracking-[0.45em] text-[#c9a45c]/80 uppercase pl-[0.45em]">
              Shree
            </span>
            <span className="h-px w-16 bg-gradient-to-r from-transparent via-[#c9a45c]/50 to-transparent" />
          </div>

          {/* Bottom hairline brushed-gold trailing edge */}
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#c9a45c] to-transparent shadow-[0_0_24px_rgba(201,164,92,0.8)]" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
