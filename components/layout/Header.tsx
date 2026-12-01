'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  ShieldCheck,
  Sparkles,
  User,
  Truck,
  ChevronDown,
  ChevronRight,
  Package,
  LogOut,
  LogIn,
  Settings,
  Phone,
  ArrowRight,
  Gem,
} from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { useCustomerStore } from '@/lib/customer-store';
import { useBrandStore } from '@/lib/brand-store';

interface HeaderProps {
  categories?: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
}

export default function Header({ categories = [] }: HeaderProps) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const accountRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  const totalCount = useCartStore((s) => s.getTotalCount());
  const openCart = useCartStore((s) => s.openDrawer);
  const { user, fetchUser, logout } = useCustomerStore();
  const { siteName, siteLogo, fetchBrand } = useBrandStore();

  useEffect(() => {
    setMounted(true);
    fetchUser();
    fetchBrand();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [fetchUser]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      setMobileMenuOpen(false);
      window.location.href = `/category/all?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  // Curate and deduplicate categories for clean presentation without wrapping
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

    // Deduplicate: If "Bangles & Bracelets" is present, filter out standalone "Bangles" and "Bracelets"
    const hasCombined = raw.some(
      (c) => c.slug === 'bangles-bracelets' || c.name.toLowerCase().includes('&')
    );
    const filtered = hasCombined
      ? raw.filter((c) => c.slug !== 'bangles' && c.slug !== 'bracelets')
      : raw;

    // Remove any exact slug duplicates
    const seen = new Set<string>();
    return filtered.filter((c) => {
      if (seen.has(c.slug)) return false;
      seen.add(c.slug);
      return true;
    });
  }, [categories]);

  return (
    <header className="sticky top-0 z-50 w-full font-sans transition-all duration-300">
      {/* 1. Luxury Top Announcement Bar */}
      <div
        className={`bg-gradient-to-r from-stone-950 via-[#1C1813] to-stone-950 text-stone-200 text-[10px] sm:text-[11px] py-1.5 px-3 sm:px-6 border-b border-[#D4AF37]/25 shadow-inner transition-all duration-300 ${
          isScrolled ? 'hidden lg:block lg:py-1' : 'block'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Left Feature Pill */}
          <div className="flex items-center gap-2 overflow-hidden w-full sm:w-auto justify-center sm:justify-start">
            <span className="flex items-center gap-1.5 text-[#E6CA65] font-medium tracking-wider uppercase text-[9.5px] sm:text-[10.5px] truncate">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#D4AF37] animate-pulse flex-shrink-0" />
              <span className="truncate">Complimentary Insured Delivery Across India</span>
            </span>
            <span className="hidden md:inline text-stone-600">|</span>
            <span className="hidden md:flex items-center gap-1 text-stone-400 text-[10.5px]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>100% Anti-Tarnish & Waterproof Certified</span>
            </span>
          </div>

          {/* Right Support Contact & Quick Links */}
          <div className="hidden sm:flex items-center gap-4 text-stone-400 text-[10.5px] flex-shrink-0">
            <a
              href="tel:+916352273970"
              className="hover:text-[#D4AF37] flex items-center gap-1 transition-colors"
            >
              <Phone className="w-3 h-3 text-[#D4AF37]" />
              <span>Concierge: +91 63522 73970</span>
            </a>
            <span className="text-stone-700">|</span>
            <Link
              href="/track-order"
              className="hover:text-[#D4AF37] flex items-center gap-1 transition-colors tracking-wider uppercase text-[10px] font-semibold text-stone-300"
            >
              <Truck className="w-3 h-3 text-[#D4AF37]" />
              <span>Track Order</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Main Luxury Header */}
      <nav
        className={`w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-xl shadow-[0_4px_25px_rgba(0,0,0,0.06)] border-b border-[#D4AF37]/20 py-2 sm:py-2.5'
            : 'bg-white border-b border-stone-200/90 py-3 sm:py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          {/* Main Header Flex Container: 3 Balanced Zones */}
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            
            {/* === ZONE 1: LEFT === */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {/* Mobile / Tablet Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 text-stone-800 hover:text-[#9A7B1C] transition-colors rounded-full hover:bg-stone-100 flex items-center justify-center w-10 h-10 active:scale-95"
                aria-label="Open mobile menu"
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              {/* Desktop Search Bar (Expandable or inline) */}
              <div className="hidden lg:block relative">
                {isSearchOpen ? (
                  <form onSubmit={handleSearchSubmit} className="flex items-center">
                    <div className="relative flex items-center">
                      <Search className="w-3.5 h-3.5 text-[#9A7B1C] absolute left-3 pointer-events-none" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search diamonds, rings, gold..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-56 xl:w-64 text-xs py-2 pl-8 pr-8 rounded-full border border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 bg-[#FDFBF7] shadow-inner"
                      />
                      <button
                        type="button"
                        onClick={() => setIsSearchOpen(false)}
                        className="absolute right-2 p-1 text-stone-400 hover:text-stone-700"
                        aria-label="Close search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setIsSearchOpen(true)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-stone-200 text-stone-600 hover:border-[#D4AF37] hover:text-[#9A7B1C] hover:bg-[#FDFBF7] transition-all text-xs group"
                    aria-label="Search fine jewellery catalogue"
                  >
                    <Search className="w-3.5 h-3.5 text-stone-500 group-hover:text-[#9A7B1C] transition-colors" />
                    <span className="hidden xl:inline text-[11px] text-stone-400 font-medium">Search fine jewellery...</span>
                    <span className="xl:hidden text-[11px] font-semibold">Search</span>
                  </button>
                )}
              </div>

              {/* Mobile Quick Search Button */}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(true);
                }}
                className="lg:hidden p-2 text-stone-700 hover:text-[#9A7B1C] hover:bg-stone-100 rounded-full transition-colors w-9 h-9 flex items-center justify-center active:scale-95"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>

            {/* === ZONE 2: CENTER (The Royal Brand Insignia & Logo) === */}
            <div className="flex-1 flex justify-center text-center px-1">
              <Link href="/" className="inline-flex items-center gap-2 sm:gap-3 group max-w-full">
                {/* Brand Logo Emblem */}
                <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-md group-hover:shadow-[0_0_15px_rgba(212,175,55,0.45)] transition-all flex-shrink-0 bg-black">
                  <img
                    src={siteLogo || '/images/logo.png'}
                    alt={siteName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/logo.png';
                    }}
                  />
                </div>

                {/* Typography */}
                <div className="flex flex-col text-left truncate">
                  <span className="font-serif text-sm sm:text-lg lg:text-[22px] xl:text-[24px] font-bold tracking-[0.10em] sm:tracking-[0.14em] text-stone-950 group-hover:text-[#9A7B1C] transition-colors uppercase leading-none truncate">
                    {siteName}
                  </span>
                  <span className="text-[6.5px] sm:text-[7.5px] lg:text-[8px] tracking-[0.22em] sm:tracking-[0.28em] uppercase text-[#9A7B1C] font-semibold mt-0.5 truncate">
                    Anti-Tarnish • Waterproof • Est. 2026
                  </span>
                </div>
              </Link>
            </div>

            {/* === ZONE 3: RIGHT (Customer Actions) === */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
              {/* Order Tracking Link (Desktop) */}
              <Link
                href="/track-order"
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-stone-700 hover:text-stone-900 border border-stone-200 hover:border-[#D4AF37] hover:bg-[#FDFBF7] transition-all"
              >
                <Truck className="w-3.5 h-3.5 text-[#9A7B1C]" />
                <span className="tracking-wide text-[11px] uppercase">Track Order</span>
              </Link>

              {/* Customer Account / Sign In Dropdown */}
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                  className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full border transition-all ${
                    accountMenuOpen || (mounted && user)
                      ? 'border-[#D4AF37] text-stone-900 bg-[#FDFBF7] shadow-sm'
                      : 'border-stone-200 text-stone-700 hover:border-[#D4AF37] hover:text-[#9A7B1C] hover:bg-[#FAF8F5]'
                  }`}
                  aria-label="Account options"
                >
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-stone-100 flex items-center justify-center text-[#9A7B1C] flex-shrink-0">
                    <User className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </div>
                  {mounted && user ? (
                    <span className="hidden md:inline text-xs font-bold max-w-[85px] truncate text-stone-900">
                      {user.name.split(' ')[0]}
                    </span>
                  ) : (
                    <span className="hidden md:inline text-[11px] font-semibold uppercase tracking-wider text-stone-700">
                      Account
                    </span>
                  )}
                  <ChevronDown className="w-3 h-3 text-stone-400 hidden sm:inline" />
                </button>

                {/* Account Dropdown Menu */}
                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-stone-200/90 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    {mounted && user ? (
                      <>
                        <div className="px-4 py-3 border-b border-stone-100 bg-[#FAF9F6]">
                          <span className="text-[10px] uppercase tracking-wider text-[#9A7B1C] font-bold block">
                            Logged In Member
                          </span>
                          <span className="text-xs font-bold text-stone-900 block truncate">
                            {user.name}
                          </span>
                          <span className="text-[11px] text-stone-500 font-mono">
                            +91 {user.phone}
                          </span>
                        </div>

                        <Link
                          href="/account"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-stone-700 hover:bg-stone-50 hover:text-[#9A7B1C] transition-colors"
                        >
                          <Package className="w-4 h-4 text-[#D4AF37]" />
                          <span className="font-medium">My Orders & Address Profile</span>
                        </Link>

                        <Link
                          href="/track-order"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-stone-700 hover:bg-stone-50 hover:text-[#9A7B1C] transition-colors"
                        >
                          <Truck className="w-4 h-4 text-[#D4AF37]" />
                          <span className="font-medium">Track Live Shipment</span>
                        </Link>

                        <div className="border-t border-stone-100 my-1" />

                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors text-left font-medium"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="px-4 py-3 border-b border-stone-100 bg-[#FAF9F6]">
                          <span className="text-xs font-serif font-bold text-stone-900 block">
                            Welcome to {siteName}
                          </span>
                          <span className="text-[10px] text-stone-500">
                            Sign in to track orders, save shipping address and favorite pieces
                          </span>
                        </div>

                        <div className="p-2">
                          <Link
                            href="/login"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-stone-950 hover:bg-[#9A7B1C] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm"
                          >
                            <LogIn className="w-3.5 h-3.5 text-[#D4AF37]" />
                            <span>Sign In / Register</span>
                          </Link>
                        </div>

                        <Link
                          href="/track-order"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs text-stone-600 hover:bg-stone-50 hover:text-stone-900 transition-colors"
                        >
                          <Truck className="w-4 h-4 text-stone-400" />
                          <span>Track Order (No login required)</span>
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Shopping Bag Button with Live Item Count */}
              <button
                type="button"
                onClick={openCart}
                className="relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-stone-950 to-stone-900 hover:from-[#9A7B1C] hover:to-[#B38F24] text-white rounded-full transition-all duration-300 shadow-md hover:shadow-lg active:scale-95 group flex-shrink-0"
                aria-label={mounted && totalCount > 0 ? `Shopping Cart with ${totalCount} items` : 'Shopping Cart'}
              >
                <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FAF8F5] transition-transform duration-200 group-hover:scale-110" />
                <span className="hidden sm:inline text-[10.5px] sm:text-[11px] font-bold tracking-wider uppercase">
                  Bag
                </span>
                {mounted && totalCount > 0 ? (
                  <span className="bg-[#D4AF37] text-stone-950 text-[10px] font-extrabold rounded-full px-1.5 py-0.2 min-w-[18px] text-center shadow">
                    {totalCount}
                  </span>
                ) : (
                  <span className="text-stone-400 text-[10px] hidden sm:inline">(0)</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 3. Dedicated Category Navigation Strip (Desktop Only) */}
        <div className="hidden lg:block border-t border-stone-100/80 bg-[#FCFBF8]/60 backdrop-blur-sm mt-2.5 pt-2 pb-1">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center justify-center space-x-6 xl:space-x-8 overflow-x-auto no-scrollbar py-0.5">
              <Link
                href="/category/all"
                className={`text-[11.5px] xl:text-[12px] font-semibold tracking-[0.18em] uppercase transition-colors relative py-1.5 group whitespace-nowrap ${
                  pathname === '/category/all'
                    ? 'text-[#9A7B1C]'
                    : 'text-stone-700 hover:text-stone-950'
                }`}
              >
                <span>All Creations</span>
                <span
                  className={`absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#D4AF37] to-[#9A7B1C] transition-transform duration-300 origin-left ${
                    pathname === '/category/all' ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </Link>

              {curatedCategories.map((cat) => {
                const isActive = pathname === `/category/${cat.slug}`;
                return (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className={`text-[11.5px] xl:text-[12px] font-semibold tracking-[0.18em] uppercase transition-colors relative py-1.5 group whitespace-nowrap ${
                      isActive
                        ? 'text-[#9A7B1C]'
                        : 'text-stone-700 hover:text-stone-950'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      className={`absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#D4AF37] to-[#9A7B1C] transition-transform duration-300 origin-left ${
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </Link>
                );
              })}

              {/* Clearance Sale Menu Item with Vibrant Discount Badge */}
              <Link
                href="/clearance"
                className={`text-[11.5px] xl:text-[12px] font-bold tracking-[0.18em] uppercase transition-colors relative py-1.5 group whitespace-nowrap flex items-center gap-1.5 ${
                  pathname === '/clearance'
                    ? 'text-red-600'
                    : 'text-red-600 hover:text-red-700'
                }`}
              >
                <span className="bg-gradient-to-r from-red-600 to-rose-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-sm tracking-wider animate-pulse">
                  SALE
                </span>
                <span>Clearance Sale</span>
                <span
                  className={`absolute bottom-0 left-0 w-full h-[2px] bg-red-600 transition-transform duration-300 origin-left ${
                    pathname === '/clearance' ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </Link>
            </nav>
          </div>
        </div>

        {/* 4. Luxury Mobile Navigation Drawer (Slide-Over Sheet) */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            {/* Dark Backdrop */}
            <div
              className="fixed inset-0 bg-stone-950/60 backdrop-blur-sm transition-opacity duration-300"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />

            {/* Slide-out Sheet */}
            <div
              ref={mobileDrawerRef}
              className="relative w-[85vw] max-w-sm bg-white h-full shadow-2xl flex flex-col z-50 animate-in slide-in-from-left duration-300 overflow-y-auto"
            >
              {/* Drawer Top Header */}
              <div className="p-4 border-b border-stone-200/90 flex items-center justify-between bg-[#FDFBF7]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-[#D4AF37] flex-shrink-0 bg-black">
                    <img
                      src={siteLogo || '/images/logo.png'}
                      alt={siteName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/logo.png';
                      }}
                    />
                  </div>
                  <div>
                    <span className="font-serif text-sm font-bold tracking-[0.10em] uppercase text-stone-950 block">
                      {siteName}
                    </span>
                    <span className="text-[7.5px] tracking-[0.20em] uppercase text-[#9A7B1C] font-semibold block">
                      Anti-Tarnish • Waterproof
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-stone-500 hover:text-stone-900 rounded-full hover:bg-stone-200/60 transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="p-4 space-y-4 flex-1">
                {/* Search Form */}
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="w-4 h-4 text-[#9A7B1C] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Search anti-tarnish rings, necklaces, bangles..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs py-2.5 pl-10 pr-4 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-stone-50"
                  />
                </form>

                {/* Member Profile Banner */}
                {mounted && user ? (
                  <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#FDFBF7] to-[#FAF8F5] border border-[#D4AF37]/40 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[9.5px] uppercase tracking-wider text-[#9A7B1C] font-bold block">
                        Welcome Member
                      </span>
                      <span className="text-xs font-bold text-stone-900 block">{user.name}</span>
                      <span className="text-[10.5px] text-stone-500 font-mono">+91 {user.phone}</span>
                    </div>
                    <Link
                      href="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-1.5 bg-stone-950 text-white text-[11px] font-semibold rounded-lg hover:bg-[#9A7B1C] transition-colors"
                    >
                      My Profile
                    </Link>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 p-3 rounded-xl bg-stone-950 text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#9A7B1C] transition-colors shadow-sm"
                  >
                    <LogIn className="w-4 h-4 text-[#D4AF37]" />
                    <span>Customer Sign In / Register</span>
                  </Link>
                )}

                {/* Collections Navigation List */}
                <div className="space-y-1 pt-1">
                  <div className="text-[10px] uppercase tracking-widest font-bold text-[#9A7B1C] px-2 py-1">
                    Anti-Tarnish Jewellery Collections
                  </div>
                  
                  {/* Clearance Sale Highlight */}
                  <Link
                    href="/clearance"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 text-xs font-bold text-red-600 bg-red-50/70 border border-red-200/80 rounded-xl transition-colors group mb-1.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-white shadow-sm">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                      <span className="uppercase tracking-wider">Clearance Sale</span>
                    </div>
                    <span className="bg-red-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-sm">
                      UP TO 50% OFF
                    </span>
                  </Link>

                  <Link
                    href="/category/all"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 text-xs font-semibold text-stone-900 hover:bg-[#FAF8F5] hover:text-[#9A7B1C] rounded-xl transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#9A7B1C]">
                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                      </div>
                      <span className="uppercase tracking-wider">All Creations</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  {curatedCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/category/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 text-xs font-medium text-stone-800 hover:bg-[#FAF8F5] hover:text-[#9A7B1C] rounded-xl transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-600 group-hover:border-[#D4AF37] group-hover:text-[#9A7B1C] transition-colors">
                          <Gem className="w-3.5 h-3.5" />
                        </div>
                        <span className="uppercase tracking-wider">{cat.name}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  ))}
                </div>

                {/* Quick Utility Links */}
                <div className="pt-3 border-t border-stone-100 space-y-1 text-xs">
                  <Link
                    href="/track-order"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 font-medium text-stone-700 hover:text-[#9A7B1C] flex items-center gap-2.5 rounded-lg hover:bg-stone-50"
                  >
                    <Truck className="w-4 h-4 text-[#D4AF37]" />
                    <span>Track Shipment Order</span>
                  </Link>

                  <a
                    href="https://wa.me/916352273970"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2.5 font-medium text-emerald-700 hover:text-emerald-800 flex items-center gap-2.5 rounded-lg hover:bg-emerald-50/50"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span>WhatsApp Concierge (+91 63522 73970)</span>
                  </a>

                  <a
                    href="tel:+916352273970"
                    className="px-3 py-2.5 font-medium text-stone-700 hover:text-[#9A7B1C] flex items-center gap-2.5 rounded-lg hover:bg-stone-50"
                  >
                    <Phone className="w-4 h-4 text-[#D4AF37]" />
                    <span>Call Concierge (+91 63522 73970)</span>
                  </a>

                  {mounted && user && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logout();
                      }}
                      className="w-full px-3 py-2 text-rose-600 hover:bg-rose-50 text-left flex items-center gap-2.5 rounded-lg font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Drawer Bottom Footer */}
              <div className="p-4 border-t border-stone-100 bg-[#FAF9F6] text-center text-[10px] text-stone-500">
                <span>100% Anti-Tarnish & Waterproof • Insured Pan-India Delivery</span>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
