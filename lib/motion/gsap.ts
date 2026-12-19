'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP ScrollTrigger once in browser runtime
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Luxury animation tokens matching Shree Fashion Jewellery cinematic motion language.
 * Always favor slow, smooth deceleration (never bouncy).
 */
export const LUXURY_EASE = {
  smooth: 'power3.out',
  dramatic: 'expo.out',
  subtle: 'power2.out',
} as const;

export const LUXURY_DURATION = {
  reveal: 1.1,
  curtain: 1.25,
  micro: 0.45,
} as const;

export { gsap, ScrollTrigger };
