'use client';

import { useEffect } from 'react';
import confetti from 'canvas-confetti';

export default function OrderSuccessConfetti() {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const end = Date.now() + 2200;
    // Champagne & brushed-gold luxury confetti palette
    const colors = ['#c9a45c', '#e7cfa0', '#f1dcd0', '#8e6f34', '#d9ba73'];

    let rafId = 0;
    const frame = () => {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 52,
        origin: { x: 0, y: 0.65 },
        colors,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 52,
        origin: { x: 1, y: 0.65 },
        colors,
        disableForReducedMotion: true,
      });

      if (Date.now() < end) {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return null;
}
