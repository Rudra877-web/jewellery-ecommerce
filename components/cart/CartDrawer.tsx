'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { X, Trash2, Plus, Minus, ArrowRight, ShieldCheck, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCartStore } from '@/lib/cart-store';
import { handleImageError, FALLBACK_JEWELLERY_IMAGE } from '@/lib/image-fallback';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';

function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

const LUXURY_CUBIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function CartDrawer() {
  const isMounted = useHydrated();
  const reducedMotion = useReducedMotion();
  const { stop, start } = useSmoothScroll();

  const items = useCartStore((s) => s.items);
  const isDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const getSubtotal = useCartStore((s) => s.getSubtotal);
  const getSavings = useCartStore((s) => s.getSavings);

  // Lock background scroll & Lenis smoothly while drawer is open
  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      stop();
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      start();
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      start();
    };
  }, [isDrawerOpen, stop, start]);

  if (!isMounted) return null;

  const subtotal = getSubtotal();
  const savings = getSavings();

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-[80] overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart"
        >
          {/* Dimmed Obsidian Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.35, ease: LUXURY_CUBIC }}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={closeDrawer}
          />

          {/* Slide-out Luxury Obsidian Cart Drawer */}
          <div className="fixed inset-y-0 right-0 max-w-full w-full sm:w-[430px] flex pointer-events-none">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: reducedMotion ? 0.01 : 0.48, ease: LUXURY_CUBIC }}
              className="pointer-events-auto w-full h-full bg-[#0d0c0a] text-[#f1dcd0] border-l border-[#c9a45c]/25 shadow-[-20px_0_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="p-5 border-b border-[#c9a45c]/20 flex items-center justify-between bg-[#12110e] flex-shrink-0">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-5 h-5 text-[#c9a45c]" />
                  <h2 className="font-serif text-xl font-semibold text-[#f1dcd0] tracking-wide">
                    Your Jewellery Bag ({items.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="p-1.5 text-[#f1dcd0]/55 hover:text-[#c9a45c] hover:bg-[#c9a45c]/10 rounded-full transition-colors"
                  aria-label="Close cart drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body: Staggered Item List */}
              <div className="flex-1 overflow-y-auto p-5 divide-y divide-[#c9a45c]/12 overscroll-contain">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-[#171512] border border-[#c9a45c]/25 flex items-center justify-center text-[#c9a45c]">
                      <ShoppingBag className="w-7 h-7" />
                    </div>
                    <h3 className="font-serif text-2xl font-normal text-[#f1dcd0]">
                      Your bag is empty
                    </h3>
                    <p className="text-xs text-[#f1dcd0]/60 max-w-xs leading-relaxed">
                      Discover exquisite anti-tarnish, waterproof and 18K micro-gold PVD fashion jewellery.
                    </p>
                    <button
                      type="button"
                      onClick={closeDrawer}
                      className="mt-2 px-7 py-3 bg-[#c9a45c] hover:bg-[#d8b673] text-[#0a0a0a] text-[11px] uppercase tracking-[0.22em] font-semibold rounded-full transition-colors"
                    >
                      Explore Catalog
                    </button>
                  </div>
                ) : (
                  items.map((item, itemIdx) => (
                    <motion.div
                      key={`${item.sku}-${item.size || ''}-${item.color || ''}-${itemIdx}`}
                      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0.01 : 0.45,
                        delay: reducedMotion ? 0 : Math.min(itemIdx * 0.055, 0.35),
                        ease: LUXURY_CUBIC,
                      }}
                      className="py-4 flex gap-3.5 sm:gap-4"
                    >
                      {/* Thumbnail */}
                      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#171512] rounded-xl overflow-hidden flex-shrink-0 border border-[#c9a45c]/25">
                        <img
                          src={item.image || FALLBACK_JEWELLERY_IMAGE}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={handleImageError}
                        />
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-1">
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={closeDrawer}
                            className="text-xs sm:text-sm font-medium text-[#f1dcd0] hover:text-[#c9a45c] line-clamp-1 transition-colors"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.sku, item.size, item.color)}
                            className="text-[#f1dcd0]/40 hover:text-rose-400 p-1 transition-colors ml-1 flex-shrink-0"
                            title="Remove item"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Variant Badges */}
                        <div className="text-[10px] sm:text-[11px] text-[#f1dcd0]/65 mt-1.5 flex flex-wrap items-center gap-1.5">
                          {item.size && (
                            <span className="bg-[#171512] border border-[#c9a45c]/30 text-[#c9a45c] px-2 py-0.5 rounded font-medium">
                              Size: {item.size}
                            </span>
                          )}
                          {item.color && (
                            <span className="bg-[#171512] border border-[#f1dcd0]/15 text-[#f1dcd0]/80 px-2 py-0.5 rounded font-medium">
                              {item.color}
                            </span>
                          )}
                          <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded text-[9.5px] font-medium">
                            Anti-Tarnish
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          {/* Quantity Controls */}
                          <div className="flex items-center border border-[#c9a45c]/25 rounded-lg bg-[#141210]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.sku, item.quantity - 1, item.size, item.color)}
                              className="px-2 py-1 text-[#f1dcd0]/70 hover:text-[#c9a45c] transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 py-0.5 text-xs font-semibold text-[#f1dcd0]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.sku, item.quantity + 1, item.size, item.color)}
                              disabled={item.quantity >= item.stock}
                              className="px-2 py-1 text-[#f1dcd0]/70 hover:text-[#c9a45c] disabled:opacity-30 transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Item Price */}
                          <div className="text-right">
                            <span className="text-xs sm:text-sm font-semibold text-[#f1dcd0]">
                              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                            </span>
                            {item.mrp > item.price && (
                              <div className="text-[10px] text-[#f1dcd0]/40 line-through">
                                ₹{(item.mrp * item.quantity).toLocaleString('en-IN')}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Drawer Footer (Summary & Checkout CTA) */}
              {items.length > 0 && (
                <div className="p-5 border-t border-[#c9a45c]/20 bg-[#12110e] space-y-3 flex-shrink-0 pb-[max(env(safe-area-inset-bottom),1.25rem)]">
                  {savings > 0 && (
                    <div className="bg-emerald-500/10 text-emerald-300 text-xs px-3 py-1.5 rounded-lg flex items-center justify-between border border-emerald-500/25">
                      <span>Your Total Savings</span>
                      <span className="font-semibold">₹{savings.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  <div className="space-y-1.5 text-xs text-[#f1dcd0]/70">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="text-sm font-semibold text-[#f1dcd0]">
                        ₹{subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Insured Express Shipping</span>
                      <span className="text-[#c9a45c] font-medium">Complimentary</span>
                    </div>
                  </div>

                  <div className="pt-1">
                    <Link
                      href="/checkout"
                      onClick={closeDrawer}
                      data-magnetic
                      className="w-full py-3.5 bg-[#c9a45c] hover:bg-[#d8b673] text-[#0a0a0a] rounded-full flex items-center justify-center gap-2 font-semibold text-xs uppercase tracking-[0.2em] transition-colors shadow-[0_10px_30px_rgba(201,164,92,0.25)] group"
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#f1dcd0]/55 pt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#c9a45c]" />
                    <span>100% Insured Delivery via Blue Dart Express</span>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
