'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X, RotateCcw, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ProductData, CategoryData } from '@/types/jewellery';
import LuxuryProductCard from '@/components/ProductCard';
import { gsap, LUXURY_EASE, LUXURY_DURATION } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';

interface CategoryViewProps {
  category: CategoryData;
  initialProducts: ProductData[];
  allCategories: CategoryData[];
}

const LUXURY_CUBIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function CategoryView({
  category,
  initialProducts,
}: CategoryViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reducedMotion = useReducedMotion();
  const { stop, start } = useSmoothScroll();

  const headerBannerRef = useRef<HTMLDivElement>(null);
  const titleInnerRef = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Split-text reveal for category banner
  useEffect(() => {
    const el = headerBannerRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      /**
       * Category Header Split-Text Reveal
       * - Ease: expo.out (1.05s) masked slide upward
       */
      const tl = gsap.timeline();
      if (titleInnerRef.current) {
        tl.fromTo(
          titleInnerRef.current,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: LUXURY_DURATION.curtain, ease: LUXURY_EASE.dramatic },
          0
        );
      }
      if (descRef.current) {
        tl.fromTo(
          descRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.85, ease: LUXURY_EASE.smooth },
          0.2
        );
      }
    }, headerBannerRef);

    return () => ctx.revert();
  }, [category.slug, reducedMotion]);

  // Lock Lenis when mobile filter drawer is open
  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
      stop();
    } else {
      document.body.style.overflow = '';
      start();
    }
    return () => {
      document.body.style.overflow = '';
      start();
    };
  }, [mobileDrawerOpen, stop, start]);

  // Read initial filter values from URL
  const selectedMetals = useMemo(() => searchParams.getAll('metal'), [searchParams]);
  const selectedPurities = useMemo(() => searchParams.getAll('purity'), [searchParams]);
  const selectedStones = useMemo(() => searchParams.getAll('stone'), [searchParams]);
  const selectedOccasions = useMemo(() => searchParams.getAll('occasion'), [searchParams]);
  const selectedGenders = useMemo(() => searchParams.getAll('gender'), [searchParams]);
  const inStockOnly = searchParams.get('inStock') === 'true';
  const sortOption = searchParams.get('sort') || 'bestseller';
  const searchFilter = (searchParams.get('search') || '').toLowerCase();

  // Dynamic filter options aggregated from products in this category
  const dynamicFacets = useMemo(() => {
    const metals = new Map<string, number>();
    const purities = new Map<string, number>();
    const stones = new Map<string, number>();
    const occasions = new Map<string, number>();
    const genders = new Map<string, number>();

    initialProducts.forEach((p) => {
      metals.set(p.metal, (metals.get(p.metal) || 0) + 1);
      purities.set(p.purity, (purities.get(p.purity) || 0) + 1);
      if (p.stone && p.stone !== 'None') {
        stones.set(p.stone, (stones.get(p.stone) || 0) + 1);
      }
      occasions.set(p.occasion, (occasions.get(p.occasion) || 0) + 1);
      genders.set(p.gender, (genders.get(p.gender) || 0) + 1);
    });

    return {
      metals: Array.from(metals.entries()).sort(),
      purities: Array.from(purities.entries()).sort(),
      stones: Array.from(stones.entries()).sort(),
      occasions: Array.from(occasions.entries()).sort(),
      genders: Array.from(genders.entries()).sort(),
    };
  }, [initialProducts]);

  // URL state updater
  const updateUrlParam = (key: string, values: string[] | string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);

    if (Array.isArray(values)) {
      values.forEach((v) => params.append(key, v));
    } else if (values !== null && values !== '') {
      params.set(key, values);
    }

    router.replace(`?${params.toString()}`, { scroll: false });
  };

  const toggleFacet = (key: string, currentValues: string[], val: string) => {
    const next = currentValues.includes(val)
      ? currentValues.filter((v) => v !== val)
      : [...currentValues, val];
    updateUrlParam(key, next);
  };

  const handleClearFilters = () => {
    const params = new URLSearchParams();
    if (sortOption !== 'bestseller') params.set('sort', sortOption);
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  // Filter and sort products (logic preserved 100%)
  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((p) => {
        if (searchFilter) {
          const match =
            p.name.toLowerCase().includes(searchFilter) ||
            p.description.toLowerCase().includes(searchFilter) ||
            p.metal.toLowerCase().includes(searchFilter) ||
            p.stone.toLowerCase().includes(searchFilter) ||
            p.sku.toLowerCase().includes(searchFilter);
          if (!match) return false;
        }
        if (inStockOnly && p.stock <= 0) return false;
        if (selectedMetals.length > 0 && !selectedMetals.includes(p.metal)) return false;
        if (selectedPurities.length > 0 && !selectedPurities.includes(p.purity)) return false;
        if (selectedStones.length > 0 && !selectedStones.includes(p.stone)) return false;
        if (selectedOccasions.length > 0 && !selectedOccasions.includes(p.occasion)) return false;
        if (selectedGenders.length > 0 && !selectedGenders.includes(p.gender)) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortOption === 'price-asc') return a.price - b.price;
        if (sortOption === 'price-desc') return b.price - a.price;
        if (sortOption === 'newest') {
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
        if (b.unitsSold !== a.unitsSold) return b.unitsSold - a.unitsSold;
        return (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0);
      });
  }, [
    initialProducts,
    searchFilter,
    inStockOnly,
    selectedMetals,
    selectedPurities,
    selectedStones,
    selectedOccasions,
    selectedGenders,
    sortOption,
  ]);

  const activeFiltersCount =
    selectedMetals.length +
    selectedPurities.length +
    selectedStones.length +
    selectedOccasions.length +
    selectedGenders.length +
    (inStockOnly ? 1 : 0);

  const renderFilterGroups = () => (
    <div className="space-y-6">
      {/* Header / Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-[#c9a45c]/20">
        <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#c9a45c]">
          Refine Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
        </span>
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-xs text-[#c9a45c] hover:text-[#f1dcd0] flex items-center gap-1 font-medium transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset All
          </button>
        )}
      </div>

      {/* In-stock toggle */}
      <div className="pb-4 border-b border-[#c9a45c]/15">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-medium text-[#f1dcd0]/85">In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => updateUrlParam('inStock', e.target.checked ? 'true' : null)}
            className="w-4 h-4 accent-[#c9a45c] rounded border-[#c9a45c]/40 bg-[#0a0a0a]"
          />
        </label>
      </div>

      {/* Metals Filter */}
      {dynamicFacets.metals.length > 0 && (
        <div className="pb-5 border-b border-[#c9a45c]/15 space-y-2.5">
          <h4 className="text-[11px] font-semibold text-[#f1dcd0]/90 uppercase tracking-[0.2em]">
            Base Material
          </h4>
          <div className="space-y-2">
            {dynamicFacets.metals.map(([metal, count]) => {
              const checked = selectedMetals.includes(metal);
              return (
                <label
                  key={metal}
                  className="flex items-center justify-between text-xs text-[#f1dcd0]/70 cursor-pointer hover:text-[#f1dcd0]"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFacet('metal', selectedMetals, metal)}
                      className="w-4 h-4 accent-[#c9a45c] rounded border-[#c9a45c]/40 bg-[#0a0a0a]"
                    />
                    <span>{metal}</span>
                  </div>
                  <span className="text-[#f1dcd0]/40 text-[11px]">({count})</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Purity Filter */}
      {dynamicFacets.purities.length > 0 && (
        <div className="pb-5 border-b border-[#c9a45c]/15 space-y-2.5">
          <h4 className="text-[11px] font-semibold text-[#f1dcd0]/90 uppercase tracking-[0.2em]">
            Finish / Plating
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {dynamicFacets.purities.map(([purity, count]) => {
              const checked = selectedPurities.includes(purity);
              return (
                <button
                  type="button"
                  key={purity}
                  onClick={() => toggleFacet('purity', selectedPurities, purity)}
                  className={`text-xs px-2.5 py-2 rounded-xl border flex items-center justify-between transition-colors ${
                    checked
                      ? 'border-[#c9a45c] bg-[#c9a45c]/15 text-[#c9a45c] font-semibold'
                      : 'border-[#c9a45c]/20 bg-[#0d0c0a] text-[#f1dcd0]/70 hover:border-[#c9a45c]/50'
                  }`}
                >
                  <span className="truncate">{purity}</span>
                  <span className="text-[10px] opacity-60">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Gemstones / Stones */}
      {dynamicFacets.stones.length > 0 && (
        <div className="pb-5 border-b border-[#c9a45c]/15 space-y-2.5">
          <h4 className="text-[11px] font-semibold text-[#f1dcd0]/90 uppercase tracking-[0.2em]">
            Gemstone &amp; Polki
          </h4>
          <div className="space-y-2">
            {dynamicFacets.stones.map(([stone, count]) => {
              const checked = selectedStones.includes(stone);
              return (
                <label
                  key={stone}
                  className="flex items-center justify-between text-xs text-[#f1dcd0]/70 cursor-pointer hover:text-[#f1dcd0]"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFacet('stone', selectedStones, stone)}
                      className="w-4 h-4 accent-[#c9a45c] rounded border-[#c9a45c]/40 bg-[#0a0a0a]"
                    />
                    <span>{stone}</span>
                  </div>
                  <span className="text-[#f1dcd0]/40 text-[11px]">({count})</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Occasion */}
      {dynamicFacets.occasions.length > 0 && (
        <div className="pb-5 border-b border-[#c9a45c]/15 space-y-2.5">
          <h4 className="text-[11px] font-semibold text-[#f1dcd0]/90 uppercase tracking-[0.2em]">
            Occasion
          </h4>
          <div className="space-y-2">
            {dynamicFacets.occasions.map(([occasion, count]) => {
              const checked = selectedOccasions.includes(occasion);
              return (
                <label
                  key={occasion}
                  className="flex items-center justify-between text-xs text-[#f1dcd0]/70 cursor-pointer hover:text-[#f1dcd0]"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFacet('occasion', selectedOccasions, occasion)}
                      className="w-4 h-4 accent-[#c9a45c] rounded border-[#c9a45c]/40 bg-[#0a0a0a]"
                    />
                    <span>{occasion}</span>
                  </div>
                  <span className="text-[#f1dcd0]/40 text-[11px]">({count})</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Gender */}
      {dynamicFacets.genders.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-[11px] font-semibold text-[#f1dcd0]/90 uppercase tracking-[0.2em]">
            Style For
          </h4>
          <div className="space-y-2">
            {dynamicFacets.genders.map(([gender, count]) => {
              const checked = selectedGenders.includes(gender);
              return (
                <label
                  key={gender}
                  className="flex items-center justify-between text-xs text-[#f1dcd0]/70 cursor-pointer hover:text-[#f1dcd0]"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFacet('gender', selectedGenders, gender)}
                      className="w-4 h-4 accent-[#c9a45c] rounded border-[#c9a45c]/40 bg-[#0a0a0a]"
                    />
                    <span>{gender}</span>
                  </div>
                  <span className="text-[#f1dcd0]/40 text-[11px]">({count})</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12 text-[#f1dcd0]">
      {/* Dark Luxury Header Banner with Split-Text Title */}
      <div
        ref={headerBannerRef}
        className="relative mb-8 sm:mb-10 p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-[#14120f] via-[#0e0d0b] to-[#0a0a0a] border border-[#c9a45c]/25 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(201,164,92,0.16)_0%,rgba(10,10,10,0)_70%)] blur-2xl"
        />

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#c9a45c] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Curated Atelier Catalogue</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal text-[#f1dcd0] tracking-tight overflow-hidden pb-1">
            <span ref={titleInnerRef} className="block will-change-transform">
              {category.name}
            </span>
          </h1>

          {category.description && (
            <p
              ref={descRef}
              className="text-xs sm:text-sm text-[#f1dcd0]/65 font-light max-w-2xl leading-relaxed"
            >
              {category.description}
            </p>
          )}
        </div>
      </div>

      {/* Dark Glass Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:px-5 rounded-2xl bg-[#11100e]/85 backdrop-blur-xl border border-[#c9a45c]/20 mb-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 bg-[#c9a45c] hover:bg-[#d8b673] text-[#0a0a0a] text-[11px] uppercase tracking-wider font-semibold rounded-full transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
          </button>

          <span className="text-xs text-[#f1dcd0]/60">
            Showing <strong className="text-[#c9a45c]">{filteredProducts.length}</strong> creations
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="sort-select"
            className="text-[11px] uppercase tracking-[0.18em] text-[#f1dcd0]/55 hidden sm:inline"
          >
            Sort
          </label>
          <select
            id="sort-select"
            value={sortOption}
            onChange={(e) => updateUrlParam('sort', e.target.value)}
            className="text-xs bg-[#0a0a0a] border border-[#c9a45c]/35 rounded-xl px-3 py-2 focus:outline-none focus:border-[#c9a45c] font-medium text-[#f1dcd0]"
          >
            <option value="bestseller">Best Selling First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Creations</option>
          </select>
        </div>
      </div>

      {/* Main Grid & Dark Glass Filter Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-1 bg-[#11100e]/90 backdrop-blur-xl p-6 rounded-2xl border border-[#c9a45c]/20 sticky top-24">
          {renderFilterGroups()}
        </aside>

        {/* Animated Product Grid with Framer Motion Layout */}
        <main className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="bg-[#11100e] rounded-2xl p-10 sm:p-14 text-center border border-[#c9a45c]/20 space-y-4">
              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#f1dcd0]">
                No matching creations found
              </h3>
              <p className="text-xs text-[#f1dcd0]/60 max-w-md mx-auto">
                Loosen your filter criteria to explore more 18K PVD anti-tarnish designs.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-2 px-7 py-3 bg-[#c9a45c] hover:bg-[#d8b673] text-[#0a0a0a] text-xs font-semibold uppercase tracking-[0.2em] rounded-full transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 xl:gap-8"
            >
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((p, idx) => (
                  <motion.div
                    key={p.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.95 }}
                    transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: LUXURY_CUBIC }}
                  >
                    <LuxuryProductCard
                      product={p}
                      indexLabel={String(idx + 1).padStart(2, '0')}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </main>
      </div>

      {/* Smooth Mobile Filter Slide-Out Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-[80] overflow-hidden lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.28, ease: LUXURY_CUBIC }}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <div className="fixed inset-y-0 right-0 max-w-full flex pl-10 pointer-events-none">
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: reducedMotion ? 0.01 : 0.42, ease: LUXURY_CUBIC }}
                className="pointer-events-auto w-screen max-w-xs bg-[#0d0c0a] text-[#f1dcd0] border-l border-[#c9a45c]/25 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#c9a45c]/20 mb-6">
                  <span className="font-serif text-xl font-normal text-[#f1dcd0]">Filters</span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="p-1.5 text-[#f1dcd0]/60 hover:text-[#c9a45c]"
                    aria-label="Close filters drawer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2">
                  {renderFilterGroups()}
                </div>

                <div className="pt-6 border-t border-[#c9a45c]/20 mt-6">
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="w-full py-3.5 bg-[#c9a45c] hover:bg-[#d8b673] text-[#0a0a0a] rounded-full text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
                  >
                    Show {filteredProducts.length} Creations
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
