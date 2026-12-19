'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Flame, ShieldCheck, Tag } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ProductData } from '@/types/jewellery';
import LuxuryProductCard from '@/components/ProductCard';
import { gsap, LUXURY_EASE, LUXURY_DURATION } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

interface ClearanceViewProps {
  products: ProductData[];
}

const LUXURY_CUBIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function ClearanceView({ products }: ClearanceViewProps) {
  const reducedMotion = useReducedMotion();
  const titleInnerRef = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  const [quickFilter, setQuickFilter] = useState<'ALL' | 'UNDER_2000' | 'BESTSELLER'>('ALL');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      /**
       * Clearance Archive Banner Split-Text Reveal
       * - Ease: expo.out (1.1s) masked reveal
       */
      if (titleInnerRef.current) {
        gsap.fromTo(
          titleInnerRef.current,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: LUXURY_DURATION.curtain, ease: LUXURY_EASE.dramatic }
        );
      }
      if (subtitleRef.current) {
        gsap.fromTo(
          subtitleRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.85, ease: LUXURY_EASE.smooth, delay: 0.18 }
        );
      }
    });
    return () => ctx.revert();
  }, [reducedMotion]);

  const displayedProducts = useMemo(() => {
    const filtered = products.filter((p) => {
      const effective = p.isClearance && p.clearancePrice ? p.clearancePrice : p.price;
      if (quickFilter === 'UNDER_2000') return effective <= 2000;
      if (quickFilter === 'BESTSELLER') return p.isBestseller;
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => (a.clearancePrice ?? a.price) - (b.clearancePrice ?? b.price));
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => (b.clearancePrice ?? b.price) - (a.clearancePrice ?? a.price));
    }
    return filtered;
  }, [products, quickFilter, sortBy]);

  return (
    <div className="text-[#f1dcd0]">
      {/* Dark Crimson-Gold Vault Clearance Banner */}
      <section className="relative bg-gradient-to-b from-[#170b0d] via-[#0d0a0a] to-[#0a0a0a] py-14 sm:py-20 overflow-hidden border-b border-[#c9a45c]/20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[280px] rounded-full bg-[radial-gradient(circle,rgba(225,29,72,0.16)_0%,rgba(201,164,92,0.08)_45%,rgba(10,10,10,0)_75%)] blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/35 text-rose-300 text-[10.5px] font-semibold uppercase tracking-[0.26em]">
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span>Limited Archive • Final Reductions</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-[#f1dcd0] overflow-hidden pb-1">
            <span ref={titleInnerRef} className="block will-change-transform">
              Festive Archive Sale
            </span>
          </h1>

          <p
            ref={subtitleRef}
            className="max-w-2xl mx-auto text-xs sm:text-sm text-[#f1dcd0]/70 font-light leading-relaxed"
          >
            Acquire handcrafted 18K micro-gold PVD plated anti-tarnish &amp; waterproof designs at up to{' '}
            <span className="text-[#c9a45c] font-semibold">50% curated reduction</span> while archive
            stock lasts.
          </p>

          <div className="pt-1 flex flex-wrap justify-center gap-5 text-[11px] text-[#f1dcd0]/65">
            <span className="flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#c9a45c]" />
              Automatic archive pricing applied
            </span>
            <span className="hidden sm:inline text-[#c9a45c]/30">•</span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#c9a45c]" />
              100% Anti-Tarnish &amp; Waterproof
            </span>
          </div>
        </div>
      </section>

      {/* Dark Glass Controls & Framer Layout Animated Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#11100e]/85 backdrop-blur-xl border border-[#c9a45c]/20">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'ALL', label: `All Archive (${products.length})` },
              { id: 'UNDER_2000', label: 'Under ₹2,000' },
              { id: 'BESTSELLER', label: 'Best Sellers' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setQuickFilter(tab.id as typeof quickFilter)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                  quickFilter === tab.id
                    ? 'bg-[#c9a45c] text-[#0a0a0a] border-[#c9a45c] font-semibold'
                    : 'bg-[#0a0a0a] text-[#f1dcd0]/75 border-[#c9a45c]/25 hover:border-[#c9a45c]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="text-xs bg-[#0a0a0a] border border-[#c9a45c]/35 rounded-xl px-3 py-2 focus:outline-none focus:border-[#c9a45c] font-medium text-[#f1dcd0]"
            aria-label="Sort clearance products"
          >
            <option value="featured">Curated Order</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <motion.div
          layout
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8"
        >
          <AnimatePresence mode="popLayout">
            {displayedProducts.map((product, idx) => (
              <motion.div
                key={product.id}
                layout={!reducedMotion}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, scale: 0.95 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: LUXURY_CUBIC }}
              >
                <LuxuryProductCard
                  product={product}
                  indexLabel={String(idx + 1).padStart(2, '0')}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  );
}
