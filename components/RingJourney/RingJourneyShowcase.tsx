'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Preloader from '@/components/Loader';
import RingJourney from '@/components/RingJourney';
import { JourneyAssetManifest } from '@/lib/journey/assets';
import { CategoryData, HeroSlideData, ProductData } from '@/types/jewellery';

interface RingJourneyShowcaseProps {
  slides: HeroSlideData[];
  categories: CategoryData[];
  featuredProducts: ProductData[];
  brandName?: string;
  assetManifest: JourneyAssetManifest;
}

const emptySubscribe = () => () => {};

function getSkipPreloaderSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.has('pos') || params.get('calibrate') === '1';
}

/**
 * Coordinates `<Preloader />` curtain finish with `<RingJourney />` intro reveal.
 * Automatically bypasses the splash curtain when `?pos=` or `?calibrate=1` is present.
 */
export default function RingJourneyShowcase({
  slides,
  categories,
  featuredProducts,
  brandName,
  assetManifest,
}: RingJourneyShowcaseProps) {
  const skipPreloader = useSyncExternalStore(
    emptySubscribe,
    getSkipPreloaderSnapshot,
    () => false
  );
  const [journeyReady, setJourneyReady] = useState(false);

  useEffect(() => {
    if (skipPreloader && !journeyReady) {
      const raf = window.requestAnimationFrame(() => setJourneyReady(true));
      return () => window.cancelAnimationFrame(raf);
    }
  }, [skipPreloader, journeyReady]);

  return (
    <>
      {!skipPreloader && (
        <Preloader brandName={brandName} onComplete={() => setJourneyReady(true)} />
      )}
      <RingJourney
        ready={journeyReady || skipPreloader}
        brandName={brandName}
        slides={slides}
        categories={categories}
        featuredProducts={featuredProducts}
        assetManifest={assetManifest}
      />
    </>
  );
}
