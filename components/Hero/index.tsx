'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowRight, Sparkles, ChevronDown } from 'lucide-react';
import { HeroSlideData } from '@/types/jewellery';
import { gsap, LUXURY_EASE, LUXURY_DURATION, ScrollTrigger } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';
import type { RingAssetMode } from '@/components/RingViewer/detectRingAsset';

// Dynamically load full-bleed RingViewer on client so SSR stays instant
const RingViewer = dynamic(() => import('@/components/RingViewer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center pt-[10vh]">
      <div className="w-48 h-48 rounded-full border border-[#c9a45c]/20 bg-[radial-gradient(circle,rgba(201,164,92,0.14)_0%,rgba(10,10,10,0)_70%)] animate-pulse" />
    </div>
  ),
});

interface HeroProps {
  slides?: HeroSlideData[];
  /** Signals Hero line-by-line split-text entrance once Preloader curtain finishes */
  ready?: boolean;
  /** Optional server-resolved RingViewer asset mode */
  ringAssetMode?: RingAssetMode;
}

const AMBIENT_SPARKLES = [
  { top: '20%', left: '16%', size: 4, delay: '0s' },
  { top: '26%', left: '80%', size: 3, delay: '1.1s' },
  { top: '64%', left: '14%', size: 3, delay: '0.6s' },
  { top: '68%', left: '84%', size: 5, delay: '1.8s' },
  { top: '42%', left: '88%', size: 3, delay: '2.4s' },
  { top: '18%', left: '52%', size: 3, delay: '0.9s' },
];

export default function Hero({ slides = [], ready = true, ringAssetMode }: HeroProps) {
  const reducedMotion = useReducedMotion();

  const heroSectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef<number>(0);

  const eyebrowRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const copyClusterRef = useRef<HTMLDivElement>(null);

  const primarySlide = slides[0];
  const secondarySlides = slides.slice(0, 3);

  // 1. Masked Split-Text Entrance Reveal (fires once Preloader curtain parts)
  useEffect(() => {
    if (!ready) return;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set(
          [
            eyebrowRef.current,
            line1Ref.current,
            line2Ref.current,
            subtitleRef.current,
            ctaWrapRef.current,
            scrollHintRef.current,
          ],
          { opacity: 1, y: 0, yPercent: 0 }
        );
        return;
      }

      /**
       * Hero Split-Text Reveal Timeline
       * - Trigger: Preloader curtain completion (`ready === true`)
       * - Duration: ~1.35s total sequence
       * - Ease: expo.out (masked headline lines) / power3.out (eyebrow, subtitle, CTA)
       */
      const introTl = gsap.timeline({ delay: 0.08 });

      introTl
        .fromTo(
          eyebrowRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.85, ease: LUXURY_EASE.smooth },
          0
        )
        .fromTo(
          line1Ref.current,
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: LUXURY_DURATION.curtain, ease: LUXURY_EASE.dramatic },
          0.12
        )
        .fromTo(
          line2Ref.current,
          { yPercent: 112, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: LUXURY_DURATION.curtain, ease: LUXURY_EASE.dramatic },
          0.26
        )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.9, ease: LUXURY_EASE.smooth },
          0.46
        )
        .fromTo(
          ctaWrapRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.85, ease: LUXURY_EASE.smooth },
          0.58
        )
        .fromTo(
          scrollHintRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.8, ease: LUXURY_EASE.subtle },
          0.74
        );
    }, heroSectionRef);

    return () => ctx.revert();
  }, [ready, reducedMotion]);

  // 2. Pinned Full-Viewport Hero Scroll-Scrub Timeline
  useEffect(() => {
    const heroEl = heroSectionRef.current;
    if (!heroEl) return;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        progressRef.current = 0;
        return;
      }

      /**
       * Hero Pinned ScrollTrigger Scrub Timeline
       * - Trigger: Hero section top hits viewport top
       * - Pin: true for +=145% scroll distance
       * - Scrub: 1.05s luxury smoothing
       * - Drives: decoupled RingViewer progressRef (0 -> 1 = 360° Y-turn + clamped zoom),
       *           radial gold glow bloom, subtle editorial parallax, and scroll hint fade out.
       */
      const scrubTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          start: 'top top',
          end: '+=145%',
          pin: true,
          scrub: 1.05,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
          },
        },
      });

      scrubTl.fromTo(
        glowRef.current,
        { scale: 0.92, opacity: 0.55 },
        { scale: 1.15, opacity: 0.85, ease: 'none' },
        0
      );

      scrubTl.to(
        copyClusterRef.current,
        { y: -22, opacity: 0.88, ease: 'none' },
        0
      );

      scrubTl.to(
        scrollHintRef.current,
        { opacity: 0, y: 8, duration: 0.14, ease: LUXURY_EASE.smooth },
        0
      );
    }, heroSectionRef);

    return () => {
      ScrollTrigger.refresh();
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={heroSectionRef}
      aria-label="Haute Joaillerie Solitaire Hero"
      className="relative w-full h-[100svh] bg-[#0a0a0a] text-[#f1dcd0] overflow-hidden flex flex-col items-center justify-between pt-20 pb-5 sm:pt-24 sm:pb-8"
    >
      {/* LAYER 0: Full-Bleed Centered RingViewer Stage (behind typography) */}
      <div className="absolute inset-0 z-0 w-full h-full">
        <RingViewer progressRef={progressRef} initialAssetMode={ringAssetMode} className="w-full h-full" />
      </div>

      {/* LAYER 1: Soft Gold Radial Halo centered directly behind/under the ring (~55% from top) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1] w-[320px] h-[320px] sm:w-[540px] sm:h-[540px] lg:w-[680px] lg:h-[680px] rounded-full bg-[radial-gradient(circle,rgba(201,164,92,0.22)_0%,rgba(201,164,92,0.08)_38%,rgba(10,10,10,0)_72%)] blur-2xl mix-blend-screen will-change-transform"
      />

      {/* Subtle Floating Gold Dust Sparkles */}
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
          {AMBIENT_SPARKLES.map((sp, i) => (
            <span
              key={i}
              style={{
                top: sp.top,
                left: sp.left,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: sp.delay,
              }}
              className={`absolute rounded-full bg-[#e7cfa0] opacity-40 animate-pulse shadow-[0_0_12px_rgba(201,164,92,0.75)] ${
                i >= 3 ? 'hidden sm:block' : ''
              }`}
            />
          ))}
        </div>
      )}

      {/* Subtle top-to-center legibility vignette so text stays crisp over metallic highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[48%] z-[3] bg-gradient-to-b from-[#0a0a0a]/80 via-[#0a0a0a]/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] z-[3] bg-gradient-to-t from-[#0a0a0a]/90 via-[#0a0a0a]/45 to-transparent"
      />

      {/* LAYER 10 TOP: Centered Split-Text Editorial Headline sitting over/around upper half of the ring */}
      <div
        ref={copyClusterRef}
        className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center flex flex-col items-center pointer-events-none will-change-transform"
      >
        <div
          ref={eyebrowRef}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#c9a45c]/35 bg-[#0a0a0a]/65 backdrop-blur-md text-[#c9a45c] text-[9.5px] sm:text-[10.5px] tracking-[0.28em] uppercase font-medium mb-3 sm:mb-4"
        >
          <Sparkles className="w-3 h-3 text-[#c9a45c]" />
          <span>
            {primarySlide?.title ? primarySlide.title : 'Haute Joaillerie • 18K PVD Atelier'}
          </span>
        </div>

        <h1 className="font-serif text-[2.75rem] sm:text-7xl lg:text-[5.25rem] xl:text-[6rem] font-normal tracking-tight leading-[0.94] text-[#f1dcd0] drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
          <span className="block overflow-hidden pb-0.5">
            <span ref={line1Ref} className="block will-change-transform">
              One stone,
            </span>
          </span>
          <span className="block overflow-hidden pb-1.5">
            <span ref={line2Ref} className="block italic text-[#c9a45c] will-change-transform">
              every angle.
            </span>
          </span>
        </h1>
      </div>

      {/* LAYER 10 BOTTOM: Subtitle, Magnetic CTAs & Pulsing Scroll Cue below ring plinth */}
      <div className="relative z-10 max-w-2xl mx-auto px-5 sm:px-8 text-center flex flex-col items-center gap-3.5 sm:gap-4">
        <p
          ref={subtitleRef}
          className="text-[11px] sm:text-sm text-[#f1dcd0]/75 font-light max-w-md leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
        >
          {primarySlide?.subtitle ||
            'Sculpted in 18K micro-gold PVD with brilliant AAA+ solitaire facets. Waterproof, anti-tarnish artistry.'}
        </p>

        <div ref={ctaWrapRef} className="flex flex-col items-center gap-3 will-change-transform">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              href={primarySlide?.ctaLink || '/category/solitaires'}
              data-magnetic
              data-cursor="default"
              className="group inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 rounded-full bg-[#c9a45c] hover:bg-[#d8b673] text-[#0a0a0a] text-[10.5px] sm:text-xs font-semibold uppercase tracking-[0.22em] transition-colors shadow-[0_10px_35px_rgba(201,164,92,0.3)]"
            >
              <span>{primarySlide?.ctaText || 'Explore Solitaires'}</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/category/all"
              data-magnetic
              data-cursor="default"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-full border border-[#c9a45c]/40 bg-[#0a0a0a]/60 backdrop-blur-md hover:border-[#c9a45c] text-[#f1dcd0] hover:text-[#c9a45c] text-[10.5px] sm:text-xs uppercase tracking-[0.22em] transition-colors"
            >
              <span>All Creations</span>
            </Link>
          </div>

          {secondarySlides.length > 1 && (
            <div className="hidden sm:flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10.5px] text-[#f1dcd0]/55">
              <span className="uppercase tracking-[0.2em] text-[#c9a45c]/80 text-[9.5px]">
                Editions:
              </span>
              {secondarySlides.map((s) => (
                <Link
                  key={s.id}
                  href={s.ctaLink || '/category/all'}
                  className="hover:text-[#c9a45c] transition-colors underline decoration-[#c9a45c]/30 underline-offset-4"
                >
                  {s.title}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Pulsing Scroll Hint */}
        <div
          ref={scrollHintRef}
          className="flex flex-col items-center gap-1 text-center pointer-events-none select-none pt-1 will-change-transform"
        >
          <span className="text-[9.5px] sm:text-[10px] tracking-[0.35em] uppercase text-[#c9a45c]/90 font-medium animate-pulse">
            Scroll to turn the ring
          </span>
          <div className="flex flex-col items-center animate-pulse">
            <span className="w-px h-3.5 bg-gradient-to-b from-[#c9a45c] to-transparent" />
            <ChevronDown className="w-3.5 h-3.5 text-[#c9a45c]/80 -mt-1" />
          </div>
        </div>
      </div>
    </section>
  );
}
