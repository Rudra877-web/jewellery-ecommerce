'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const STORY_COPY =
  'Born in Mumbai for modern rituals, every Shree creation marries waterproof 18K PVD radiance with diamond-grade brilliance—sculpted to shine effortlessly through dawn, celebration, and midnight.';

/**
 * Storytelling Editorial Section
 * - Pinned scroll experience where individual words illuminate one-by-one (opacity scrub)
 * - Background shifts subtly from #0a0a0a into deep sapphire midnight silk (#070d19) with parallax waves
 */
export default function Story() {
  const sectionRef = useRef<HTMLElement>(null);
  const silkBackRef = useRef<HTMLDivElement>(null);
  const silkWaveRef = useRef<HTMLDivElement>(null);
  const toneOverlayRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const words = STORY_COPY.split(' ');

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      const wordSpans = section.querySelectorAll<HTMLElement>('[data-story-word]');
      if (wordSpans.length === 0) return;

      /**
       * Pinned Storytelling Scrub Timeline
       * - Trigger: section top hits viewport top
       * - Pin: true for +=125% scroll range
       * - Words transition opacity 0.16 -> 1 sequentially across scroll progress
       * - Deep midnight silk tone & parallax drift smoothly on scrub
       */
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=125%',
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Shift backdrop from obsidian #0a0a0a into dark midnight silk tint
      tl.fromTo(
        toneOverlayRef.current,
        { opacity: 0 },
        { opacity: 1, ease: 'none', duration: 0.35 },
        0
      );

      // Slow parallax silk drape motion (transform only)
      tl.fromTo(
        silkBackRef.current,
        { yPercent: -8, scale: 1.04 },
        { yPercent: 8, scale: 1.12, ease: 'none' },
        0
      );

      tl.fromTo(
        silkWaveRef.current,
        { xPercent: -4, yPercent: 6 },
        { xPercent: 4, yPercent: -6, ease: 'none' },
        0
      );

      // Word-by-word illumination
      tl.fromTo(
        wordSpans,
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.035,
          duration: 0.25,
          ease: 'none',
        },
        0.05
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-label="Our Atelier Craftsmanship Story"
      className="relative min-h-[100svh] bg-[#0a0a0a] text-[#f1dcd0] flex items-center justify-center overflow-hidden border-b border-[#c9a45c]/15 py-20"
    >
      {/* Smooth Midnight Blue Tone Layer (#070d19) faded in on scroll */}
      <div
        ref={toneOverlayRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-[#070d19] will-change-opacity ${
          reducedMotion ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Lightweight Parallax Dark-Blue Silk Backdrop */}
      <div
        ref={silkBackRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_30%,rgba(23,44,82,0.45)_0%,rgba(7,13,25,0)_58%),radial-gradient(ellipse_at_78%_72%,rgba(201,164,92,0.12)_0%,rgba(7,13,25,0)_55%)] will-change-transform"
      />

      <div
        ref={silkWaveRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-10%] top-1/4 h-[60%] opacity-35 will-change-transform"
      >
        <svg viewBox="0 0 1200 420" fill="none" className="w-full h-full">
          <path
            d="M0 240C240 120 420 340 680 210C920 90 1050 280 1200 180"
            stroke="url(#silkGrad1)"
            strokeWidth="1.5"
          />
          <path
            d="M0 300C280 180 480 390 740 250C980 120 1100 320 1200 220"
            stroke="url(#silkGrad2)"
            strokeWidth="1"
          />
          <defs>
            <linearGradient id="silkGrad1" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1b345c" stopOpacity="0" />
              <stop offset="50%" stopColor="#c9a45c" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#1b345c" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="silkGrad2" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#35558d" stopOpacity="0" />
              <stop offset="50%" stopColor="#f1dcd0" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#35558d" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Editorial Story Typography */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 sm:px-10 text-center space-y-8">
        <span className="text-[10.5px] uppercase tracking-[0.35em] text-[#c9a45c] font-semibold block">
          The Atelier Ethos
        </span>

        <p className="font-serif text-3xl sm:text-5xl lg:text-[3.5rem] font-normal leading-[1.22] text-[#f1dcd0]">
          {words.map((word, idx) => (
            <span
              key={idx}
              data-story-word
              className={`inline-block mr-[0.26em] will-change-opacity ${
                word.toLowerCase().includes('18k') ||
                word.toLowerCase().includes('shree') ||
                word.toLowerCase().includes('diamond')
                  ? 'text-[#c9a45c] italic'
                  : ''
              }`}
            >
              {word}
            </span>
          ))}
        </p>

        <div className="pt-2 text-[11px] uppercase tracking-[0.28em] text-[#f1dcd0]/50">
          Waterproof • Anti-Tarnish • Crafted in 18K PVD
        </div>
      </div>
    </section>
  );
}
