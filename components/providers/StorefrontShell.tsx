'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import SmoothScrollProvider from '@/components/providers/SmoothScrollProvider';
import CustomCursor from '@/components/Cursor';
import RouteTransitionCurtain from '@/components/motion/RouteTransitionCurtain';
import { ScrollTrigger } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const ROUTE_REVEAL_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Isolates the obsidian/gold/champagne luxury storefront theme, gold route curtain,
 * and Lenis smooth scroll strictly to customer storefront routes, leaving `/admin/*` 100% untouched.
 */
export default function StorefrontShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin') ?? false;
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = document.documentElement;
    if (isAdmin) {
      root.classList.remove('storefront-active');
    } else {
      root.classList.add('storefront-active');
    }
    return () => {
      root.classList.remove('storefront-active');
    };
  }, [isAdmin]);

  // Recalculate ScrollTrigger coordinates after route transitions and deferred image loads
  useEffect(() => {
    if (isAdmin) return;

    const refresh = () => ScrollTrigger.refresh();
    const shortTimer = window.setTimeout(refresh, 180);
    const settledTimer = window.setTimeout(refresh, 650);

    window.addEventListener('load', refresh);
    return () => {
      window.clearTimeout(shortTimer);
      window.clearTimeout(settledTimer);
      window.removeEventListener('load', refresh);
    };
  }, [pathname, isAdmin]);

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <SmoothScrollProvider>
      <div className="storefront-luxury min-h-screen flex flex-col bg-[#0a0a0a] text-[#f1dcd0] pb-16 lg:pb-0 selection:bg-[#c9a45c]/30 selection:text-[#f1dcd0]">
        {/* Accessible skip link for keyboard navigation */}
        <a
          href="#storefront-main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#c9a45c] focus:text-[#0a0a0a] focus:text-xs focus:font-semibold focus:tracking-wider focus:uppercase"
        >
          Skip to main content
        </a>

        <CustomCursor />
        <RouteTransitionCurtain />

        {/* Soft opacity settle on incoming route behind the gold curtain */}
        <motion.div
          key={pathname}
          id="storefront-main"
          tabIndex={-1}
          initial={reducedMotion ? false : { opacity: 0.92 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: ROUTE_REVEAL_EASE }}
          className="outline-none flex-1 flex flex-col"
        >
          {children}
        </motion.div>
      </div>
    </SmoothScrollProvider>
  );
}
