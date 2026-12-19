'use client';

import React, { useState } from 'react';
import { HeroSlideData } from '@/types/jewellery';
import Preloader from '@/components/Loader';
import Hero from '@/components/Hero';
import type { RingAssetMode } from '@/components/RingViewer/detectRingAsset';

interface HomeShowcaseProps {
  slides: HeroSlideData[];
  brandName?: string;
  ringAssetMode?: RingAssetMode;
}

/**
 * Coordinates Preloader curtain finish with Hero masked split-text entrance reveal.
 */
export default function HomeShowcase({ slides, brandName, ringAssetMode }: HomeShowcaseProps) {
  const [heroReady, setHeroReady] = useState(false);

  return (
    <>
      <Preloader brandName={brandName} onComplete={() => setHeroReady(true)} />
      <Hero slides={slides} ready={heroReady} ringAssetMode={ringAssetMode} />
    </>
  );
}
