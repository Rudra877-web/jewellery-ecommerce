'use client';

import React from 'react';
import Link from 'next/link';
import { JOURNEY_COLORS, JourneyMode } from '@/lib/journey/geometry';
import { ProductData } from '@/types/jewellery';
import { useCartStore } from '@/lib/cart-store';

interface HeroStageProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  frameRef: React.RefObject<HTMLDivElement | null>;
  ghostRef: React.RefObject<HTMLHeadingElement | null>;
  taglineRef: React.RefObject<HTMLDivElement | null>;
  scrollBtnRef: React.RefObject<HTMLButtonElement | null>;
  cartBtnRef: React.RefObject<HTMLDivElement | null>;
  mode: JourneyMode;
  taglineText: string;
  ghostText: string;
  featuredProduct?: ProductData | null;
  onScrollNext: () => void;
  isReducedMotion: boolean;
}

export default function HeroStage({
  sectionRef,
  frameRef,
  ghostRef,
  taglineRef,
  scrollBtnRef,
  cartBtnRef,
  mode,
  taglineText,
  ghostText,
  featuredProduct,
  onScrollNext,
  isReducedMotion,
}: HeroStageProps) {
  const addItem = useCartStore((s) => s.addItem);
  const isMob = mode === 'mob';

  const handleAddFeatured = () => {
    if (!featuredProduct) return;
    addItem(
      {
        id: featuredProduct.id,
        sku: featuredProduct.sku,
        name: featuredProduct.name,
        slug: featuredProduct.slug,
        price: featuredProduct.clearancePrice || featuredProduct.price,
        mrp: featuredProduct.mrp,
        image: featuredProduct.images[0] || '/products/cushion-solitaire-ring.jpg',
        metal: featuredProduct.metal,
        purity: featuredProduct.purity,
        weightGrams: featuredProduct.weightGrams,
        stock: featuredProduct.stock,
      },
      1
    );
  };

  return (
    <section
      ref={sectionRef}
      id="journey-stage-hero"
      aria-label="Solitaire Atelier Hero"
      style={{ backgroundColor: JOURNEY_COLORS.darkBg, color: JOURNEY_COLORS.champagneText }}
      className={
        isReducedMotion
          ? 'relative w-full min-h-[100svh] overflow-hidden flex flex-col items-center justify-center py-24 px-6'
          : 'absolute inset-0 overflow-hidden will-change-transform'
      }
    >
      <div
        ref={frameRef}
        style={
          isReducedMotion
            ? undefined
            : {
                position: 'absolute',
                left: 0,
                top: 0,
                width: isMob ? 390 : 1440,
                height: isMob ? 844 : 900,
                transformOrigin: '0 0',
              }
        }
      >
        {/* Giant Gold-Gradient Editorial Ghost Word behind the ring */}
        <h1
          ref={ghostRef}
          style={
            isReducedMotion
              ? {
                  backgroundImage:
                    'linear-gradient(180deg, #f5e2ba 0%, #c9a45c 48%, #73541c 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }
              : {
                  position: 'absolute',
                  left: 0,
                  width: isMob ? 390 : 1440,
                  top: isMob ? 258 : 128,
                  fontSize: isMob ? 62 : 162,
                  fontWeight: 900,
                  lineHeight: 1,
                  letterSpacing: '-0.02em',
                  textAlign: 'center',
                  backgroundImage:
                    'linear-gradient(180deg, #f5e2ba 0%, #c9a45c 48%, #73541c 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }
          }
          className="font-serif select-none pointer-events-none"
        >
          {ghostText}
        </h1>

        {/* Vertical Gold-Lined Tagline (Right side) */}
        <div
          ref={taglineRef}
          style={
            isReducedMotion
              ? undefined
              : {
                  position: 'absolute',
                  left: isMob ? 366 : 1371,
                  top: isMob ? 300 : 212,
                  width: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: isMob ? 14 : 24,
                }
          }
          className={isReducedMotion ? 'mt-6 flex items-center gap-3' : undefined}
        >
          <i
            aria-hidden="true"
            style={{
              width: 1,
              height: isMob ? 46 : 76,
              background: 'rgba(241, 220, 208, 0.72)',
              display: 'block',
            }}
          />
          <span
            style={
              isReducedMotion
                ? undefined
                : {
                    writingMode: 'vertical-rl',
                    fontSize: isMob ? 10 : 13,
                    letterSpacing: isMob ? '0.28em' : '0.34em',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                    color: 'rgba(241, 220, 208, 0.85)',
                  }
            }
            className="font-serif"
          >
            {taglineText}
          </span>
        </div>

        {/* Bottom-Left Scroll Trigger Button */}
        {!isReducedMotion && (
          <button
            ref={scrollBtnRef}
            type="button"
            onClick={onScrollNext}
            aria-label="Scroll to open box stage"
            style={{
              position: 'absolute',
              left: isMob ? 20 : 57,
              top: isMob ? 560 : 551,
              width: isMob ? 46 : 64,
              height: isMob ? 46 : 64,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
            }}
            className="border border-[#f1dcd0]/80 text-[#f1dcd0] hover:border-[#c9a45c] hover:text-[#c9a45c] transition-colors pointer-events-auto"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              style={{ width: isMob ? 17 : 22, height: isMob ? 17 : 22 }}
              aria-hidden="true"
            >
              <path d="M12 4v15M6 13l6 6 6-6" />
            </svg>
          </button>
        )}

        {/* Centered CTA Pill */}
        <div
          ref={cartBtnRef}
          style={
            isReducedMotion
              ? undefined
              : {
                  position: 'absolute',
                  left: isMob ? 117 : 622,
                  top: isMob ? 700 : 750,
                  width: isMob ? 156 : 196,
                  height: isMob ? 46 : 53,
                }
          }
          className="pointer-events-auto mt-8 lg:mt-0"
        >
          {featuredProduct ? (
            <button
              type="button"
              onClick={handleAddFeatured}
              data-magnetic
              className="w-full h-full rounded-full border border-[#c9a45c]/80 text-[#f1dcd0] hover:bg-[#c9a45c] hover:text-[#0a0a0a] font-serif text-[16px] lg:text-[19px] tracking-[0.02em] grid place-items-center transition-colors shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
            >
              Add to Cart
            </button>
          ) : (
            <Link
              href="/category/solitaires"
              data-magnetic
              className="w-full h-full rounded-full border border-[#c9a45c]/80 text-[#f1dcd0] hover:bg-[#c9a45c] hover:text-[#0a0a0a] font-serif text-[16px] lg:text-[19px] tracking-[0.02em] grid place-items-center transition-colors shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
            >
              Explore Ring
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
