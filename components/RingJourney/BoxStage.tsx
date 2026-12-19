'use client';

import React from 'react';
import Link from 'next/link';
import { JOURNEY_ASSET_PATHS, JOURNEY_COLORS, JourneyMode } from '@/lib/journey/geometry';
import { BoxOpenPlaceholder } from './Placeholders';

interface BoxStageProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  frameRef: React.RefObject<HTMLDivElement | null>;
  listRef: React.RefObject<HTMLUListElement | null>;
  boxBackRef: React.RefObject<HTMLDivElement | null>;
  headlineRef: React.RefObject<HTMLDivElement | null>;
  mode: JourneyMode;
  categories: Array<{ id: string; name: string; slug: string }>;
  hasBoxImage: boolean;
  isReducedMotion: boolean;
}

const DEFAULT_BOX_ITEMS = [
  { id: 'c1', name: 'Solitaire Rings', slug: 'solitaires' },
  { id: 'c2', name: 'Engagement Bands', slug: 'rings' },
  { id: 'c3', name: 'Pendant Sets', slug: 'necklaces' },
  { id: 'c4', name: 'Tennis Bracelets', slug: 'bracelets' },
  { id: 'c5', name: 'Bridal Bangles', slug: 'bangles-bracelets' },
  { id: 'c6', name: 'Statement Earrings', slug: 'earrings' },
  { id: 'c7', name: 'Mangalsutra', slug: 'mangalsutra' },
  { id: 'c8', name: 'Clearance Archive', slug: 'all' },
];

export default function BoxStage({
  sectionRef,
  frameRef,
  listRef,
  boxBackRef,
  headlineRef,
  mode,
  categories,
  hasBoxImage,
  isReducedMotion,
}: BoxStageProps) {
  const isMob = mode === 'mob';
  const items = (categories.length > 0 ? categories : DEFAULT_BOX_ITEMS).slice(0, 9);

  return (
    <section
      ref={sectionRef}
      id="journey-stage-box"
      aria-label="Open Velvet Box & Curated Collections"
      style={{
        backgroundColor: JOURNEY_COLORS.creamBg,
        color: JOURNEY_COLORS.creamInk,
      }}
      className={
        isReducedMotion
          ? 'relative w-full min-h-[100svh] overflow-hidden py-16 px-6'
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
        {/* Crawl-friendly category list (with thin hairline rules on desktop) */}
        <ul
          ref={listRef}
          style={
            isReducedMotion
              ? undefined
              : {
                  position: 'absolute',
                  left: isMob ? 22 : 57,
                  top: isMob ? 404 : 196,
                  listStyle: 'none',
                  fontSize: isMob ? 12 : 17,
                  color: JOURNEY_COLORS.creamInk,
                  zIndex: 2,
                }
          }
          className={isReducedMotion ? 'max-w-sm space-y-3 mb-10 text-base' : undefined}
        >
          {items.map((cat) => (
            <li
              key={cat.id}
              style={
                isReducedMotion
                  ? { opacity: 1 }
                  : {
                      height: isMob ? 32 : 58,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      opacity: 0,
                    }
              }
            >
              <Link
                href={`/category/${cat.slug}`}
                style={{ width: isMob ? 'auto' : 200 }}
                className="font-serif whitespace-nowrap hover:text-[#8e6f34] transition-colors"
              >
                {cat.name}.
              </Link>
              {!isMob && !isReducedMotion && (
                <i
                  aria-hidden="true"
                  style={{
                    display: 'block',
                    width: 73,
                    height: 1,
                    background: 'rgba(26, 20, 16, 0.45)',
                  }}
                />
              )}
            </li>
          ))}
        </ul>

        {/* Open Jewellery Box Back Layer */}
        <div
          ref={boxBackRef}
          style={
            isReducedMotion
              ? { width: 320, height: 320, margin: '0 auto' }
              : {
                  position: 'absolute',
                  left: isMob ? 121 : 108,
                  top: isMob ? 377 : 24,
                  width: isMob ? 340 : 888,
                  height: isMob ? 340 : 888,
                  transformOrigin: '0 0',
                }
          }
        >
          {hasBoxImage ? (
            <img
              src={JOURNEY_ASSET_PATHS.boxOpen}
              alt="Open Shree velvet jewellery box"
              className="w-full h-full block object-contain"
            />
          ) : (
            <BoxOpenPlaceholder className="w-full h-full block" />
          )}
        </div>

        {/* Display Headline with line-by-line grey -> espresso/gold color reveal */}
        <div
          ref={headlineRef}
          style={
            isReducedMotion
              ? { color: JOURNEY_COLORS.creamInk }
              : {
                  position: 'absolute',
                  left: isMob ? 22 : 858,
                  top: isMob ? 74 : 168,
                  fontSize: isMob ? 60 : 110,
                  fontWeight: 900,
                  lineHeight: 0.86,
                  letterSpacing: '-0.018em',
                  transform: 'scaleY(1.18)',
                  transformOrigin: '0 0',
                  whiteSpace: 'nowrap',
                }
          }
          className="font-serif select-none"
        >
          <div data-c="ink" style={{ opacity: isReducedMotion ? 1 : 0, color: isReducedMotion ? JOURNEY_COLORS.creamInk : JOURNEY_COLORS.headlineGrey }}>
            RADI
          </div>
          <div data-c="ink" style={{ opacity: isReducedMotion ? 1 : 0, color: isReducedMotion ? JOURNEY_COLORS.creamInk : JOURNEY_COLORS.headlineGrey }}>
            ANCE
          </div>
          <div data-c="accent" style={{ opacity: isReducedMotion ? 1 : 0, color: isReducedMotion ? JOURNEY_COLORS.gold : JOURNEY_COLORS.headlineGrey }}>
            IN G
          </div>
          <div style={{ opacity: isReducedMotion ? 1 : 0, color: isReducedMotion ? JOURNEY_COLORS.creamInk : JOURNEY_COLORS.headlineGrey }}>
            <span data-c="accent" style={{ color: isReducedMotion ? JOURNEY_COLORS.gold : JOURNEY_COLORS.headlineGrey }}>
              OLD
            </span>{' '}
            FOR
          </div>
          <div data-c="ink" style={{ opacity: isReducedMotion ? 1 : 0, color: isReducedMotion ? JOURNEY_COLORS.creamInk : JOURNEY_COLORS.headlineGrey }}>
            YOU.
          </div>
        </div>
      </div>
    </section>
  );
}
