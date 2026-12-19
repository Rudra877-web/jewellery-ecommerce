'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Search,
  X,
  User,
  Truck,
  Package,
  LogOut,
  LogIn,
  Phone,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { gsap, LUXURY_EASE } from '@/lib/motion/gsap';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { useCartStore } from '@/lib/cart-store';
import { useCustomerStore } from '@/lib/customer-store';
import { useBrandStore } from '@/lib/brand-store';
import { useJourneyStore } from '@/lib/journey/store';

export interface NavbarProps {
  categories?: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
}

interface RollLinkProps {
  href: string;
  label: string;
  className?: string;
  highlight?: boolean;
  onClick?: () => void;
}

/**
 * Luxury text-roll link: dual vertically stacked label sliding cleanly up on hover.
 */
function RollLink({ href, label, className = '', highlight = false, onClick }: RollLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      data-cursor="pointer"
      className={`group relative inline-flex overflow-hidden whitespace-nowrap shrink-0 leading-none py-1 ${className}`}
    >
      <span className="block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[115%] group-focus-visible:-translate-y-[115%]">
        <span className={highlight ? 'text-[#c9a45c]' : 'text-[#f1dcd0]/85'}>{label}</span>
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 py-1 block translate-y-[115%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0 text-[#c9a45c] italic"
      >
        {label}
      </span>
    </Link>
  );
}

export default function Navbar({ categories = [] }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { stop, start } = useSmoothScroll();

  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mounted, setMounted] = useState(false);

  const navWrapperRef = useRef<HTMLElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const cartBadgeRef = useRef<HTMLSpanElement>(null);
  const prevTotalCountRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);
  const isNavHiddenRef = useRef(false);

  const totalCount = useCartStore((s) => s.getTotalCount());
  const openCart = useCartStore((s) => s.openDrawer);
  const { user, fetchUser, logout } = useCustomerStore();
  const { siteName, siteLogo, fetchBrand } = useBrandStore();
  const journeyActive = useJourneyStore((s) => s.isActive);
  const journeyNavOpacity = useJourneyStore((s) => s.navOpacity);
  const setNavbarOverlayOpen = useJourneyStore((s) => s.setNavbarOverlayOpen);

  const isHome = pathname === '/';

  // Coordinate Navbar overlays so RingJourney never steals wheel/touch when a menu or search is open
  useEffect(() => {
    setNavbarOverlayOpen(menuOpen || isSearchOpen || accountMenuOpen);
    return () => setNavbarOverlayOpen(false);
  }, [menuOpen, isSearchOpen, accountMenuOpen, setNavbarOverlayOpen]);

  // Deduplicate categories cleanly for minimal top bar & fullscreen menu
  const curatedCategories = useMemo(() => {
    const raw =
      categories.length > 0
        ? categories
        : [
            { id: '1', name: 'Rings', slug: 'rings' },
            { id: '2', name: 'Necklaces', slug: 'necklaces' },
            { id: '3', name: 'Earrings', slug: 'earrings' },
            { id: '4', name: 'Bangles & Bracelets', slug: 'bangles-bracelets' },
            { id: '5', name: 'Solitaires', slug: 'solitaires' },
            { id: '6', name: 'Mangalsutra', slug: 'mangalsutra' },
          ];

    const hasCombined = raw.some(
      (c) => c.slug === 'bangles-bracelets' || c.name.toLowerCase().includes('&')
    );
    const filtered = hasCombined
      ? raw.filter((c) => c.slug !== 'bangles' && c.slug !== 'bracelets')
      : raw;

    const seen = new Set<string>();
    return filtered.filter((c) => {
      if (seen.has(c.slug)) return false;
      seen.add(c.slug);
      return true;
    });
  }, [categories]);

  // Initial brand/session sync + click outside account dropdown
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => setMounted(true));
    fetchUser();
    fetchBrand();

    const handleClickOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [fetchUser, fetchBrand]);

  // Scroll glassmorphism + Hide-on-scroll-down / Show-on-scroll-up (GSAP transform-only)
  useEffect(() => {
    const navEl = navWrapperRef.current;
    if (!navEl) return;

    const ctx = gsap.context(() => {
      const handleScroll = () => {
        const currentY = window.scrollY || 0;
        setIsScrolled(currentY > 28);

        if (reducedMotion || menuOpen || accountMenuOpen || isSearchOpen) {
          if (isNavHiddenRef.current) {
            isNavHiddenRef.current = false;
            gsap.to(navEl, { yPercent: 0, duration: 0.35, ease: LUXURY_EASE.smooth });
          }
          lastScrollYRef.current = currentY;
          return;
        }

        const delta = currentY - lastScrollYRef.current;
        if (currentY > 110 && delta > 7 && !isNavHiddenRef.current) {
          isNavHiddenRef.current = true;
          /**
           * Navbar Hide Timeline (scroll down)
           * - Ease: power3.out (0.45s), GPU translateYPercent only
           */
          gsap.to(navEl, {
            yPercent: -105,
            duration: 0.45,
            ease: LUXURY_EASE.smooth,
            overwrite: 'auto',
          });
        } else if ((delta < -4 || currentY <= 80) && isNavHiddenRef.current) {
          isNavHiddenRef.current = false;
          /**
           * Navbar Reveal Timeline (scroll up)
           * - Ease: power3.out (0.42s)
           */
          gsap.to(navEl, {
            yPercent: 0,
            duration: 0.42,
            ease: LUXURY_EASE.smooth,
            overwrite: 'auto',
          });
        }

        lastScrollYRef.current = currentY;
      };

      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();

      return () => {
        window.removeEventListener('scroll', handleScroll);
      };
    }, navWrapperRef);

    return () => ctx.revert();
  }, [reducedMotion, menuOpen, accountMenuOpen, isSearchOpen]);

  useEffect(() => {
    if (prevTotalCountRef.current !== null && totalCount > prevTotalCountRef.current && cartBadgeRef.current && !reducedMotion) {
      /**
       * Cart Count Pulse Timeline (smooth scale pulse, zero bounce)
       * - Ease: power3.out (0.22s up / 0.22s settle)
       */
      gsap.fromTo(
        cartBadgeRef.current,
        { scale: 1 },
        { scale: 1.32, duration: 0.22, yoyo: true, repeat: 1, ease: LUXURY_EASE.smooth }
      );
    }
    prevTotalCountRef.current = totalCount;
  }, [totalCount, reducedMotion]);

  // Focus inline search input when opened
  useEffect(() => {
    if (isSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [isSearchOpen]);

  // Fullscreen Staggered Overlay Menu animation + Lenis / scroll lock
  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = '';
      start();
      return;
    }

    document.body.style.overflow = 'hidden';
    stop();

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleEsc);

    const ctx = gsap.context(() => {
      const overlay = overlayRef.current;
      if (!overlay) return;

      const items = overlay.querySelectorAll('[data-menu-item]');
      const metaBlock = overlay.querySelector('[data-menu-meta]');

      if (reducedMotion) {
        gsap.set(overlay, { opacity: 1 });
        gsap.set(items, { yPercent: 0, opacity: 1 });
        if (metaBlock) gsap.set(metaBlock, { opacity: 1, y: 0 });
        return;
      }

      /**
       * Fullscreen Atelier Menu Stagger Reveal
       * - Ease: expo.out (0.8s overlay curtain + staggered menu lines 0.055s)
       */
      const tl = gsap.timeline();
      tl.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.42, ease: LUXURY_EASE.smooth })
        .fromTo(
          items,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.055,
            ease: LUXURY_EASE.dramatic,
          },
          0.08
        );

      if (metaBlock) {
        tl.fromTo(
          metaBlock,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, ease: LUXURY_EASE.smooth },
          0.25
        );
      }
    }, overlayRef);

    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
      start();
      ctx.revert();
    };
  }, [menuOpen, reducedMotion, stop, start]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      setMenuOpen(false);
      router.push(`/category/all?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navBgClass =
    isScrolled || !isHome || menuOpen || isSearchOpen
      ? 'bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-[#c9a45c]/20 shadow-[0_12px_40px_rgba(0,0,0,0.5)]'
      : 'bg-transparent border-b border-transparent';

  const navControlledByJourney =
    isHome && journeyActive && !menuOpen && !isSearchOpen && !accountMenuOpen;

  return (
    <>
      <header
        ref={navWrapperRef}
        style={
          navControlledByJourney
            ? {
                opacity: journeyNavOpacity,
                pointerEvents: journeyNavOpacity > 0.15 ? 'auto' : 'none',
              }
            : undefined
        }
        className={`fixed top-0 inset-x-0 z-50 transition-[opacity,background-color,border-color] duration-300 will-change-transform ${navBgClass}`}
      >
        <nav
          aria-label="Primary Storefront Navigation"
          className="max-w-7xl mx-auto px-3 sm:px-8 lg:px-10 h-[68px] sm:h-[78px] flex items-center justify-between gap-2 sm:gap-4"
        >
          {/* Left: Brand Identity */}
          <Link
            href="/"
            data-cursor="default"
            className="inline-flex items-center gap-2 sm:gap-3 group min-w-0"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-[#c9a45c]/70 bg-[#0a0a0a] shadow-[0_0_18px_rgba(201,164,92,0.22)] transition-transform duration-500 group-hover:scale-105 shrink-0">
              <img
                src={siteLogo || '/images/logo.png'}
                alt={siteName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/logo.png';
                }}
              />
            </div>
            <div className="flex flex-col text-left min-w-0">
              <span className="font-serif text-[13px] sm:text-lg xl:text-xl font-semibold tracking-[0.06em] sm:tracking-[0.14em] uppercase text-[#f1dcd0] group-hover:text-[#c9a45c] transition-colors leading-none truncate">
                {siteName}
              </span>
              <span className="hidden sm:block text-[8px] tracking-[0.32em] uppercase text-[#c9a45c]/80 mt-1">
                Anti-Tarnish Atelier
              </span>
            </div>
          </Link>

          {/* Center: Minimal Desktop Links with Text-Roll Hover */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-7 text-[11px] font-medium uppercase tracking-[0.18em] shrink-0">
            <RollLink href="/category/all" label="Collections" />
            {curatedCategories.slice(0, 3).map((cat) => (
              <RollLink key={cat.id} href={`/category/${cat.slug}`} label={cat.name} />
            ))}
            <RollLink href="/clearance" label="Archive Sale" highlight />
            <RollLink href="/track-order" label="Track" />
          </div>

          {/* Right: Search, Account, Magnetic Bag & Menu Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Expandable Search (Desktop) */}
            <div className="hidden md:block">
              {isSearchOpen ? (
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 text-[#c9a45c] absolute left-3 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search rings, polki..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-48 xl:w-56 text-xs py-2 pl-8 pr-8 rounded-full bg-[#121212] border border-[#c9a45c]/50 text-[#f1dcd0] placeholder:text-[#f1dcd0]/40 focus:outline-none focus:border-[#c9a45c]"
                  />
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(false)}
                    className="absolute right-2.5 text-[#f1dcd0]/50 hover:text-[#f1dcd0]"
                    aria-label="Close search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2.5 rounded-full border border-[#c9a45c]/25 hover:border-[#c9a45c] text-[#f1dcd0]/80 hover:text-[#c9a45c] transition-colors"
                  aria-label="Search fine jewellery catalogue"
                >
                  <Search className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Customer Account Dropdown */}
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-[#c9a45c]/25 hover:border-[#c9a45c] text-[#f1dcd0]/85 hover:text-[#c9a45c] transition-colors text-[11px] uppercase tracking-[0.16em]"
                aria-label="Account options"
              >
                <User className="w-3.5 h-3.5 text-[#c9a45c]" />
                <span className="hidden sm:inline max-w-[75px] truncate">
                  {mounted && user ? user.name.split(' ')[0] : 'Account'}
                </span>
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-3 w-64 rounded-2xl bg-[#121110]/95 backdrop-blur-xl border border-[#c9a45c]/30 shadow-[0_20px_50px_rgba(0,0,0,0.65)] py-2 z-50 text-xs text-[#f1dcd0]">
                  {mounted && user ? (
                    <>
                      <div className="px-4 py-3 border-b border-[#c9a45c]/15">
                        <span className="text-[9.5px] uppercase tracking-[0.22em] text-[#c9a45c] font-semibold block">
                          Atelier Member
                        </span>
                        <span className="text-sm font-serif font-semibold block truncate mt-0.5">
                          {user.name}
                        </span>
                        <span className="text-[11px] text-[#f1dcd0]/55 font-mono">+91 {user.phone}</span>
                      </div>

                      <Link
                        href="/account"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#c9a45c]/10 hover:text-[#c9a45c] transition-colors"
                      >
                        <Package className="w-4 h-4 text-[#c9a45c]" />
                        <span>My Orders &amp; Address</span>
                      </Link>

                      <Link
                        href="/track-order"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#c9a45c]/10 hover:text-[#c9a45c] transition-colors"
                      >
                        <Truck className="w-4 h-4 text-[#c9a45c]" />
                        <span>Track Live Shipment</span>
                      </Link>

                      <div className="border-t border-[#c9a45c]/15 my-1" />

                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-rose-400 hover:bg-rose-500/10 text-left transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="px-4 py-3 border-b border-[#c9a45c]/15">
                        <span className="font-serif text-sm font-semibold block">
                          Welcome to {siteName}
                        </span>
                        <span className="text-[11px] text-[#f1dcd0]/55">
                          Sign in to manage orders and saved addresses
                        </span>
                      </div>
                      <div className="p-2.5">
                        <Link
                          href="/login"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-[#c9a45c] hover:bg-[#d8b673] text-[#0a0a0a] text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>Sign In / Register</span>
                        </Link>
                      </div>
                      <Link
                        href="/track-order"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-[#f1dcd0]/75 hover:text-[#c9a45c] hover:bg-[#c9a45c]/10 transition-colors"
                      >
                        <Truck className="w-4 h-4 text-[#c9a45c]" />
                        <span>Track Order (Guest)</span>
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Shopping Bag Button (Magnetic + Live Count Badge) */}
            <button
              type="button"
              onClick={openCart}
              data-magnetic
              data-cart-target="true"
              className="relative inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-[#c9a45c]/15 hover:bg-[#c9a45c] border border-[#c9a45c]/50 text-[#f1dcd0] hover:text-[#0a0a0a] transition-colors text-[11px] font-semibold uppercase tracking-[0.18em]"
              aria-label={mounted && totalCount > 0 ? `Shopping Bag with ${totalCount} items` : 'Shopping Bag'}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bag</span>
              <span
                ref={cartBadgeRef}
                className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#c9a45c] text-[#0a0a0a] text-[10px] font-bold flex items-center justify-center will-change-transform"
              >
                {mounted ? totalCount : 0}
              </span>
            </button>

            {/* Fullscreen Menu Trigger (Magnetic) */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              data-magnetic
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#f1dcd0]/25 hover:border-[#c9a45c] text-[#f1dcd0] hover:text-[#c9a45c] transition-colors text-[11px] uppercase tracking-[0.2em]"
              aria-label="Open Atelier Menu"
            >
              <span className="hidden sm:inline">Menu</span>
              <span className="flex flex-col gap-1 w-4">
                <span className="w-full h-px bg-current" />
                <span className="w-2/3 h-px bg-[#c9a45c] ml-auto" />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Non-home subpage spacer so fixed Navbar never covers top titles */}
      {!isHome && <div aria-hidden="true" className="h-[72px] sm:h-[78px] shrink-0" />}

      {/* Fullscreen Staggered Atelier Overlay Menu */}
      {menuOpen && (
        <div
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label="Atelier Navigation Menu"
          className="fixed inset-0 z-[75] bg-[#0a0a0a]/96 backdrop-blur-2xl text-[#f1dcd0] flex flex-col justify-between overflow-y-auto px-6 sm:px-12 lg:px-20 py-6 sm:py-10"
        >
          {/* Top Overlay Bar */}
          <div className="flex items-center justify-between border-b border-[#c9a45c]/20 pb-5">
            <span className="text-[11px] uppercase tracking-[0.35em] text-[#c9a45c]">
              {siteName} • Maison Navigation
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              data-magnetic
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#c9a45c]/40 hover:bg-[#c9a45c] hover:text-[#0a0a0a] text-xs uppercase tracking-[0.2em] transition-colors"
              aria-label="Close navigation overlay"
            >
              <span>Close</span>
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Main Staggered Navigation Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-8 my-auto">
            <div className="lg:col-span-8 space-y-2 sm:space-y-3">
              <div className="overflow-hidden">
                <Link
                  href="/category/all"
                  data-menu-item
                  onClick={() => setMenuOpen(false)}
                  className="group flex items-baseline gap-4 py-1 text-3xl sm:text-5xl lg:text-6xl font-serif font-normal text-[#f1dcd0] hover:text-[#c9a45c] transition-colors will-change-transform"
                >
                  <span className="text-xs font-sans tracking-[0.25em] text-[#c9a45c]/70">00</span>
                  <span>All Creations</span>
                  <ArrowUpRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity text-[#c9a45c]" />
                </Link>
              </div>

              {curatedCategories.map((cat, idx) => (
                <div key={cat.id} className="overflow-hidden">
                  <Link
                    href={`/category/${cat.slug}`}
                    data-menu-item
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-baseline gap-4 py-1 text-3xl sm:text-5xl lg:text-6xl font-serif font-normal text-[#f1dcd0] hover:text-[#c9a45c] transition-colors will-change-transform"
                  >
                    <span className="text-xs font-sans tracking-[0.25em] text-[#c9a45c]/70">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{cat.name}</span>
                    <ArrowUpRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity text-[#c9a45c]" />
                  </Link>
                </div>
              ))}

              <div className="overflow-hidden pt-2">
                <Link
                  href="/clearance"
                  data-menu-item
                  onClick={() => setMenuOpen(false)}
                  className="group inline-flex items-center gap-3 py-1 text-2xl sm:text-4xl font-serif italic text-[#c9a45c] hover:text-[#e7cfa0] transition-colors will-change-transform"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Vault Clearance — Up to 50% Off</span>
                </Link>
              </div>
            </div>

            {/* Right Search, Member & Concierge Panel */}
            <div data-menu-meta className="lg:col-span-4 space-y-6 lg:border-l lg:border-[#c9a45c]/20 lg:pl-10">
              <form onSubmit={handleSearchSubmit} className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.28em] text-[#c9a45c] block">
                  Search Atelier
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#c9a45c] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="Solitaire, Kadas, Jhumkas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs py-3 pl-10 pr-4 rounded-xl bg-[#121110] border border-[#c9a45c]/30 text-[#f1dcd0] placeholder:text-[#f1dcd0]/40 focus:outline-none focus:border-[#c9a45c]"
                  />
                </div>
              </form>

              <div className="space-y-3 text-xs">
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#c9a45c] block">
                  Client Services
                </span>
                <div className="flex flex-col gap-2.5 text-[#f1dcd0]/80">
                  <Link
                    href="/track-order"
                    onClick={() => setMenuOpen(false)}
                    className="hover:text-[#c9a45c] flex items-center gap-2 transition-colors"
                  >
                    <Truck className="w-4 h-4 text-[#c9a45c]" />
                    <span>Track Shipment Status</span>
                  </Link>
                  <Link
                    href={mounted && user ? '/account' : '/login'}
                    onClick={() => setMenuOpen(false)}
                    className="hover:text-[#c9a45c] flex items-center gap-2 transition-colors"
                  >
                    <User className="w-4 h-4 text-[#c9a45c]" />
                    <span>{mounted && user ? `My Account (${user.name})` : 'Sign In / Register'}</span>
                  </Link>
                  <a
                    href="tel:+916352273970"
                    className="hover:text-[#c9a45c] flex items-center gap-2 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#c9a45c]" />
                    <span>Concierge: +91 63522 73970</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-[#c9a45c]/20 pt-4 flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.25em] text-[#f1dcd0]/45">
            <span>18K Micro Gold PVD • Waterproof &amp; Anti-Tarnish</span>
            <span>Insured Pan-India Express Transit</span>
          </div>
        </div>
      )}
    </>
  );
}
