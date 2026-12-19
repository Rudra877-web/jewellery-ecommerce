'use client';

import React, { useEffect, useRef } from 'react';
import { ShieldCheck, Gem, Truck, RotateCcw } from 'lucide-react';
import { gsap, LUXURY_EASE } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: '100% Anti-Tarnish',
    subtitle: '18K Micro Gold PVD Plated, waterproof and non-fading guarantee',
  },
  {
    icon: Gem,
    title: 'AAA+ Zirconia & Polki',
    subtitle: 'Handcrafted with flawless sparkling stones and lifetime finish',
  },
  {
    icon: Truck,
    title: 'Express Pan-India Transit',
    subtitle: 'Free tamper-proof Blue Dart delivery across India with live tracking',
  },
  {
    icon: RotateCcw,
    title: 'Hypoallergenic & Safe',
    subtitle: '100% nickel, lead & cadmium free for everyday sensitive skin comfort',
  },
];

export default function TrustBar() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      const cards = el.querySelectorAll('[data-trust-card]');
      if (cards.length === 0) return;

      /**
       * TrustBar Stagger Reveal
       * - Trigger: TrustBar top crosses 88% viewport
       * - Ease: power3.out (0.85s duration, 0.08s stagger)
       * - GPU transform + opacity only
       */
      gsap.fromTo(
        cards,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: LUXURY_EASE.smooth,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="bg-[#0a0a0a] text-[#f1dcd0] border-y border-[#c9a45c]/20 py-7 sm:py-9"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile Horizontal Snap Scroll (< md) */}
        <div className="flex md:hidden overflow-x-auto gap-3.5 pb-2 no-scrollbar -mx-4 px-4 snap-x snap-mandatory">
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex items-center gap-3 bg-[#121110] border border-[#c9a45c]/25 rounded-2xl p-3.5 min-w-[260px] flex-shrink-0 snap-start"
              >
                <div className="w-10 h-10 rounded-xl bg-[#c9a45c]/10 border border-[#c9a45c]/35 flex items-center justify-center text-[#c9a45c] flex-shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-serif text-sm font-semibold text-[#f1dcd0] tracking-wide truncate">
                    {item.title}
                  </h4>
                  <p className="text-[10.5px] text-[#f1dcd0]/60 leading-tight mt-0.5 line-clamp-2">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop & Tablet 4-Column Grid (>= md) */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                data-trust-card
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#11100e] border border-[#c9a45c]/20 hover:border-[#c9a45c]/50 hover:bg-[#171511] transition-colors duration-300 group will-change-transform"
              >
                <div className="w-11 h-11 rounded-xl bg-[#c9a45c]/10 border border-[#c9a45c]/35 flex items-center justify-center text-[#c9a45c] flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-sm font-semibold text-[#f1dcd0] tracking-wide group-hover:text-[#c9a45c] transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-[#f1dcd0]/60 leading-snug mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
