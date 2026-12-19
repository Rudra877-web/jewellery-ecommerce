'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Zap,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  MapPin,
  Clock,
  Heart,
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Star,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ProductData } from '@/types/jewellery';
import { useCartStore } from '@/lib/cart-store';
import { handleImageError, FALLBACK_JEWELLERY_IMAGE } from '@/lib/image-fallback';
import { gsap, LUXURY_EASE, LUXURY_DURATION } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';
import { launchFlyToCart } from '@/lib/motion/flyToCart';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import LuxuryProductCard from '@/components/ProductCard';

interface ProductDetailViewProps {
  product: ProductData;
  groupedProducts?: ProductData[];
  relatedProducts: ProductData[];
  initialSize?: string;
  initialColor?: string;
}

const LUXURY_CUBIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function ProductDetailView({
  product,
  groupedProducts = [],
  relatedProducts,
  initialSize,
  initialColor,
}: ProductDetailViewProps) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { stop, start } = useSmoothScroll();
  const addItem = useCartStore((s) => s.addItem);

  const pageRef = useRef<HTMLDivElement>(null);
  const galleryRevealRef = useRef<HTMLDivElement>(null);
  const galleryImageWrapRef = useRef<HTMLDivElement>(null);
  const detailsColumnRef = useRef<HTMLDivElement>(null);
  const relatedHeadingRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);

  const imagesList = useMemo(
    () =>
      Array.isArray(product.images)
        ? product.images
        : typeof product.images === 'string'
        ? (product.images as string).split('|').map((s) => s.trim()).filter(Boolean)
        : [FALLBACK_JEWELLERY_IMAGE],
    [product.images]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedImage = imagesList[selectedIndex] || imagesList[0] || FALLBACK_JEWELLERY_IMAGE;

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomStyle, setZoomStyle] = useState<{ x: number; y: number; isHover: boolean }>({
    x: 50,
    y: 50,
    isHover: false,
  });

  const [quantity, setQuantity] = useState(1);
  const sizesList = product.sizes
    ? product.sizes.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  const colorsList = product.colors
    ? product.colors.split(',').map((c) => c.trim()).filter(Boolean)
    : [];

  const matchedSize = initialSize
    ? sizesList.find((s) => s.toLowerCase() === initialSize.toLowerCase()) || sizesList[0] || ''
    : sizesList[0] || '';
  const matchedColor = initialColor
    ? colorsList.find((c) => c.toLowerCase() === initialColor.toLowerCase()) || colorsList[0] || ''
    : colorsList[0] || '';

  const [selectedSize, setSelectedSize] = useState<string>(matchedSize);
  const [selectedColor, setSelectedColor] = useState<string>(matchedColor);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'specs' | 'care' | 'shipping' | 'returns'>('specs');

  const [pincode, setPincode] = useState('');
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeResult, setPincodeResult] = useState<{
    city: string;
    state: string;
    serviceable: boolean;
    estimatedDeliveryDays: number;
    codAvailable: boolean;
    courierName: string;
  } | null>(null);
  const [pincodeError, setPincodeError] = useState('');

  // Wishlist persistence sync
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

  // GSAP Entrance + Scroll Parallax + Related Section Reveal
  useEffect(() => {
    const root = pageRef.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      /**
       * Gallery Clip-Path Reveal Timeline
       * - Ease: expo.out (1.05s) on initial PDP mount
       */
      if (galleryRevealRef.current) {
        gsap.fromTo(
          galleryRevealRef.current,
          { clipPath: 'inset(10% 0% 0% 0%)', opacity: 0.45 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: LUXURY_DURATION.curtain,
            ease: LUXURY_EASE.dramatic,
          }
        );
      }

      /**
       * Details Column Staggered Fade-Up Timeline
       * - Ease: power3.out (0.85s, 0.065s stagger)
       */
      if (detailsColumnRef.current) {
        const blocks = detailsColumnRef.current.querySelectorAll('[data-pdp-stagger]');
        if (blocks.length > 0) {
          gsap.fromTo(
            blocks,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              stagger: 0.065,
              ease: LUXURY_EASE.smooth,
              delay: 0.12,
            }
          );
        }
      }

      /**
       * Gallery Subtle Scroll Parallax (desktop only)
       * - Scrub: true across the gallery container scroll
       */
      const isDesktop = window.matchMedia?.('(min-width: 1024px)')?.matches;
      if (isDesktop && galleryImageWrapRef.current && galleryRevealRef.current) {
        gsap.fromTo(
          galleryImageWrapRef.current,
          { y: -14 },
          {
            y: 14,
            ease: 'none',
            scrollTrigger: {
              trigger: galleryRevealRef.current,
              start: 'top 15%',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      /**
       * Related Creations Heading Reveal
       * - Ease: power3.out once scrolled into view
       */
      if (relatedHeadingRef.current) {
        gsap.fromTo(
          relatedHeadingRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: LUXURY_EASE.smooth,
            scrollTrigger: {
              trigger: relatedHeadingRef.current,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    }, pageRef);

    return () => ctx.revert();
  }, [reducedMotion, product.id]);

  // Lightbox Keyboard & Scroll Lock
  useEffect(() => {
    if (!lightboxOpen) {
      document.body.style.overflow = '';
      start();
      return;
    }

    document.body.style.overflow = 'hidden';
    stop();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setSelectedIndex((prev) => (prev + 1) % imagesList.length);
      if (e.key === 'ArrowLeft') setSelectedIndex((prev) => (prev - 1 + imagesList.length) % imagesList.length);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      start();
    };
  }, [lightboxOpen, imagesList.length, stop, start]);

  const toggleWishlist = () => {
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

  const effectivePrice =
    product.isClearance && product.clearancePrice ? product.clearancePrice : product.price;

  const discountPercent =
    product.mrp > effectivePrice
      ? Math.round(((product.mrp - effectivePrice) / product.mrp) * 100)
      : 0;

  // Hover cursor-follow zoom pan
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({ x, y, isHover: true });
  };

  const handleMouseLeave = () => {
    setZoomStyle((prev) => ({ ...prev, isHover: false }));
  };

  // Mobile swipe navigation across gallery images
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || imagesList.length <= 1) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) {
        setSelectedIndex((prev) => (prev + 1) % imagesList.length);
      } else {
        setSelectedIndex((prev) => (prev - 1 + imagesList.length) % imagesList.length);
      }
    }
    touchStartXRef.current = null;
  };

  // Preserve exact Pincode & State Exclusion API check
  const handlePincodeCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setPincodeError('');
    setPincodeResult(null);

    const clean = pincode.trim().replace(/\D/g, '');
    if (clean.length !== 6) {
      setPincodeError('Please enter a 6-digit Indian PIN code');
      return;
    }

    setPincodeLoading(true);
    try {
      const res = await fetch('/api/pincode/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pincode: clean }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.blacklisted || data.serviceable === false) {
          setPincodeError(
            data.error || data.reason || `Delivery is currently unserviceable to PIN code ${clean}`
          );
        } else {
          setPincodeResult(data);
        }
      } else {
        setPincodeError(data.error || 'Unable to check delivery for this pincode');
      }
    } catch {
      setPincodeError('Network error checking delivery');
    } finally {
      setPincodeLoading(false);
    }
  };

  const buildCartPayload = () => ({
    id: product.id,
    sku: product.sku,
    name: product.name,
    slug: product.slug,
    price: effectivePrice,
    mrp: product.mrp,
    image: selectedImage,
    stock: product.stock,
    metal: product.metal,
    purity: product.purity,
    weightGrams: product.weightGrams,
    size: selectedSize || undefined,
    color: selectedColor || undefined,
  });

  const handleAddToCart = () => {
    launchFlyToCart(galleryRevealRef.current, selectedImage, () => {
      addItem(buildCartPayload(), quantity);
    });
  };

  const handleBuyNow = () => {
    addItem(buildCartPayload(), quantity);
    router.push('/checkout');
  };

  return (
    <div
      ref={pageRef}
      className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10 pb-28 sm:pb-16 text-[#f1dcd0]"
    >
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="text-xs text-[#f1dcd0]/55 mb-6 sm:mb-8 flex items-center space-x-2 overflow-x-auto no-scrollbar whitespace-nowrap"
      >
        <Link href="/" className="hover:text-[#c9a45c] transition-colors">
          Home
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link
              href={`/category/${product.category.slug}`}
              className="hover:text-[#c9a45c] transition-colors"
            >
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-[#f1dcd0] font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Showcase (2-Column Editorial Luxury Layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        {/* LEFT COLUMN: Gallery with Clip-Path Reveal, Parallax, Crossfade, Hover Pan & Lightbox */}
        <div className="lg:col-span-6 space-y-4">
          <div
            ref={galleryRevealRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={() => setLightboxOpen(true)}
            className="relative w-full aspect-square rounded-2xl overflow-hidden bg-[#12110e] border border-[#c9a45c]/25 cursor-zoom-in shadow-[0_24px_60px_rgba(0,0,0,0.65)] group"
          >
            <div ref={galleryImageWrapRef} className="w-full h-full will-change-transform">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={selectedImage}
                  alt={product.name}
                  initial={reducedMotion ? false : { opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0.35 }}
                  transition={{ duration: 0.28, ease: LUXURY_CUBIC }}
                  onError={handleImageError}
                  className={`w-full h-full object-cover transition-transform duration-300 ease-out ${
                    zoomStyle.isHover ? 'scale-150' : 'scale-100'
                  }`}
                  style={{
                    transformOrigin: `${zoomStyle.x}% ${zoomStyle.y}%`,
                  }}
                />
              </AnimatePresence>
            </div>

            {/* Subtle Edge Vignette */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0a0a0a]/75 to-transparent" />

            {/* Top-Left Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10 pointer-events-none">
              {product.isBestseller && (
                <span className="inline-flex items-center gap-1.5 bg-[#0a0a0a]/85 backdrop-blur-md text-[#c9a45c] text-[10px] font-semibold uppercase tracking-[0.2em] px-3 py-1 rounded-full border border-[#c9a45c]/45">
                  <Sparkles className="w-3 h-3" />
                  Best Seller
                </span>
              )}
              {discountPercent > 0 && (
                <span className="bg-emerald-500/20 backdrop-blur-md text-emerald-300 border border-emerald-500/40 text-[10.5px] font-semibold px-3 py-1 rounded-full">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            {/* Top-Right Wishlist & Lightbox Trigger */}
            <div
              className="absolute top-4 right-4 z-20 flex items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={toggleWishlist}
                className={`p-2.5 rounded-full transition-colors border backdrop-blur-md ${
                  isWishlisted
                    ? 'bg-rose-500/20 text-rose-400 border-rose-400/50'
                    : 'bg-[#0a0a0a]/75 hover:bg-[#0a0a0a] text-[#f1dcd0]/80 hover:text-rose-400 border-[#c9a45c]/30'
                }`}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-400 stroke-rose-400' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="p-2.5 rounded-full bg-[#0a0a0a]/75 hover:bg-[#c9a45c] text-[#f1dcd0] hover:text-[#0a0a0a] border border-[#c9a45c]/30 backdrop-blur-md transition-colors"
                aria-label="Open fullscreen image lightbox"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            <div className="absolute bottom-3.5 right-4 bg-[#0a0a0a]/80 backdrop-blur-md border border-[#c9a45c]/25 text-[#f1dcd0]/75 text-[10px] uppercase tracking-[0.2em] px-3 py-1 rounded-full pointer-events-none">
              {imagesList.length > 1 ? 'Click to Expand • Swipe' : 'Click to Expand'}
            </div>
          </div>

          {/* Thumbnails Strip */}
          {imagesList.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
              {imagesList.map((imgUrl, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setSelectedIndex(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border transition-all duration-300 ${
                    selectedIndex === idx
                      ? 'border-[#c9a45c] ring-2 ring-[#c9a45c]/30 opacity-100'
                      : 'border-[#c9a45c]/20 opacity-55 hover:opacity-95'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`View ${idx + 1}`}
                    className="w-full h-full object-cover"
                    onError={handleImageError}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Sticky Details Panel with Staggered Reveals & Smooth Accordions */}
        <div
          ref={detailsColumnRef}
          className="lg:col-span-6 lg:sticky lg:top-24 space-y-6"
        >
          {/* Header, Rating, Title & Description */}
          <div data-pdp-stagger className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#f1dcd0]/55">
              <span className="font-mono tracking-wider uppercase">SKU: {product.sku}</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-[#c9a45c]">
                  <Star className="w-3.5 h-3.5 fill-[#c9a45c]" />
                  <span className="font-semibold text-[#f1dcd0]">4.9</span>
                  <span className="text-[#f1dcd0]/45">Atelier Rated</span>
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                  <Check className="w-3.5 h-3.5" />
                  {product.stock > 0 ? 'In Stock' : 'Made to Order'}
                </span>
              </div>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#f1dcd0] leading-[1.06]">
              {product.name}
            </h1>

            <p className="text-xs sm:text-sm text-[#f1dcd0]/70 font-light leading-relaxed pt-1">
              {product.description}
            </p>
          </div>

          {/* Dark Luxury Price Block */}
          <div
            data-pdp-stagger
            className="p-4 sm:p-5 rounded-2xl bg-[#11100e] border border-[#c9a45c]/25 space-y-2"
          >
            {product.isClearance && (
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 bg-rose-600/90 text-white text-[10px] font-bold uppercase tracking-wider rounded-full">
                  Archive Clearance
                </span>
                <span className="text-[11px] text-rose-300 font-medium">
                  Special Limited Markdown
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-semibold text-[#f1dcd0]">
                ₹{effectivePrice.toLocaleString('en-IN')}
              </span>
              {product.mrp > effectivePrice && (
                <>
                  <span className="text-base text-[#f1dcd0]/40 line-through">
                    ₹{product.mrp.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-semibold text-[#c9a45c] bg-[#c9a45c]/15 border border-[#c9a45c]/35 px-2.5 py-0.5 rounded-full">
                    Save ₹{(product.mrp - effectivePrice).toLocaleString('en-IN')} ({discountPercent}%)
                  </span>
                </>
              )}
            </div>

            <div className="text-[11px] text-[#f1dcd0]/55 flex flex-wrap items-center gap-2">
              <span>Inclusive of all taxes</span>
              <span>•</span>
              <span className="text-[#c9a45c]">100% Anti-Tarnish &amp; Waterproof PVD</span>
            </div>
          </div>

          {/* Grouped Collection Variants */}
          {groupedProducts && groupedProducts.length > 1 && (
            <div
              data-pdp-stagger
              className="space-y-3 p-4 rounded-2xl bg-[#11100e] border border-[#c9a45c]/25"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#f1dcd0] uppercase tracking-[0.18em]">
                  Collection Variants ({groupedProducts.length})
                </span>
                {product.groupId && (
                  <span className="text-[10px] font-mono text-[#c9a45c] bg-[#c9a45c]/10 border border-[#c9a45c]/25 px-2 py-0.5 rounded">
                    {product.groupId}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {groupedProducts.map((gp) => {
                  const isCurrent = gp.id === product.id;
                  const gpImg = Array.isArray(gp.images) ? gp.images[0] : FALLBACK_JEWELLERY_IMAGE;
                  const gpPrice =
                    gp.isClearance && gp.clearancePrice ? gp.clearancePrice : gp.price;
                  return (
                    <Link
                      key={gp.id}
                      href={`/product/${gp.slug}`}
                      className={`flex items-center gap-2.5 p-1.5 pr-3 rounded-xl border transition-colors ${
                        isCurrent
                          ? 'border-[#c9a45c] bg-[#1a1712] ring-1 ring-[#c9a45c]/50'
                          : 'border-[#c9a45c]/20 bg-[#0d0c0a] hover:border-[#c9a45c]/60'
                      }`}
                    >
                      <img
                        src={gpImg || FALLBACK_JEWELLERY_IMAGE}
                        alt={gp.name}
                        className="w-10 h-10 rounded-lg object-cover border border-[#c9a45c]/20 flex-shrink-0"
                        onError={handleImageError}
                      />
                      <div className="min-w-0 max-w-[140px]">
                        <span className="text-[11px] font-medium text-[#f1dcd0] truncate block">
                          {gp.name}
                        </span>
                        <span className="text-[10px] font-semibold text-[#c9a45c] block">
                          ₹{gpPrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Color / Finish Swatches */}
          {colorsList.length > 0 && (
            <div data-pdp-stagger className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#f1dcd0]/85 uppercase tracking-[0.18em]">
                  Select Finish / Color
                </span>
                <span className="text-[#c9a45c] font-medium">
                  {selectedColor || colorsList[0]}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {colorsList.map((col) => {
                  const isSelected = (selectedColor || colorsList[0]) === col;
                  return (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setSelectedColor(col)}
                      className={`py-2 px-3.5 rounded-xl text-xs font-medium border transition-colors flex items-center gap-2 ${
                        isSelected
                          ? 'border-[#c9a45c] bg-[#1c1811] text-[#f1dcd0] ring-1 ring-[#c9a45c]/45'
                          : 'border-[#c9a45c]/20 bg-[#11100e] text-[#f1dcd0]/70 hover:border-[#c9a45c]/55'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full border border-white/25 flex-shrink-0 ${
                          col.toLowerCase().includes('rose')
                            ? 'bg-[#C98B94]'
                            : col.toLowerCase().includes('silver')
                            ? 'bg-[#E5E7EB]'
                            : 'bg-[#c9a45c]'
                        }`}
                      />
                      <span>{col}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {sizesList.length > 0 && (
            <div data-pdp-stagger className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#f1dcd0]/85 uppercase tracking-[0.18em]">
                  Select Size
                </span>
                <span className="text-[#c9a45c] font-medium">{selectedSize || sizesList[0]}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizesList.map((sz) => {
                  const isSelected = (selectedSize || sizesList[0]) === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`py-2 px-3.5 rounded-xl text-xs font-medium border transition-colors ${
                        isSelected
                          ? 'border-[#c9a45c] bg-[#1c1811] text-[#f1dcd0] ring-1 ring-[#c9a45c]/45'
                          : 'border-[#c9a45c]/20 bg-[#11100e] text-[#f1dcd0]/70 hover:border-[#c9a45c]/55'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Magnetic Gold-Fill CTAs */}
          <div data-pdp-stagger className="space-y-4 pt-1">
            <div className="flex items-center gap-4">
              <span className="text-xs uppercase tracking-[0.18em] text-[#f1dcd0]/70">
                Quantity
              </span>
              <div className="flex items-center border border-[#c9a45c]/30 rounded-full bg-[#11100e] px-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-1.5 text-[#f1dcd0]/70 hover:text-[#c9a45c] transition-colors"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="px-3 py-1 text-xs font-semibold text-[#f1dcd0]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-3 py-1.5 text-[#f1dcd0]/70 hover:text-[#c9a45c] transition-colors"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Add to Bag with Gold Fill Slide Hover & Magnetic Pull */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                data-magnetic
                className="group relative overflow-hidden w-full py-4 rounded-full border border-[#c9a45c]/65 bg-[#12110e] text-[#f1dcd0] hover:text-[#0a0a0a] flex items-center justify-center gap-2.5 font-semibold text-xs uppercase tracking-[0.22em] transition-colors duration-300 disabled:opacity-40"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#c9a45c] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <ShoppingBag className="w-4 h-4 relative z-10 text-[#c9a45c] group-hover:text-[#0a0a0a] transition-colors" />
                <span className="relative z-10">Add to Cart</span>
              </button>

              {/* Buy Now Magnetic Gold Primary CTA */}
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                data-magnetic
                className="w-full py-4 rounded-full bg-[#c9a45c] hover:bg-[#dfc07e] text-[#0a0a0a] flex items-center justify-center gap-2.5 font-semibold text-xs uppercase tracking-[0.22em] transition-colors shadow-[0_12px_35px_rgba(201,164,92,0.28)] disabled:opacity-40"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>

          {/* Delivery & Pincode Checker (Dark Luxury Surface) */}
          <div
            data-pdp-stagger
            className="p-4 sm:p-5 rounded-2xl border border-[#c9a45c]/25 bg-[#11100e] space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#f1dcd0] uppercase tracking-[0.18em]">
              <MapPin className="w-4 h-4 text-[#c9a45c]" />
              <span>Delivery &amp; Pincode Check</span>
            </div>

            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter 6-digit PIN (e.g. 110001)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="flex-1 text-xs py-2.5 px-3.5 rounded-xl bg-[#0a0a0a] border border-[#c9a45c]/30 text-[#f1dcd0] placeholder:text-[#f1dcd0]/40 focus:outline-none focus:border-[#c9a45c]"
              />
              <button
                type="submit"
                disabled={pincodeLoading || pincode.length !== 6}
                className="px-5 py-2.5 bg-[#c9a45c] hover:bg-[#d8b673] text-[#0a0a0a] text-xs font-semibold uppercase tracking-[0.18em] rounded-xl transition-colors disabled:opacity-40"
              >
                {pincodeLoading ? 'Checking...' : 'Check'}
              </button>
            </form>

            {pincodeError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/35 rounded-xl text-xs flex items-start gap-2 text-rose-300">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>{pincodeError}</span>
              </div>
            )}

            {pincodeResult && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs space-y-1.5 text-emerald-200">
                <div className="font-semibold flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>
                    Delivering to {pincodeResult.city}, {pincodeResult.state} ({pincode})
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[#f1dcd0]/75">
                  <Clock className="w-3.5 h-3.5 text-[#c9a45c]" />
                  <span>
                    Estimated transit: <strong>{pincodeResult.estimatedDeliveryDays} business days</strong>{' '}
                    via {pincodeResult.courierName}
                  </span>
                </div>
                {pincodeResult.codAvailable && (
                  <div className="text-[11px] text-emerald-300 font-medium">
                    ✓ Cash on Delivery (COD) eligible for this pincode
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Dark Trust Pill Strip */}
          <div
            data-pdp-stagger
            className="grid grid-cols-3 gap-2.5 text-center text-[11px] text-[#f1dcd0]/70"
          >
            <div className="p-3 rounded-xl bg-[#11100e] border border-[#c9a45c]/20 space-y-1">
              <ShieldCheck className="w-4 h-4 text-[#c9a45c] mx-auto" />
              <span className="block">100% Anti-Tarnish</span>
            </div>
            <div className="p-3 rounded-xl bg-[#11100e] border border-[#c9a45c]/20 space-y-1">
              <Truck className="w-4 h-4 text-[#c9a45c] mx-auto" />
              <span className="block">Insured Transit</span>
            </div>
            <div className="p-3 rounded-xl bg-[#11100e] border border-[#c9a45c]/20 space-y-1">
              <RotateCcw className="w-4 h-4 text-[#c9a45c] mx-auto" />
              <span className="block">7-Day Exchange</span>
            </div>
          </div>

          {/* Luxury Animated Accordions (Details, Care, Shipping, Returns) */}
          <div
            data-pdp-stagger
            className="divide-y divide-[#c9a45c]/20 border border-[#c9a45c]/25 rounded-2xl bg-[#11100e] overflow-hidden"
          >
            {/* 1. Specifications */}
            <div>
              <button
                type="button"
                onClick={() => setOpenAccordion((cur) => (cur === 'specs' ? 'care' : 'specs'))}
                className="w-full px-5 py-4 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-[0.2em] text-[#f1dcd0] hover:text-[#c9a45c] transition-colors"
              >
                <span>Details &amp; Craftsmanship Specifications</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#c9a45c] transition-transform duration-300 ${
                    openAccordion === 'specs' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {openAccordion === 'specs' && (
                  <motion.div
                    initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: LUXURY_CUBIC }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-4 space-y-2 text-xs text-[#f1dcd0]/75">
                      <div className="flex justify-between py-1.5 border-b border-[#c9a45c]/10">
                        <span className="text-[#f1dcd0]/50">Base Material</span>
                        <span className="font-medium text-[#f1dcd0]">
                          {product.metal || 'Anti-Tarnish Stainless Steel & Brass'}
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#c9a45c]/10">
                        <span className="text-[#f1dcd0]/50">Plating / Coating</span>
                        <span className="font-medium text-[#f1dcd0]">
                          {product.purity || '18K Micro Gold PVD Coating'}
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#c9a45c]/10">
                        <span className="text-[#f1dcd0]/50">Stones / Embellishment</span>
                        <span className="font-medium text-[#f1dcd0]">
                          {product.stone || 'AAA+ Cubic Zirconia'}
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#c9a45c]/10">
                        <span className="text-[#f1dcd0]/50">Water Resistance</span>
                        <span className="font-medium text-emerald-300">
                          100% Waterproof &amp; Sweatproof
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#c9a45c]/10">
                        <span className="text-[#f1dcd0]/50">Skin Safety</span>
                        <span className="font-medium text-[#f1dcd0]">Lead &amp; Nickel Free</span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-[#f1dcd0]/50">Occasion</span>
                        <span className="font-medium text-[#f1dcd0]">{product.occasion}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 2. Anti-Tarnish Care */}
            <div>
              <button
                type="button"
                onClick={() => setOpenAccordion((cur) => (cur === 'care' ? 'specs' : 'care'))}
                className="w-full px-5 py-4 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-[0.2em] text-[#f1dcd0] hover:text-[#c9a45c] transition-colors"
              >
                <span>Jewellery Care Ritual</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#c9a45c] transition-transform duration-300 ${
                    openAccordion === 'care' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {openAccordion === 'care' && (
                  <motion.div
                    initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: LUXURY_CUBIC }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-4 text-xs text-[#f1dcd0]/70 leading-relaxed">
                      Finished with vacuum-sealed 18K PVD protection designed for daily wear and splashes.
                      Wipe gently with the complimentary microfiber cloth after wear and store inside its
                      velvet pouch to preserve mirror brilliance for years.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 3. Shipping */}
            <div>
              <button
                type="button"
                onClick={() => setOpenAccordion((cur) => (cur === 'shipping' ? 'specs' : 'shipping'))}
                className="w-full px-5 py-4 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-[0.2em] text-[#f1dcd0] hover:text-[#c9a45c] transition-colors"
              >
                <span>Insured Pan-India Shipping</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#c9a45c] transition-transform duration-300 ${
                    openAccordion === 'shipping' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {openAccordion === 'shipping' && (
                  <motion.div
                    initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: LUXURY_CUBIC }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-4 text-xs text-[#f1dcd0]/70 leading-relaxed">
                      Complimentary tamper-proof air dispatch across India with live AWB tracking via
                      Blue Dart &amp; Shiprocket partners. Most orders arrive within 2–5 business days.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 4. Returns */}
            <div>
              <button
                type="button"
                onClick={() => setOpenAccordion((cur) => (cur === 'returns' ? 'specs' : 'returns'))}
                className="w-full px-5 py-4 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-[0.2em] text-[#f1dcd0] hover:text-[#c9a45c] transition-colors"
              >
                <span>7-Day Easy Exchange &amp; Returns</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#c9a45c] transition-transform duration-300 ${
                    openAccordion === 'returns' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {openAccordion === 'returns' && (
                  <motion.div
                    initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: LUXURY_CUBIC }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-4 text-xs text-[#f1dcd0]/70 leading-relaxed">
                      Enjoy hassle-free size exchanges or transit-damage replacement within 7 days of
                      delivery through our WhatsApp Atelier Concierge (+91 63522 73970).
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* YOU MAY ALSO LIKE Section using New Luxury ProductCard */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 sm:mt-28 pt-12 border-t border-[#c9a45c]/20">
          <div ref={relatedHeadingRef} className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.3em] uppercase text-[#c9a45c]">
              Harmonious Complements
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#f1dcd0]">
              You May Also Like
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {relatedProducts.slice(0, 4).map((rel, idx) => (
              <LuxuryProductCard
                key={rel.id}
                product={rel}
                indexLabel={String(idx + 1).padStart(2, '0')}
              />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.28, ease: LUXURY_CUBIC }}
            className="fixed inset-0 z-[92] bg-[#0a0a0a]/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Product gallery fullscreen preview"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-5 right-5 p-3 rounded-full bg-[#141210] border border-[#c9a45c]/40 text-[#f1dcd0] hover:bg-[#c9a45c] hover:text-[#0a0a0a] transition-colors z-10"
              aria-label="Close fullscreen gallery"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={reducedMotion ? false : { scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.36, ease: LUXURY_CUBIC }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full max-h-[82vh] flex items-center justify-center"
            >
              <img
                src={selectedImage}
                alt={product.name}
                className="max-h-[80vh] w-auto rounded-2xl border border-[#c9a45c]/30 object-contain shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
                onError={handleImageError}
              />

              {imagesList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((prev) => (prev - 1 + imagesList.length) % imagesList.length)
                    }
                    className="absolute left-2 sm:-left-6 p-3 rounded-full bg-[#11100e]/90 border border-[#c9a45c]/40 text-[#f1dcd0] hover:bg-[#c9a45c] hover:text-[#0a0a0a] transition-colors"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((prev) => (prev + 1) % imagesList.length)}
                    className="absolute right-2 sm:-right-6 p-3 rounded-full bg-[#11100e]/90 border border-[#c9a45c]/40 text-[#f1dcd0] hover:bg-[#c9a45c] hover:text-[#0a0a0a] transition-colors"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </motion.div>

            <p className="mt-4 text-xs tracking-[0.2em] uppercase text-[#c9a45c]">
              {product.name} — {selectedIndex + 1} / {imagesList.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Sticky Purchase Bar */}
      <div className="sm:hidden fixed bottom-16 left-0 right-0 z-30 bg-[#0d0c0a]/95 backdrop-blur-xl border-t border-[#c9a45c]/30 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-8px_30px_rgba(0,0,0,0.65)]">
        <div className="min-w-0">
          <span className="text-[10px] uppercase tracking-wider text-[#f1dcd0]/55 block">
            Price
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-semibold text-[#f1dcd0]">
              ₹{effectivePrice.toLocaleString('en-IN')}
            </span>
            {product.mrp > effectivePrice && (
              <span className="text-[10px] text-[#f1dcd0]/40 line-through">
                ₹{product.mrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="px-4 py-2.5 bg-[#141210] border border-[#c9a45c]/50 text-[#f1dcd0] rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-40"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#c9a45c]" />
            <span>Bag</span>
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={product.stock <= 0}
            className="px-5 py-2.5 bg-[#c9a45c] hover:bg-[#d8b673] text-[#0a0a0a] rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-40"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
