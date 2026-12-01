
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, Trash2, Plus, Minus, ArrowRight, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { handleImageError, FALLBACK_JEWELLERY_IMAGE } from '@/lib/image-fallback';

export default function CartDrawer() {
  const [isMounted, setIsMounted] = useState(false);
  const items = useCartStore((s) => s.items);
  const isDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const getSubtotal = useCartStore((s) => s.getSubtotal);
  const getSavings = useCartStore((s) => s.getSavings);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Lock background body scroll when drawer is open
  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [isDrawerOpen]);

  if (!isMounted || !isDrawerOpen) return null;

  const subtotal = getSubtotal();
  const savings = getSavings();

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-stone-950/70 backdrop-blur-sm transition-opacity duration-300"
        onClick={closeDrawer}
      />

      {/* Slide-out Cart Drawer */}
      <div className="fixed inset-y-0 right-0 max-w-full w-full sm:w-[420px] flex pointer-events-auto">
        <div className="w-full h-full bg-white shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
          {/* Drawer Header */}
          <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50 flex-shrink-0">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#9A7B1C]" />
              <h2 className="font-serif text-lg sm:text-xl font-semibold text-stone-900 tracking-wide">
                Your Jewellery Bag ({items.length})
              </h2>
            </div>
            <button
              onClick={closeDrawer}
              className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 rounded-full transition-colors active:scale-90"
              aria-label="Close cart drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body: Item List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 divide-y divide-stone-100 overscroll-contain">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-stone-400">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-xl font-medium text-stone-800">Your bag is empty</h3>
                <p className="text-xs text-stone-500 max-w-xs">
                  Discover exquisite anti-tarnish, waterproof and 18K gold-plated fashion jewellery.
                </p>
                <button
                  onClick={closeDrawer}
                  className="mt-2 px-6 py-2.5 bg-stone-900 hover:bg-[#9A7B1C] text-white text-xs uppercase tracking-widest font-medium rounded-full transition-colors shadow-sm"
                >
                  Explore Catalog
                </button>
              </div>
            ) : (
              items.map((item, itemIdx) => (
                <div key={`${item.sku}-${item.size || ''}-${item.color || ''}-${itemIdx}`} className="py-4 flex gap-3 sm:gap-4">
                  {/* Thumbnail */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-stone-100 rounded-xl overflow-hidden flex-shrink-0 border border-stone-200">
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
                        className="text-xs sm:text-sm font-medium text-stone-900 hover:text-[#9A7B1C] line-clamp-1 transition-colors"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeItem(item.sku, item.size, item.color)}
                        className="text-stone-400 hover:text-rose-600 p-1 transition-colors ml-1 flex-shrink-0 active:scale-90"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Variant Badges (Size / Color) */}
                    <div className="text-[10px] sm:text-[11px] text-stone-500 mt-1 flex flex-wrap items-center gap-1.5">
                      {item.size && (
                        <span className="bg-[#FAF8F5] border border-[#D4AF37]/30 text-[#9A7B1C] px-2 py-0.5 rounded font-semibold">
                          Size: {item.size}
                        </span>
                      )}
                      {item.color && (
                        <span className="bg-stone-100 border border-stone-200 text-stone-700 px-2 py-0.5 rounded font-medium">
                          {item.color}
                        </span>
                      )}
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded text-[9.5px] font-semibold">
                        Anti-Tarnish
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      {/* Quantity Controls */}
                      <div className="flex items-center border border-stone-200 rounded-lg bg-stone-50">
                        <button
                          onClick={() => updateQuantity(item.sku, item.quantity - 1, item.size, item.color)}
                          className="px-2 py-1 text-stone-600 hover:text-stone-900 hover:bg-stone-200 transition-colors active:scale-90"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 py-0.5 text-xs font-semibold text-stone-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.sku, item.quantity + 1, item.size, item.color)}
                          disabled={item.quantity >= item.stock}
                          className="px-2 py-1 text-stone-600 hover:text-stone-900 hover:bg-stone-200 disabled:opacity-30 transition-colors active:scale-90"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Item Price */}
                      <div className="text-right">
                        <span className="text-xs sm:text-sm font-bold text-stone-900">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                        {item.mrp > item.price && (
                          <div className="text-[10px] text-stone-400 line-through">
                            ₹{(item.mrp * item.quantity).toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer (Summary & Checkout CTA) */}
          {items.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-stone-200 bg-stone-50/90 space-y-3 flex-shrink-0 pb-[max(env(safe-area-inset-bottom),1rem)]">
              {savings > 0 && (
                <div className="bg-emerald-50 text-emerald-800 text-xs px-3 py-1.5 rounded-md flex items-center justify-between border border-emerald-200">
                  <span>Your Total Savings:</span>
                  <span className="font-semibold">₹{savings.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="space-y-1.5 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-sm font-semibold text-stone-900">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Insured Express Shipping</span>
                  <span className="text-emerald-700 font-medium">Free</span>
                </div>
              </div>

              <div className="pt-1">
                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="w-full py-3.5 bg-stone-900 hover:bg-[#9A7B1C] text-white rounded-xl flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-widest transition-all shadow-md active:scale-95 group"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-stone-500 pt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>100% Insured Delivery via Blue Dart Express</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
