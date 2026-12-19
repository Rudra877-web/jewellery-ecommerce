'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import { MessageSquare, Sparkles } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useBrandStore } from '@/lib/brand-store';
import { useJourneyStore } from '@/lib/journey/store';

function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export default function WhatsAppFloatingWidget() {
  const pathname = usePathname();
  const { siteName, ownerWhatsappNumber, fetchBrand } = useBrandStore();
  const journeyActive = useJourneyStore((s) => s.isActive);
  const mounted = useHydrated();

  useEffect(() => {
    fetchBrand();
  }, [fetchBrand]);

  // Hide floating concierge pill during active full-viewport RingJourney so it never overlaps stage controls
  if (!mounted || pathname.startsWith('/admin') || (pathname === '/' && journeyActive)) {
    return null;
  }

  const phoneNumber = (ownerWhatsappNumber || '').replace(/\D/g, '');
  if (!phoneNumber) return null;
  const cleanPhone = phoneNumber.length === 10 ? `91${phoneNumber}` : phoneNumber;
  const message = encodeURIComponent(
    `Namaste ${siteName}! I am browsing your Anti-Tarnish & Waterproof fashion jewellery collections and would love concierge assistance with sizes, colors, and designs.`
  );
  const waUrl = `https://wa.me/${cleanPhone}?text=${message}`;

  return (
    <div className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-3">
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-magnetic
        aria-label="Chat with Jewellery Concierge on WhatsApp"
        className="group relative flex items-center gap-2.5 px-4 py-3 bg-[#11100e]/92 backdrop-blur-xl hover:bg-[#181612] text-[#f1dcd0] rounded-full shadow-[0_12px_35px_rgba(0,0,0,0.6)] transition-all duration-300 border border-[#c9a45c]/45 hover:border-[#c9a45c] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]/50"
      >
        {/* Subtle live emerald availability dot */}
        <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border border-[#0a0a0a]" />
        </span>

        {/* WhatsApp Icon Badge */}
        <span className="w-7 h-7 rounded-full bg-[#25D366]/15 border border-[#25D366]/45 flex items-center justify-center text-[#25D366]">
          <MessageSquare className="w-4 h-4 fill-current" />
        </span>

        <div className="hidden sm:flex flex-col text-left pr-1">
          <span className="text-[9px] uppercase tracking-[0.22em] font-semibold text-[#c9a45c] flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-[#c9a45c]" />
            Concierge
          </span>
          <span className="text-xs font-medium text-[#f1dcd0] leading-tight">
            WhatsApp Us
          </span>
        </div>
      </a>
    </div>
  );
}
