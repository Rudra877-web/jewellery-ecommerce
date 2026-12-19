'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck, Truck, RotateCcw, Award, Phone, Mail, MapPin } from 'lucide-react';
import { useBrandStore } from '@/lib/brand-store';

export default function Footer() {
  const { siteName, siteLogo, ownerWhatsappNumber, fetchBrand } = useBrandStore();

  useEffect(() => {
    fetchBrand();
  }, [fetchBrand]);

  const cleanWa = (ownerWhatsappNumber || '').trim();

  return (
    <footer className="bg-[#080706] text-[#f1dcd0]/80 pt-16 pb-12 border-t border-[#c9a45c]/25">
      {/* Trust Badges Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 border-b border-[#c9a45c]/15">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-center">
          <div className="flex flex-col items-center space-y-2 p-5 rounded-2xl bg-[#11100e] border border-[#c9a45c]/15 hover:border-[#c9a45c]/35 transition-colors">
            <div className="w-12 h-12 rounded-full bg-[#c9a45c]/10 border border-[#c9a45c]/30 flex items-center justify-center text-[#c9a45c]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-base font-semibold text-[#f1dcd0]">100% Anti-Tarnish</h4>
            <p className="text-xs text-[#f1dcd0]/60">
              18K Micro Gold PVD Plated, waterproof and non-fading guarantee
            </p>
          </div>

          <div className="flex flex-col items-center space-y-2 p-5 rounded-2xl bg-[#11100e] border border-[#c9a45c]/15 hover:border-[#c9a45c]/35 transition-colors">
            <div className="w-12 h-12 rounded-full bg-[#c9a45c]/10 border border-[#c9a45c]/30 flex items-center justify-center text-[#c9a45c]">
              <Award className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-base font-semibold text-[#f1dcd0]">AAA+ Zirconia &amp; Polki</h4>
            <p className="text-xs text-[#f1dcd0]/60">
              Hand-set flawless cubic zirconia and uncut imitation Polki
            </p>
          </div>

          <div className="flex flex-col items-center space-y-2 p-5 rounded-2xl bg-[#11100e] border border-[#c9a45c]/15 hover:border-[#c9a45c]/35 transition-colors">
            <div className="w-12 h-12 rounded-full bg-[#c9a45c]/10 border border-[#c9a45c]/30 flex items-center justify-center text-[#c9a45c]">
              <Truck className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-base font-semibold text-[#f1dcd0]">Insured Free Shipping</h4>
            <p className="text-xs text-[#f1dcd0]/60">
              Tamper-proof express air transit with live order tracking
            </p>
          </div>

          <div className="flex flex-col items-center space-y-2 p-5 rounded-2xl bg-[#11100e] border border-[#c9a45c]/15 hover:border-[#c9a45c]/35 transition-colors">
            <div className="w-12 h-12 rounded-full bg-[#c9a45c]/10 border border-[#c9a45c]/30 flex items-center justify-center text-[#c9a45c]">
              <RotateCcw className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-base font-semibold text-[#f1dcd0]">Hypoallergenic &amp; Safe</h4>
            <p className="text-xs text-[#f1dcd0]/60">
              100% nickel-free &amp; lead-free brass/steel for everyday comfort
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* Brand Column */}
        <div className="lg:col-span-2 space-y-4">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-[#c9a45c] bg-black flex-shrink-0">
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
              <span className="font-serif text-xl font-bold tracking-widest text-[#f1dcd0] group-hover:text-[#c9a45c] transition-colors uppercase block">
                {siteName}
              </span>
              <span className="block text-[9.5px] tracking-[0.25em] uppercase text-[#c9a45c] font-medium">
                Anti-Tarnish &amp; Waterproof Fashion Jewellery
              </span>
            </div>
          </Link>
          <p className="text-xs text-[#f1dcd0]/60 leading-relaxed pr-6">
            {siteName} brings luxury everyday elegance with durable 18K micro gold PVD
            plated brass &amp; steel designs, AAA+ cubic zirconia, and bridal polki. Certified waterproof,
            sweatproof, and 100% skin-safe.
          </p>
          {cleanWa && (
            <div className="pt-2 flex items-center space-x-3 text-xs text-[#f1dcd0]/70">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>WhatsApp Concierge Active ({cleanWa})</span>
              </span>
            </div>
          )}
        </div>

        {/* Categories */}
        <div className="space-y-3">
          <h5 className="font-serif text-sm font-semibold uppercase tracking-[0.2em] text-[#c9a45c]">
            Collections
          </h5>
          <ul className="space-y-2.5 text-xs text-[#f1dcd0]/70">
            <li>
              <Link
                href="/clearance"
                className="text-rose-400 font-semibold hover:text-rose-300 transition-colors inline-flex items-center gap-1.5"
              >
                <span>Archive Clearance</span>
                <span className="text-[9px] bg-rose-500/20 border border-rose-500/40 text-rose-300 px-1.5 py-0.5 rounded-full">
                  50% OFF
                </span>
              </Link>
            </li>
            <li><Link href="/category/rings" className="hover:text-[#c9a45c] transition-colors">Anti-Tarnish Rings</Link></li>
            <li><Link href="/category/necklaces" className="hover:text-[#c9a45c] transition-colors">Chokers &amp; Haarams</Link></li>
            <li><Link href="/category/earrings" className="hover:text-[#c9a45c] transition-colors">Jhumkas &amp; Balis</Link></li>
            <li><Link href="/category/bangles-bracelets" className="hover:text-[#c9a45c] transition-colors">Kadas &amp; Bangles</Link></li>
            <li><Link href="/category/solitaires" className="hover:text-[#c9a45c] transition-colors">Solitaire Designs</Link></li>
          </ul>
        </div>

        {/* Customer Care */}
        <div className="space-y-3">
          <h5 className="font-serif text-sm font-semibold uppercase tracking-[0.2em] text-[#c9a45c]">
            Customer Care
          </h5>
          <ul className="space-y-2.5 text-xs text-[#f1dcd0]/70">
            <li><Link href="/track-order" className="hover:text-[#c9a45c] transition-colors">Track Order Status</Link></li>
            <li><Link href="/cart" className="hover:text-[#c9a45c] transition-colors">Shopping Bag</Link></li>
            <li><Link href="/checkout" className="hover:text-[#c9a45c] transition-colors">Insured Checkout</Link></li>
            <li><Link href="/account" className="hover:text-[#c9a45c] transition-colors">My Orders &amp; Address</Link></li>
            <li><span className="text-[#f1dcd0]/50">Anti-Tarnish Care &amp; Warranty</span></li>
          </ul>
        </div>

        {/* Flagship Boutiques & Contact */}
        <div className="space-y-3">
          <h5 className="font-serif text-sm font-semibold uppercase tracking-[0.2em] text-[#c9a45c]">
            Boutique &amp; Concierge
          </h5>
          <div className="space-y-2.5 text-xs text-[#f1dcd0]/65">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#c9a45c] flex-shrink-0 mt-0.5" />
              <span>Zaveri Bazaar, Kalbadevi, Mumbai 400002</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#c9a45c] flex-shrink-0" />
              <span>+91 63522 73970 (Concierge)</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#c9a45c] flex-shrink-0" />
              <span>concierge@shreefashionjewellery.com</span>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright & Disclaimer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-4 border-t border-[#c9a45c]/15 text-center text-xs text-[#f1dcd0]/45 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© 2026 {siteName}. All rights reserved.</p>
        <p className="text-[11px] text-[#f1dcd0]/45">
          Crafted with devotion • Premium Anti-Tarnish &amp; Waterproof Fashion Jewellery.
        </p>
      </div>
    </footer>
  );
}
