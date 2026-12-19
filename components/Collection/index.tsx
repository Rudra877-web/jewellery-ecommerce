'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CategoryData } from '@/types/jewellery';
import { CATEGORY_FALLBACK_IMAGES, FALLBACK_JEWELLERY_IMAGE, handleImageError } from '@/lib/image-fallback';
import { gsap, LUXURY_EASE } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

interface CollectionProps {
  categories: CategoryData[];
}

/**
 * Pinned Horizontal-Scroll Curated Collections Showcase
 * - Desktop (>=1024px): Pinned ScrollTrigger glides collection cards horizontally with inner clip-path + counter pills.
 * - Mobile (<1024px): Touch-native horizontal snap-scroll carousel.
 */
export default function Collection({ categories }: CollectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || reducedMotion || categories.length === 0) return;

    const ctx = gsap.context(() => {
      const cards = track.querySelectorAll<HTMLElement>('[data-col-card]');
      if (cards.length > 0) {
        /**
         * Collection Card Clip-Path Reveal
         * - Ease: power3.out once scrolled into view
         */
        gsap.fromTo(
          cards,
          { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.35 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.95,
            stagger: 0.08,
            ease: LUXURY_EASE.smooth,
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              once: true,
            },
          }
        );
      }

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const getScrollDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 140);
        if (getScrollDistance() <= 40) return;

        /**
         * Desktop Pinned Horizontal Collection Scroll
         * - Trigger: section top hits top top
         * - Pin: true, scrub: 1.05s
         * - Animates track translateX smoothly (GPU transform only)
         */
        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: 1.05,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      });

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, [categories.length, reducedMotion]);

  if (categories.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-label="Curated Collections Horizontal Showcase"
      className="relative bg-[#0a0a0a] text-[#f1dcd0] py-16 sm:py-24 overflow-hidden border-b border-[#c9a45c]/15"
    >
      {/* Section Header */}
      <div
        ref={headerRef}
        className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-12 mb-10 sm:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div className="space-y-2">
          <span className="text-[10.5px] uppercase tracking-[0.32em] text-[#c9a45c] font-semibold block">
            Maison Chapters
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal text-[#f1dcd0]">
            Curated Collections
          </h2>
        </div>

        <Link
          href="/category/all"
          data-cursor="default"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#c9a45c] hover:text-[#f1dcd0] transition-colors self-start sm:self-auto"
        >
          <span>Explore All Chapters</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Horizontal Track (Pinned scrub on desktop, touch snap on mobile) */}
      <div className="w-full overflow-x-auto lg:overflow-visible no-scrollbar px-5 sm:px-10 lg:px-12">
        <div
          ref={trackRef}
          className="flex gap-5 sm:gap-7 lg:gap-8 w-max snap-x snap-mandatory lg:snap-none will-change-transform pb-4"
        >
          {categories.map((cat, idx) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              data-col-card
              data-cursor="view"
              className="group relative w-[250px] sm:w-[300px] lg:w-[330px] aspect-[4/5] rounded-2xl overflow-hidden bg-[#12110e] border border-[#c9a45c]/25 hover:border-[#c9a45c] flex-shrink-0 snap-start transition-colors duration-500 will-change-transform"
            >
              <img
                src={cat.image || CATEGORY_FALLBACK_IMAGES[cat.slug] || FALLBACK_JEWELLERY_IMAGE}
                alt={cat.name}
                loading="lazy"
                onError={(e) =>
                  handleImageError(e, CATEGORY_FALLBACK_IMAGES[cat.slug] || FALLBACK_JEWELLERY_IMAGE)
                }
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-108"
              />

              {/* Dark Vignette */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/25 to-transparent opacity-90" />

              {/* Chapter Counter (01, 02, 03...) */}
              <span className="absolute top-4 left-4 text-[11px] font-mono tracking-[0.25em] text-[#c9a45c] bg-[#0a0a0a]/80 backdrop-blur-sm px-2.5 py-1 rounded-full border border-[#c9a45c]/35">
                {String(idx + 1).padStart(2, '0')}
              </span>

              {/* Bottom Title & Count */}
              <div className="absolute bottom-5 inset-x-5 space-y-1">
                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#f1dcd0] group-hover:text-[#c9a45c] transition-colors leading-tight">
                  {cat.name}
                </h3>
                <div className="flex items-center justify-between text-[11px] text-[#f1dcd0]/65">
                  <span>
                    {cat._count?.products !== undefined ? `${cat._count.products} Designs` : 'View Collection'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#c9a45c] transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
