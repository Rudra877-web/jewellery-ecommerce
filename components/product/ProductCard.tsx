'use client';

import React from 'react';
import { ProductData } from '@/types/jewellery';
import LuxuryProductCard from '@/components/ProductCard';

interface ProductCardProps {
  product: ProductData;
  indexLabel?: string;
}

/**
 * Unified ProductCard entry point delegating to LuxuryProductCard
 * so all catalog grids share clip-path reveals, crossfade, 3D tilt, and fly-to-cart.
 */
export default function ProductCard({ product, indexLabel }: ProductCardProps) {
  return <LuxuryProductCard product={product} indexLabel={indexLabel} />;
}
