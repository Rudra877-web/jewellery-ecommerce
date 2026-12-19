'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Sparkles, Check, Heart, ShieldCheck } from 'lucide-react';
import { ProductData } from '@/types/jewellery';
import { useCartStore } from '@/lib/cart-store';
import { handleImageError, FALLBACK_JEWELLERY_IMAGE } from '@/lib/image-fallback';
import { gsap, LUXURY_EASE } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';
import { launchFlyToCart } from '@/lib/motion/flyToCart';

export interface LuxuryProductCardProps {
  product: ProductData;
  /** Optional editorial counter label rendered subtly on card (e.g. "01") */
  indexLabel?: string;
}

/**
 * Luxury Storefront ProductCard
 * - Dark obsidian #11100e frame with subtle #c9a45c gold accents
 * - Scroll-triggered clip-path image reveal
 * - Second-image crossfade + smooth zoom on hover
 * - Lightweight desktop 3D tilt (disabled on touch/reduced-motion)
 * - Preserves wishlist & cart fly-to-cart interactions cleanly
 */
export default function LuxuryProductCard({ product, indexLabel }: LuxuryProductCardProps) {
  const reducedMotion = useReducedMotion();
  const addItem = useCartStore((s) => s.addItem);

  const cardRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);

  const [isHovered, setIsHovered] = useState(false);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Sync wishlist flag safely via requestAnimationFrame callback
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const stored = localStorage.getItem('jm_wishlist');
        if (stored) {
          const list = JSON.parse(stored);
          if (Array.isArray(list) && list.includes(product.id)) {
            setIsWishlisted(true);
          }
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [product.id]);

  // Clip-path scroll reveal + subtle desktop 3D tilt via gsap.context()
  useEffect(() => {
    const card = cardRef.current;
    const imgWrap = imageWrapRef.current;
    if (!card || !imgWrap || reducedMotion) return;

    const ctx = gsap.context(() => {
      /**
       * Card Image Clip-Path Reveal Timeline
       * - Trigger: Card enters bottom 88% of viewport once
       * - Ease: power3.out (0.95s)
       */
      gsap.fromTo(
        imgWrap,
        { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.4 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 0.95,
          ease: LUXURY_EASE.smooth,
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            once: true,
          },
        }
      );

      // Only attach 3D hover tilt on fine pointer desktop devices
      const isDesktopPointer = window.matchMedia?.('(pointer: fine) and (hover: hover)')?.matches;
      if (!isDesktopPointer) return;

      const rotXTo = gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: LUXURY_EASE.smooth });
      const rotYTo = gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: LUXURY_EASE.smooth });

      gsap.set(card, { transformPerspective: 900, transformStyle: 'preserve-3d' });

      const onMove = (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        rotYTo(nx * 6);
        rotXTo(-ny * 6);
      };

      const onLeave = () => {
        rotXTo(0);
        rotYTo(0);
      };

      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);

      return () => {
        card.removeEventListener('mousemove', onMove);
        card.removeEventListener('mouseleave', onLeave);
      };
    }, cardRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !isWishlisted;
    setIsWishlisted(next);
    try {
      const stored = localStorage.getItem('jm_wishlist');
      const list: string[] = stored ? JSON.parse(stored) : [];
      const updated = next
        ? [...new Set([...list, product.id])]
        : list.filter((id) => id !== product.id);
      localStorage.setItem('jm_wishlist', JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const imagesList = Array.isArray(product.images)
    ? product.images
    : typeof product.images === 'string'
    ? (product.images as string).split('|').map((s) => s.trim()).filter(Boolean)
    : [];

  const primaryImage = imagesList[0] || FALLBACK_JEWELLERY_IMAGE;
  const secondaryImage = imagesList[1] || primaryImage;
  const hasDistinctSecondary = secondaryImage !== primaryImage;

  const effectivePrice =
    product.isClearance && product.clearancePrice ? product.clearancePrice : product.price;

  const discountPercent =
    product.mrp > effectivePrice
      ? Math.round(((product.mrp - effectivePrice) / product.mrp) * 100)
      : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setAddedAnimation(true);
    window.setTimeout(() => setAddedAnimation(false), 1500);

    launchFlyToCart(imageWrapRef.current, primaryImage, () => {
      addItem({
        id: product.id,
        sku: product.sku,
        name: product.name,
        slug: product.slug,
        price: effectivePrice,
        mrp: product.mrp,
        image: primaryImage,
        stock: product.stock,
        metal: product.metal,
        purity: product.purity,
        weightGrams: product.weightGrams,
      });
    });
  };

  return (
    <div
      ref={cardRef}
      data-cursor="view"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative bg-[#11100e] rounded-2xl overflow-hidden border border-[#c9a45c]/20 hover:border-[#c9a45c]/65 shadow-[0_14px_40px_rgba(0,0,0,0.5)] transition-colors duration-300 flex flex-col justify-between will-change-transform"
    >
      {/* Image Stage */}
      <div
        ref={imageWrapRef}
        className="relative w-full aspect-square overflow-hidden bg-[#161411]"
      >
        <Link href={`/product/${product.slug}`} className="block w-full h-full relative">
          {/* Primary Image */}
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            onError={handleImageError}
            className={`w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isHovered ? 'scale-[1.06]' : 'scale-100'
            } ${hasDistinctSecondary && isHovered ? 'opacity-0' : 'opacity-100'}`}
          />

          {/* Secondary Crossfade Image (when available) */}
          {hasDistinctSecondary && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              loading="lazy"
              onError={handleImageError}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isHovered ? 'opacity-100 scale-[1.06]' : 'opacity-0 scale-100'
              }`}
            />
          )}

          {/* Subtle luxury bottom vignette */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0a0a0a]/80 to-transparent" />
        </Link>

        {/* Top-Left Badges */}
        <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex flex-col gap-1 items-start z-10 pointer-events-none">
          {indexLabel && (
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#c9a45c] bg-[#0a0a0a]/80 backdrop-blur-sm px-2 py-0.5 rounded-full border border-[#c9a45c]/30">
              {indexLabel}
            </span>
          )}
          {product.isClearance && (
            <span className="inline-flex items-center gap-1 bg-rose-600/90 text-white text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-rose-400/50">
              Clearance
            </span>
          )}
          {product.isBestseller && (
            <span className="inline-flex items-center gap-1 bg-[#0a0a0a]/85 backdrop-blur-sm text-[#c9a45c] text-[8.5px] sm:text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full border border-[#c9a45c]/45">
              <Sparkles className="w-2.5 h-2.5" />
              Best Seller
            </span>
          )}
          {discountPercent > 0 && (
            <span className="bg-emerald-500/20 backdrop-blur-sm text-emerald-300 border border-emerald-500/35 text-[8.5px] sm:text-[10px] font-semibold px-2 py-0.5 rounded-full">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Top-Right Wishlist Toggle */}
        <button
          type="button"
          onClick={toggleWishlist}
          data-cursor="pointer"
          className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-20 p-2 rounded-full transition-colors duration-200 border ${
            isWishlisted
              ? 'bg-rose-500/20 text-rose-400 border-rose-400/50'
              : 'bg-[#0a0a0a]/75 hover:bg-[#0a0a0a] text-[#f1dcd0]/75 hover:text-rose-400 border-[#c9a45c]/25 backdrop-blur-sm'
          }`}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted ? 'fill-rose-400 stroke-rose-400' : ''}`} />
        </button>

        {/* Bottom-Left Polish Guarantee */}
        <div className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 z-10 pointer-events-none">
          <span className="bg-[#0a0a0a]/80 backdrop-blur-md text-[#f1dcd0]/90 text-[8.5px] sm:text-[9.5px] font-medium tracking-wider uppercase px-2 py-0.5 rounded border border-[#c9a45c]/30 inline-flex items-center gap-1">
            <ShieldCheck className="w-2.5 h-2.5 text-[#c9a45c]" />
            Anti-Tarnish
          </span>
        </div>
      </div>

      {/* Product Info Footer */}
      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between space-y-2.5">
        <div>
          <div className="flex items-center justify-between text-[10px] text-[#f1dcd0]/50 mb-1">
            <span className="truncate max-w-[95px] sm:max-w-none font-mono">{product.sku}</span>
            <span>{product.weightGrams}g</span>
          </div>
          <Link href={`/product/${product.slug}`} className="block">
            <h3 className="font-serif text-sm sm:text-lg font-medium text-[#f1dcd0] group-hover:text-[#c9a45c] transition-colors line-clamp-1 leading-snug">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="pt-2.5 border-t border-[#c9a45c]/15 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className={`text-sm sm:text-lg font-semibold truncate ${product.isClearance ? 'text-rose-300' : 'text-[#f1dcd0]'}`}>
              ₹{effectivePrice.toLocaleString('en-IN')}
            </div>
            {product.mrp > effectivePrice && (
              <div className="text-[10px] sm:text-xs text-[#f1dcd0]/40 line-through truncate">
                ₹{product.mrp.toLocaleString('en-IN')}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            data-magnetic
            data-cursor="pointer"
            className={`p-2.5 rounded-full flex items-center justify-center transition-colors flex-shrink-0 border ${
              addedAnimation
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                : product.stock <= 0
                ? 'bg-[#1a1815] border-stone-800 text-stone-600 cursor-not-allowed'
                : 'bg-[#c9a45c]/15 hover:bg-[#c9a45c] border-[#c9a45c]/50 text-[#c9a45c] hover:text-[#0a0a0a]'
            }`}
            title={product.stock <= 0 ? 'Out of Stock' : 'Add to Bag'}
            aria-label={`Add ${product.name} to cart`}
          >
            {addedAnimation ? (
              <Check className="w-4 h-4" />
            ) : (
              <ShoppingBag className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
