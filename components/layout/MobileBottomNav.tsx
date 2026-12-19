'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Gem,
  Search,
  ShoppingBag,
  User,
  X,
  ArrowRight,
} from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { useCustomerStore } from '@/lib/customer-store';

function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export default function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useHydrated();
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const totalCount = useCartStore((s) => s.getTotalCount());
  const openCart = useCartStore((s) => s.openDrawer);
  const { user, fetchUser } = useCustomerStore();

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Don't render on admin dashboard routes
  if (pathname.startsWith('/admin')) {
    return null;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchModalOpen(false);
      router.push(`/category/all?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const isHomeActive = pathname === '/';
  const isCollectionsActive = pathname.startsWith('/category');
  const isAccountActive = pathname === '/account' || pathname === '/login' || pathname === '/register';

  return (
    <>
      {/* 1. Mobile Bottom Tab Bar (Obsidian Glass) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0a0a0a]/92 backdrop-blur-xl border-t border-[#c9a45c]/25 shadow-[0_-8px_30px_rgba(0,0,0,0.65)] pb-[max(env(safe-area-inset-bottom),0px)]"
      >
        <div className="grid grid-cols-5 h-16 items-center max-w-md mx-auto px-2">
          {/* Tab 1: Home */}
          <Link
            href="/"
            className={`flex flex-col items-center justify-center py-1 transition-colors ${
              isHomeActive
                ? 'text-[#c9a45c]'
                : 'text-[#f1dcd0]/60 hover:text-[#f1dcd0]'
            }`}
          >
            <div className="relative">
              <Home className={`w-5 h-5 ${isHomeActive ? 'stroke-[2.3]' : 'stroke-[1.7]'}`} />
              {isHomeActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#c9a45c]" />
              )}
            </div>
            <span className={`text-[10px] mt-1 tracking-tight ${isHomeActive ? 'font-semibold' : 'font-medium'}`}>
              Home
            </span>
          </Link>

          {/* Tab 2: Collections */}
          <Link
            href="/category/all"
            className={`flex flex-col items-center justify-center py-1 transition-colors ${
              isCollectionsActive
                ? 'text-[#c9a45c]'
                : 'text-[#f1dcd0]/60 hover:text-[#f1dcd0]'
            }`}
          >
            <div className="relative">
              <Gem className={`w-5 h-5 ${isCollectionsActive ? 'stroke-[2.3]' : 'stroke-[1.7]'}`} />
              {isCollectionsActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#c9a45c]" />
              )}
            </div>
            <span className={`text-[10px] mt-1 tracking-tight ${isCollectionsActive ? 'font-semibold' : 'font-medium'}`}>
              Catalog
            </span>
          </Link>

          {/* Tab 3: Search Modal Button */}
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="flex flex-col items-center justify-center py-1 text-[#f1dcd0]/60 hover:text-[#c9a45c] transition-colors"
            aria-label="Search jewellery"
          >
            <Search className="w-5 h-5 stroke-[1.7]" />
            <span className="text-[10px] mt-1 font-medium tracking-tight">Search</span>
          </button>

          {/* Tab 4: Shopping Bag / Cart */}
          <button
            type="button"
            onClick={openCart}
            data-cart-target="true"
            className="relative flex flex-col items-center justify-center py-1 text-[#f1dcd0]/60 hover:text-[#c9a45c] transition-colors"
            aria-label="Open Shopping Bag"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5 stroke-[1.7]" />
              {mounted && totalCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-[#c9a45c] text-[#0a0a0a] text-[10px] font-bold rounded-full min-w-[17px] h-[17px] flex items-center justify-center px-1 shadow-sm border border-[#0a0a0a]">
                  {totalCount}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-1 font-medium tracking-tight">Bag</span>
          </button>

          {/* Tab 5: Account / Profile */}
          <Link
            href={mounted && user ? '/account' : '/login'}
            className={`flex flex-col items-center justify-center py-1 transition-colors ${
              isAccountActive
                ? 'text-[#c9a45c]'
                : 'text-[#f1dcd0]/60 hover:text-[#f1dcd0]'
            }`}
          >
            <div className="relative">
              <User className={`w-5 h-5 ${isAccountActive ? 'stroke-[2.3]' : 'stroke-[1.7]'}`} />
              {isAccountActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#c9a45c]" />
              )}
            </div>
            <span className={`text-[10px] mt-1 tracking-tight ${isAccountActive ? 'font-semibold' : 'font-medium'}`}>
              {mounted && user ? user.name.split(' ')[0] : 'Account'}
            </span>
          </Link>
        </div>
      </nav>

      {/* 2. Fullscreen Mobile Search Overlay (Dark Obsidian Theme) */}
      {searchModalOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-[#0a0a0a]/85 backdrop-blur-lg flex flex-col justify-start">
          <div className="bg-[#11100e] p-4 shadow-2xl border-b border-[#c9a45c]/25 text-[#f1dcd0]">
            <div className="flex items-center justify-between pb-3">
              <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-[#c9a45c]">
                Search Anti-Tarnish Jewellery
              </span>
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="p-1.5 text-[#f1dcd0]/60 hover:text-[#f1dcd0] rounded-full"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-[#c9a45c] absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                type="text"
                autoFocus
                placeholder="Search anti-tarnish rings, cz necklaces, solitaires..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-sm py-3 pl-10 pr-12 rounded-xl border border-[#c9a45c]/45 focus:outline-none focus:border-[#c9a45c] bg-[#0a0a0a] text-[#f1dcd0] placeholder:text-[#f1dcd0]/40"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 p-1.5 bg-[#c9a45c] text-[#0a0a0a] rounded-lg hover:bg-[#d8b673] transition-colors"
                aria-label="Submit search"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Popular Quick Search Pills */}
            <div className="mt-3.5 pt-3 border-t border-[#c9a45c]/15">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[#f1dcd0]/60 block mb-2">
                Popular Searches:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Anti-Tarnish',
                  'Waterproof Kadas',
                  'CZ Solitaire Rings',
                  'Temple Haarams',
                  'Polki Choker',
                  'Rose Gold',
                  'Clearance Sale',
                ].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setSearchModalOpen(false);
                      if (tag === 'Clearance Sale') {
                        router.push('/clearance');
                      } else {
                        router.push(`/category/all?search=${encodeURIComponent(tag)}`);
                      }
                    }}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                      tag === 'Clearance Sale'
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/35 font-semibold'
                        : 'bg-[#171512] hover:border-[#c9a45c] border-[#c9a45c]/20 text-[#f1dcd0]/80'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Category Shortcuts */}
            <div className="mt-4 pt-3 border-t border-[#c9a45c]/15">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[#f1dcd0]/60 block mb-2.5">
                Browse Collections:
              </span>
              <div className="grid grid-cols-5 gap-2 text-center">
                {[
                  { name: 'Rings', slug: 'rings', img: '/categories/rings.jpg' },
                  { name: 'Necklaces', slug: 'necklaces', img: '/categories/necklaces.jpg' },
                  { name: 'Earrings', slug: 'earrings', img: '/categories/earrings.jpg' },
                  { name: 'Bangles', slug: 'bangles-bracelets', img: '/categories/bangles.jpg' },
                  { name: 'Solitaires', slug: 'solitaires', img: '/categories/solitaires.jpg' },
                ].map((c) => (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    onClick={() => setSearchModalOpen(false)}
                    className="flex flex-col items-center group"
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#c9a45c]/40 group-hover:border-[#c9a45c]">
                      <img
                        src={c.img}
                        alt={c.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/products/gold-floral-ring.jpg';
                        }}
                      />
                    </div>
                    <span className="text-[10.5px] font-medium text-[#f1dcd0]/80 mt-1 truncate max-w-[55px]">
                      {c.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div
            className="flex-1"
            onClick={() => setSearchModalOpen(false)}
          />
        </div>
      )}
    </>
  );
}
