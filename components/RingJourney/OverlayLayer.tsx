'use client';

import React from 'react';
import { BOX_FRONT_LIP_TOP_PCT, JOURNEY_ASSET_PATHS } from '@/lib/journey/geometry';
import { BoxOpenPlaceholder, RingHeroPlaceholder } from './Placeholders';

interface OverlayLayerProps {
  topFrameRef: React.RefObject<HTMLDivElement | null>;
  ring1Ref: React.RefObject<HTMLDivElement | null>;
  ring1InRef: React.RefObject<HTMLDivElement | null>;
  glow1Ref: React.RefObject<HTMLDivElement | null>;
  refl1Ref: React.RefObject<HTMLDivElement | null>;
  boxFrontRef: React.RefObject<HTMLDivElement | null>;
  hasRingHero: boolean;
  hasBoxImage: boolean;
  frameWidth: number;
  frameHeight: number;
}

export default function OverlayLayer({
  topFrameRef,
  ring1Ref,
  ring1InRef,
  glow1Ref,
  refl1Ref,
  boxFrontRef,
  hasRingHero,
  hasBoxImage,
  frameWidth,
  frameHeight,
}: OverlayLayerProps) {
  return (
    <div className="fixed inset-0 pointer-events-none z-20" aria-hidden="true">
      <div
        ref={topFrameRef}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: frameWidth,
          height: frameHeight,
          transformOrigin: '0 0',
          pointerEvents: 'none',
        }}
      >
        {/* Flying Solitaire Ring (Hero -> Velvet Box) */}
        <div
          ref={ring1Ref}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1000,
            height: 1000,
            transformOrigin: '0 0',
            willChange: 'transform',
          }}
        >
          <div ref={ring1InRef} className="absolute inset-0 will-change-transform">
            {/* Warm Champagne-Gold Radial Glow (replaces sapphire blue) */}
            <div
              ref={glow1Ref}
              style={{
                position: 'absolute',
                left: '49.5%',
                top: '39%',
                width: '78%',
                height: '78%',
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                background:
                  'radial-gradient(closest-side, rgba(201,164,92,0.85), rgba(201,164,92,0.38) 45%, rgba(142,111,52,0.12) 72%, rgba(10,10,10,0) 100%)',
                filter: 'blur(8px)',
              }}
            />

            {/* Inverted Ring Reflection (Stage 1 only; fades quickly when flying to box) */}
            <div
              ref={refl1Ref}
              style={{
                position: 'absolute',
                inset: 0,
                transform: 'translateY(30%) scaleY(-0.55)',
                transformOrigin: '50% 50%',
                opacity: 0.32,
                WebkitMaskImage: 'linear-gradient(0deg, #000 0%, transparent 34%)',
                maskImage: 'linear-gradient(0deg, #000 0%, transparent 34%)',
                filter: 'blur(1.5px)',
              }}
            >
              {hasRingHero ? (
                <img
                  src={JOURNEY_ASSET_PATHS.ringHero}
                  alt=""
                  className="w-full h-full block object-contain"
                />
              ) : (
                <RingHeroPlaceholder className="w-full h-full block" />
              )}
            </div>

            {/* Sharp Hero Solitaire Ring Cutout */}
            <div className="absolute inset-0">
              {hasRingHero ? (
                <img
                  src={JOURNEY_ASSET_PATHS.ringHero}
                  alt="18K PVD Solitaire Ring"
                  className="w-full h-full block object-contain"
                />
              ) : (
                <RingHeroPlaceholder className="w-full h-full block" />
              )}
            </div>
          </div>
        </div>

        {/* Clipped Box Front Lip — overlaps ring band seamlessly inside Stage 2 box */}
        <div
          ref={boxFrontRef}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1000,
            height: 1000,
            clipPath: `inset(${BOX_FRONT_LIP_TOP_PCT}% 0 0 0)`,
            transformOrigin: '0 0',
            willChange: 'transform, opacity',
            display: 'none',
          }}
        >
          {hasBoxImage ? (
            <img
              src={JOURNEY_ASSET_PATHS.boxOpen}
              alt=""
              className="w-full h-full block object-contain"
            />
          ) : (
            <BoxOpenPlaceholder className="w-full h-full block" />
          )}
        </div>
      </div>
    </div>
  );
}
