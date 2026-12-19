'use client';

import React from 'react';
import Link from 'next/link';
import { CategoryData } from '@/types/jewellery';
import { handleImageError, CATEGORY_FALLBACK_IMAGES, FALLBACK_JEWELLERY_IMAGE } from '@/lib/image-fallback';

interface CategoriesSectionProps {
  categories: CategoryData[];
}

export default function CategoriesSection({ categories }: CategoriesSectionProps) {
  return (
    <section className="py-12 sm:py-20 bg-[#0a0a0a] text-[#f1dcd0] border-b border-[#c9a45c]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2 sm:space-y-3">
          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.3em] uppercase text-[#c9a45c]">
            Exquisite Craftsmanship
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-[#f1dcd0]">
            Curated Collections
          </h2>
          <div className="w-12 sm:w-16 h-0.5 bg-[#c9a45c] mx-auto rounded-full mt-1.5" />
          <p className="text-xs sm:text-sm text-[#f1dcd0]/65 font-light pt-1">
            Explore waterproof, anti-tarnish fashion jewellery crafted with 18K micro gold PVD plating and sparkling AAA+ stones.
          </p>
        </div>

        {/* Mobile Horizontal Quick-Browse Category Pills (< sm) */}
        <div className="flex sm:hidden overflow-x-auto gap-3 pb-4 mb-6 no-scrollbar -mx-4 px-4 snap-x snap-mandatory">
          {categories.map((cat) => (
            <Link
              key={`pill-${cat.id}`}
              href={`/category/${cat.slug}`}
              className="flex flex-col items-center flex-shrink-0 snap-start group"
            >
              <div className="w-16 h-16 rounded-full overflow-hidden p-0.5 bg-gradient-to-tr from-[#D4AF37] to-[#E6CA65] shadow-sm group-active:scale-95 transition-transform">
                <div className="w-full h-full rounded-full overflow-hidden bg-white">
                  <img
                    src={cat.image || CATEGORY_FALLBACK_IMAGES[cat.slug] || FALLBACK_JEWELLERY_IMAGE}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    loading="lazy"
                    onError={(e) => handleImageError(e, CATEGORY_FALLBACK_IMAGES[cat.slug] || FALLBACK_JEWELLERY_IMAGE)}
                  />
                </div>
              </div>
              <span className="text-[11px] font-medium text-[#f1dcd0]/85 mt-1.5 max-w-[70px] text-center truncate group-hover:text-[#c9a45c]">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-6 lg:gap-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group flex flex-col items-center text-center focus:outline-none"
            >
              {/* Card Image Container */}
              <div className="relative w-full aspect-[4/5] rounded-xl sm:rounded-2xl overflow-hidden bg-stone-100 border border-stone-200/80 group-hover:border-[#D4AF37] shadow-sm group-hover:shadow-xl transition-all duration-500">
                <img
                  src={cat.image || CATEGORY_FALLBACK_IMAGES[cat.slug] || FALLBACK_JEWELLERY_IMAGE}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  loading="lazy"
                  onError={(e) => handleImageError(e, CATEGORY_FALLBACK_IMAGES[cat.slug] || FALLBACK_JEWELLERY_IMAGE)}
                />
                {/* Subtle Luxury Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent group-hover:from-stone-950/90 transition-colors" />

                {/* Floating Content inside Image bottom */}
                <div className="absolute bottom-3 sm:bottom-4 left-0 right-0 px-2 sm:px-3 text-center">
                  <h3 className="font-serif text-base sm:text-xl font-semibold text-white tracking-wide group-hover:text-[#E6CA65] transition-colors leading-tight">
                    {cat.name}
                  </h3>
                  {cat._count?.products !== undefined && (
                    <span className="text-[10px] sm:text-[11px] text-stone-300 font-light tracking-wider block mt-0.5">
                      {cat._count.products} Designs
                    </span>
                  )}
                </div>
              </div>

              {/* Text label below card for mobile clarity */}
              <div className="mt-2.5 sm:mt-3.5 flex items-center gap-1 text-[11px] sm:text-xs uppercase tracking-widest font-medium text-[#f1dcd0]/80 group-hover:text-[#c9a45c] transition-colors">
                <span>View {cat.name}</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
