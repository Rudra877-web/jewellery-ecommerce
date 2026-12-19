'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

export function AnimatedCheckmark() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
      {/* Ambient gold aura ring */}
      <motion.div
        // Halo pulse: scale + opacity settle smoothly on mount
        initial={reducedMotion ? false : { opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: LUXURY_EASE }}
        className="absolute inset-0 rounded-full bg-[#c9a45c]/12 blur-md"
      />

      <motion.svg
        viewBox="0 0 88 88"
        className="w-24 h-24 relative z-10"
        fill="none"
        aria-hidden="true"
      >
        {/* Outer gold seal circle draw */}
        <motion.circle
          cx="44"
          cy="44"
          r="38"
          stroke="#c9a45c"
          strokeWidth="1.75"
          strokeLinecap="round"
          // Circle stroke draw animation
          initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: LUXURY_EASE }}
        />

        {/* Subtle inner fill ring */}
        <circle cx="44" cy="44" r="33" fill="rgba(201, 164, 92, 0.08)" />

        {/* Checkmark SVG stroke draw */}
        <motion.path
          d="M28 45.5 L39 56.5 L61 33.5"
          stroke="#e7cfa0"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          // Sequential checkmark stroke draw starting as circle nears completion
          initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.42, ease: LUXURY_EASE }}
        />
      </motion.svg>
    </div>
  );
}

export function OrderSuccessSection({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      // Staggered section reveal (transform + opacity only)
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
