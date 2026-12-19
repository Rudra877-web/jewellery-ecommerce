'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Truck } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useCartStore } from '@/lib/cart-store';
import { handleImageError, FALLBACK_JEWELLERY_IMAGE } from '@/lib/image-fallback';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const emptySubscribe = () => () => {};

// Power3.out / Expo.out luxury deceleration curve — never bouncy
const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

export default function CartPage() {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = useReducedMotion();

  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const getSubtotal = useCartStore((s) => s.getSubtotal);
  const getSavings = useCartStore((s) => s.getSavings);

  if (!isMounted) {
    return (
      <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 w-full space-y-6">
          <div className="h-10 w-64 rounded-lg luxury-skeleton" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 h-72 rounded-2xl luxury-skeleton" />
            <div className="lg:col-span-4 h-72 rounded-2xl luxury-skeleton" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const subtotal = getSubtotal();
  const savings = getSavings();

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-24 sm:pb-16 w-full">
        {/* Page Header — Staggered masked reveal */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="mb-10 pb-6 border-b border-[#c9a45c]/18 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <span className="text-[11px] font-medium tracking-[0.28em] uppercase text-[#c9a45c] block mb-2">
              Curated Selection
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-light text-[#f1dcd0] tracking-tight">
              Your Jewellery Bag{' '}
              <span className="text-[#c9a45c]/80 text-2xl sm:text-3xl font-normal">
                ({items.length} {items.length === 1 ? 'piece' : 'pieces'})
              </span>
            </h1>
          </div>
          {items.length > 0 && (
            <Link
              href="/category/all"
              className="text-xs uppercase tracking-[0.2em] text-[#a8998c] hover:text-[#c9a45c] transition-colors inline-flex items-center gap-1.5"
            >
              <span>Continue Exploring</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </motion.div>

        {items.length === 0 ? (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: LUXURY_EASE }}
            className="bg-[#12110f] rounded-2xl border border-[#c9a45c]/20 p-12 sm:p-16 text-center space-y-5 max-w-xl mx-auto shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
          >
            <div className="w-16 h-16 rounded-full bg-[#1a1712] border border-[#c9a45c]/30 flex items-center justify-center text-[#c9a45c] mx-auto">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-3xl font-light text-[#f1dcd0]">Your bag is empty</h2>
            <p className="text-xs sm:text-sm text-[#a8998c] leading-relaxed max-w-sm mx-auto">
              Discover Anti-Tarnish, Waterproof 18K Gold Plated &amp; AAA+ Zirconia fashion jewellery crafted to endure.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] text-xs font-semibold uppercase tracking-[0.2em] rounded-full transition-colors shadow-[0_12px_30px_-8px_rgba(201,164,92,0.45)]"
              >
                <span>Browse Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Cart Items List (8 cols) */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.08, ease: LUXURY_EASE }}
              className="lg:col-span-8 bg-[#12110f] rounded-2xl border border-[#c9a45c]/18 p-5 sm:p-7 divide-y divide-[#c9a45c]/12 shadow-[0_24px_60px_-25px_rgba(0,0,0,0.8)]"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {items.map((item) => {
                  const itemKey = `${item.sku}-${item.size || ''}-${item.color || ''}`;
                  return (
                    <motion.div
                      key={itemKey}
                      layout={!reducedMotion}
                      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, x: -16 }}
                      transition={{ duration: 0.45, ease: LUXURY_EASE }}
                      className="py-5 flex flex-col sm:flex-row gap-5 first:pt-0 last:pb-0"
                    >
                      <Link
                        href={`/product/${item.slug}`}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-[#1a1815] border border-[#c9a45c]/20 flex-shrink-0 group"
                      >
                        <img
                          src={item.image || FALLBACK_JEWELLERY_IMAGE}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={handleImageError}
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-3">
                            <Link
                              href={`/product/${item.slug}`}
                              className="font-serif text-xl sm:text-2xl font-normal text-[#f1dcd0] hover:text-[#c9a45c] transition-colors leading-snug"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item.sku, item.size, item.color)}
                              className="text-[#a8998c] hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-950/30 transition-colors"
                              aria-label={`Remove ${item.name} from bag`}
                              title="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="text-[11px] text-[#a8998c] mt-2 flex flex-wrap items-center gap-2">
                            {item.size && (
                              <span className="bg-[#1b1812] border border-[#c9a45c]/35 px-2.5 py-0.5 rounded-md text-[#e7cfa0] font-medium">
                                Size: {item.size}
                              </span>
                            )}
                            {item.color && (
                              <span className="bg-[#181613] border border-[#f1dcd0]/15 px-2.5 py-0.5 rounded-md text-[#f1dcd0]/85">
                                {item.color}
                              </span>
                            )}
                            <span className="bg-emerald-950/45 text-emerald-300 border border-emerald-500/25 px-2.5 py-0.5 rounded-md font-medium">
                              Anti-Tarnish
                            </span>
                            <span className="font-mono text-[#a8998c]/80">SKU: {item.sku}</span>
                          </div>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-4">
                          {/* Quantity Controls */}
                          <div className="flex items-center border border-[#c9a45c]/25 rounded-full bg-[#171512]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.sku, item.quantity - 1, item.size, item.color)
                              }
                              aria-label="Decrease quantity"
                              className="px-3.5 py-1.5 text-[#a8998c] hover:text-[#c9a45c] transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-3 py-1 text-xs font-semibold text-[#f1dcd0] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.sku, item.quantity + 1, item.size, item.color)
                              }
                              disabled={item.quantity >= item.stock}
                              aria-label="Increase quantity"
                              className="px-3.5 py-1.5 text-[#a8998c] hover:text-[#c9a45c] disabled:opacity-30 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Price */}
                          <div className="text-right">
                            <div className="font-serif text-xl sm:text-2xl font-medium text-[#f1dcd0] tabular-nums">
                              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                            </div>
                            {item.mrp > item.price && (
                              <div className="text-xs text-[#a8998c]/70 line-through tabular-nums">
                                ₹{(item.mrp * item.quantity).toLocaleString('en-IN')}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            {/* Price Summary (4 cols) */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: LUXURY_EASE }}
              className="lg:col-span-4 bg-[#12110f] rounded-2xl border border-[#c9a45c]/22 p-6 space-y-5 sticky top-28 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]"
            >
              <h2 className="font-serif text-2xl font-normal text-[#f1dcd0] border-b border-[#c9a45c]/15 pb-3">
                Order Summary
              </h2>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-[#a8998c]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#f1dcd0] tabular-nums">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-[#a8998c]">
                  <span>Insured Express Shipping</span>
                  <span className="text-emerald-300 font-semibold">Complimentary (₹0)</span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-emerald-300 font-medium">
                    <span>Privilege Savings</span>
                    <span className="tabular-nums">-₹{savings.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="border-t border-[#c9a45c]/18 pt-4 flex justify-between items-baseline">
                  <span className="text-[11px] font-semibold tracking-[0.2em] text-[#c9a45c] uppercase">
                    Total Payable
                  </span>
                  <span className="font-serif text-3xl font-medium text-[#f1dcd0] tabular-nums">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="w-full py-4 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] font-semibold text-xs uppercase tracking-[0.2em] rounded-full transition-colors shadow-[0_14px_34px_-10px_rgba(201,164,92,0.5)] flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="space-y-2.5 pt-3 border-t border-[#c9a45c]/15 text-[11px] text-[#a8998c]">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#c9a45c] flex-shrink-0" />
                  <span>100% Anti-Tarnish &amp; Waterproof Certified</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-[#c9a45c] flex-shrink-0" />
                  <span>Insured express delivery in tamper-proof vault seals</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
