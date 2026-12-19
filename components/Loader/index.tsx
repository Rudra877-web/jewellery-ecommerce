'use client';

import React, { useEffect, useRef, useState } from 'react';
import { gsap, LUXURY_EASE } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';

interface PreloaderProps {
  brandName?: string;
  onComplete?: () => void;
}

/** Module-level flag so the preloader plays once per full page load (including refreshes),
 *  while client-side back-navigation won't re-block the user. */
let hasPlayedThisLoad = false;

export default function Preloader({
  brandName = 'Shree Fashion Jewellery',
  onComplete,
}: PreloaderProps) {
  const reducedMotion = useReducedMotion();
  const { stop, start } = useSmoothScroll();

  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const ringCircleRef = useRef<SVGCircleElement>(null);
  const diamondRef = useRef<SVGPolygonElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const curtainTopRef = useRef<HTMLDivElement>(null);
  const curtainBottomRef = useRef<HTMLDivElement>(null);

  const [dismissed, setDismissed] = useState<boolean>(() => hasPlayedThisLoad);

  useEffect(() => {
    if (dismissed) {
      onComplete?.();
      return;
    }

    if (reducedMotion) {
      hasPlayedThisLoad = true;
      onComplete?.();
      return;
    }

    stop();

    const ctx = gsap.context(() => {
      let readyFired = false;
      const fireReadyOnce = () => {
        if (!readyFired) {
          readyFired = true;
          onComplete?.();
        }
      };

      const circleEl = ringCircleRef.current;
      const monogramEl = pathRef.current;
      const diamondEl = diamondRef.current;

      // Measure stroke lengths dynamically so stroke-dashoffset draws cleanly
      if (circleEl) {
        const len = circleEl.getTotalLength();
        gsap.set(circleEl, { strokeDasharray: len, strokeDashoffset: len });
      }
      if (monogramEl) {
        const len = monogramEl.getTotalLength();
        gsap.set(monogramEl, { strokeDasharray: len, strokeDashoffset: len });
      }
      if (diamondEl) {
        const len = diamondEl.getTotalLength();
        gsap.set(diamondEl, { strokeDasharray: len, strokeDashoffset: len });
      }

      gsap.set(progressBarRef.current, { scaleX: 0, transformOrigin: 'left center' });

      /**
       * Preloader Master Timeline
       * - Stage 1 (0.0s - 0.85s): SVG emblem stroke draw + gold scaleX progress line
       * - Stage 2 (0.85s - 1.15s): Brief luxury hold + fade inner crest
       * - Stage 3 (1.15s - 2.05s): Obsidian curtain split-reveal (expo.out)
       */
      const tl = gsap.timeline({
        onComplete: () => {
          hasPlayedThisLoad = true;
          start();
          setDismissed(true);
          fireReadyOnce();
        },
      });

      if (circleEl) {
        tl.to(circleEl, {
          strokeDashoffset: 0,
          duration: 0.9,
          ease: LUXURY_EASE.smooth,
        }, 0);
      }

      if (diamondEl) {
        tl.to(diamondEl, {
          strokeDashoffset: 0,
          duration: 0.7,
          ease: LUXURY_EASE.smooth,
        }, 0.15);
      }

      if (monogramEl) {
        tl.to(monogramEl, {
          strokeDashoffset: 0,
          duration: 0.8,
          ease: LUXURY_EASE.smooth,
        }, 0.2);
      }

      tl.to(
        progressBarRef.current,
        {
          scaleX: 1,
          duration: 1.05,
          ease: 'power2.inOut',
        },
        0.05
      );

      tl.to(
        [labelRef.current, progressBarRef.current?.parentElement ?? null, circleEl?.parentElement ?? null].filter(Boolean),
        {
          opacity: 0,
          y: -14,
          duration: 0.45,
          ease: LUXURY_EASE.smooth,
        },
        1.1
      );

      // Curtain reveal: top & bottom obsidian shutters glide apart cleanly
      // Begin Hero split-text reveal smoothly as curtains part
      tl.call(fireReadyOnce, [], 1.38);

      tl.to(
        curtainTopRef.current,
        {
          yPercent: -100,
          duration: 0.9,
          ease: LUXURY_EASE.dramatic,
        },
        1.25
      ).to(
        curtainBottomRef.current,
        {
          yPercent: 100,
          duration: 0.9,
          ease: LUXURY_EASE.dramatic,
        },
        1.25
      );
    }, containerRef);

    return () => {
      start();
      ctx.revert();
    };
  }, [dismissed, reducedMotion, stop, start, onComplete]);

  if (dismissed || reducedMotion) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[90] pointer-events-auto flex items-center justify-center overflow-hidden"
      aria-label="Loading Atelier Experience"
      role="status"
    >
      {/* Top & Bottom Obsidian Curtains */}
      <div
        ref={curtainTopRef}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#0a0a0a] border-b border-[#c9a45c]/20 will-change-transform"
      />
      <div
        ref={curtainBottomRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0a0a0a] border-t border-[#c9a45c]/20 will-change-transform"
      />

      {/* Center Emblem & Gold Progress Line */}
      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center select-none">
        <svg
          width="92"
          height="92"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
          aria-hidden="true"
        >
          {/* Outer Atelier Halo Circle */}
          <circle
            ref={ringCircleRef}
            cx="50"
            cy="52"
            r="36"
            stroke="#c9a45c"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          {/* Brilliant Faceted Crown Diamond Crest */}
          <polygon
            ref={diamondRef}
            points="50,8 61,19 50,28 39,19"
            stroke="#f1dcd0"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Stylized Monogram 'S' Stroke */}
          <path
            ref={pathRef}
            d="M58 39C54 35 45 35 42 40C39 45 45 48 50 51C55 54 61 57 58 63C55 69 45 69 40 64"
            stroke="#c9a45c"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>

        <div ref={labelRef} className="space-y-1.5 will-change-transform">
          <p className="font-serif text-lg sm:text-xl tracking-[0.28em] uppercase text-[#f1dcd0]">
            {brandName}
          </p>
          <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a45c]/80">
            Haute Joaillerie Atelier
          </p>
        </div>

        {/* GPU Transform-Only Gold Progress Line */}
        <div className="w-44 sm:w-56 h-[1.5px] bg-[#c9a45c]/20 overflow-hidden rounded-full">
          <div
            ref={progressBarRef}
            className="h-full w-full bg-gradient-to-r from-[#8e6f34] via-[#c9a45c] to-[#f1dcd0] will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}
