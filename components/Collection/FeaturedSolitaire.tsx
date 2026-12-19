'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Gem, ShieldCheck, Sparkles } from 'lucide-react';
import { ProductData } from '@/types/jewellery';
import { FALLBACK_JEWELLERY_IMAGE, handleImageError } from '@/lib/image-fallback';
import { gsap, LUXURY_EASE } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

interface FeaturedSolitaireProps {
  product?: ProductData | null;
}

/**
 * Featured "The Solitaire" Spotlight Section
 * Sequential detail reveals (Stone/Cut, Metal/PVD, Anti-Tarnish Finish) paired with editorial macro framing.
 */
export default function FeaturedSolitaire({ product }: FeaturedSolitaireProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const imageFrameRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const img =
    (product && Array.isArray(product.images) && product.images[0]) ||
    '/products/solitaire-diamond-ring.jpg' ||
    FALLBACK_JEWELLERY_IMAGE;

  const title = product?.name || 'The Signature Solitaire Atelier Cut';
  const href = product?.slug ? `/product/${product.slug}` : '/category/solitaires';
  const effectivePrice = product
    ? product.isClearance && product.clearancePrice
      ? product.clearancePrice
      : product.price
    : null;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      /**
       * Featured Solitaire Image Reveal
       * - Ease: expo.out, clip-path unwrap once scrolled into view
       */
      if (imageFrameRef.current) {
        gsap.fromTo(
          imageFrameRef.current,
          { clipPath: 'inset(14% 0% 0% 0%)', opacity: 0.4 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 1.1,
            ease: LUXURY_EASE.dramatic,
            scrollTrigger: {
              trigger: el,
              start: 'top 76%',
              once: true,
            },
          }
        );
      }

      /**
       * Sequential Solitaire Detail Reveals (Carat/Stone -> Metal -> Finish)
       * - Ease: power3.out (0.85s duration, 0.14s stagger)
       */
      const specs = el.querySelectorAll('[data-solitaire-step]');
      if (specs.length > 0) {
        gsap.fromTo(
          specs,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.14,
            ease: LUXURY_EASE.smooth,
            scrollTrigger: {
              trigger: el,
              start: 'top 72%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-label="Featured The Solitaire Spotlight"
      className="relative bg-[#0c0b09] text-[#f1dcd0] py-20 sm:py-28 border-b border-[#c9a45c]/15 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 -translate-y-1/2 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(201,164,92,0.14)_0%,rgba(10,10,10,0)_72%)] blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Left Macro Frame */}
        <div className="lg:col-span-6">
          <div
            ref={imageFrameRef}
            className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-[#c9a45c]/30 bg-[#12110e] shadow-[0_30px_80px_rgba(0,0,0,0.75)] group"
          >
            <Link href={href} data-cursor="view" className="block w-full h-full">
              <img
                src={img}
                alt={title}
                onError={handleImageError}
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/80 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.24em] text-[#c9a45c] font-semibold">
                  Featured Edition
                </span>
                {effectivePrice !== null && (
                  <span className="font-semibold text-[#f1dcd0] bg-[#0a0a0a]/75 backdrop-blur-md px-3 py-1 rounded-full border border-[#c9a45c]/35">
                    ₹{effectivePrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
            </Link>
          </div>
        </div>

        {/* Right Sequential Architectural Details */}
        <div className="lg:col-span-6 space-y-8">
          <div data-solitaire-step className="space-y-3 will-change-transform">
            <span className="text-[10.5px] uppercase tracking-[0.34em] text-[#c9a45c] font-semibold block">
              Anatomy of Perfection
            </span>
            <h2 className="font-serif text-4xl sm:text-6xl font-normal text-[#f1dcd0] leading-[1.02]">
              The Solitaire
            </h2>
            <p className="text-xs sm:text-sm text-[#f1dcd0]/65 font-light max-w-lg leading-relaxed">
              {product?.description ||
                'Balanced proportions engineered to celebrate pure brilliance—crafted with precision prongs, mirror-finished PVD gold, and daily waterproof endurance.'}
            </p>
          </div>

          {/* 3 Sequential Detail Cards */}
          <div className="space-y-4">
            <div
              data-solitaire-step
              className="p-4 rounded-2xl bg-[#12110e] border border-[#c9a45c]/20 flex items-start gap-4 will-change-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-[#c9a45c]/12 border border-[#c9a45c]/35 flex items-center justify-center text-[#c9a45c] shrink-0">
                <Gem className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#c9a45c] font-mono block">
                  01 • Brilliance &amp; Cut
                </span>
                <h3 className="font-serif text-lg text-[#f1dcd0] mt-0.5">
                  {product?.stone || 'AAA+ Ideal Brilliant-Cut Zirconia'}
                </h3>
                <p className="text-xs text-[#f1dcd0]/60 mt-0.5">
                  High-refraction hand-set stones cut for diamond-grade fire under soft &amp; bright light.
                </p>
              </div>
            </div>

            <div
              data-solitaire-step
              className="p-4 rounded-2xl bg-[#12110e] border border-[#c9a45c]/20 flex items-start gap-4 will-change-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-[#c9a45c]/12 border border-[#c9a45c]/35 flex items-center justify-center text-[#c9a45c] shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#c9a45c] font-mono block">
                  02 • Alloy &amp; Plating
                </span>
                <h3 className="font-serif text-lg text-[#f1dcd0] mt-0.5">
                  {product?.purity || '18K Micro Gold PVD'} on {product?.metal || 'Hypoallergenic Core'}
                </h3>
                <p className="text-xs text-[#f1dcd0]/60 mt-0.5">
                  Vacuum-bonded gold layer that stays radiant against perfume, water, and humidity.
                </p>
              </div>
            </div>

            <div
              data-solitaire-step
              className="p-4 rounded-2xl bg-[#12110e] border border-[#c9a45c]/20 flex items-start gap-4 will-change-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-[#c9a45c]/12 border border-[#c9a45c]/35 flex items-center justify-center text-[#c9a45c] shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#c9a45c] font-mono block">
                  03 • Finishing Standard
                </span>
                <h3 className="font-serif text-lg text-[#f1dcd0] mt-0.5">
                  100% Waterproof &amp; Anti-Tarnish Seal
                </h3>
                <p className="text-xs text-[#f1dcd0]/60 mt-0.5">
                  Nickel-free, lead-free smooth comfort-fit polish inspected by hand prior to dispatch.
                </p>
              </div>
            </div>
          </div>

          <div data-solitaire-step className="pt-1 will-change-transform">
            <Link
              href={href}
              data-magnetic
              data-cursor="default"
              className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#c9a45c] hover:bg-[#d8b673] text-[#0a0a0a] text-xs font-semibold uppercase tracking-[0.22em] transition-colors"
            >
              <span>Inspect This Piece</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
