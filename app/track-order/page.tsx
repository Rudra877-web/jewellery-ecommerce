'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck,
  Search,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { handleImageError, FALLBACK_JEWELLERY_IMAGE } from '@/lib/image-fallback';
import {
  getCustomerStepIndex,
  getCustomerStatusMeta,
  StatusHistoryEntry,
} from '@/lib/order-status';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  city: string;
  state: string;
  pincode: string;
  totalAmount: number;
  orderStatus: string;
  customerNote?: string;
  courierName?: string;
  awbCode?: string;
  shiprocketOrderId?: string;
  trackingUrl?: string;
  customerHistory?: StatusHistoryEntry[];
  createdAt: string;
  items: Array<{
    name: string;
    sku: string;
    quantity: number;
    price: number;
    image?: string;
    dispatchCity?: string;
    trackingNumber?: string;
    courierName?: string;
    trackingUrl?: string;
  }>;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('orderNumber') || searchParams.get('awb') || '';
  const reducedMotion = useReducedMotion();

  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const performLookup = async (lookupTerm: string) => {
    if (!lookupTerm.trim()) return;
    setLoading(true);
    setError('');
    setOrder(null);

    try {
      const res = await fetch(`/api/orders/track?q=${encodeURIComponent(lookupTerm.trim())}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setOrder(data.order);
      } else {
        setError(data.error || 'No shipment found for this order reference or AWB.');
      }
    } catch {
      setError('Unable to fetch tracking data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialQuery) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        performLookup(initialQuery);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [initialQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(query);
  };

  // Steps calculation mapped cleanly to customer order status
  const hasAnyTracking = Boolean(
    order?.awbCode || order?.items?.some((it) => Boolean(it.trackingNumber))
  );
  const currentStepIdx = getCustomerStepIndex(order?.orderStatus, hasAnyTracking);
  const steps = [
    { label: 'Order Placed', done: currentStepIdx >= 1 },
    { label: 'Confirmed', done: currentStepIdx >= 2 },
    { label: 'Crafting / QC', done: currentStepIdx >= 3 },
    { label: 'Packed', done: currentStepIdx >= 4 },
    { label: 'Shipped', done: currentStepIdx >= 5 },
    { label: 'Out for Delivery', done: currentStepIdx >= 6 },
    { label: 'Delivered', done: currentStepIdx >= 7 },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-24 sm:pb-16 w-full">
        {/* Title */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="text-center space-y-3 mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#c9a45c]/12 border border-[#c9a45c]/30 text-[#e7cfa0] text-[11px] uppercase tracking-[0.22em] font-medium">
            <Truck className="w-3.5 h-3.5 text-[#c9a45c]" />
            <span>Shiprocket Real-Time Logistics</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-light text-[#f1dcd0]">
            Track Your Jewellery Transit
          </h1>
          <p className="text-xs sm:text-sm text-[#a8998c] max-w-md mx-auto leading-relaxed">
            Enter your Shree Fashion Jewellery Order ID (e.g. JM-2026-XXXX) or Blue Dart AWB number below.
          </p>
        </motion.div>

        {/* Lookup Box */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: LUXURY_EASE }}
          className="bg-[#12110f] p-5 sm:p-6 rounded-2xl border border-[#c9a45c]/22 mb-8 shadow-[0_24px_60px_-25px_rgba(0,0,0,0.85)]"
        >
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Enter Order ID (e.g. JM-2026-10492) or AWB code"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full text-xs sm:text-sm py-3.5 pl-11 pr-4 rounded-xl bg-[#181613] border border-[#c9a45c]/25 text-[#f1dcd0] placeholder:text-[#a8998c]/55 focus:outline-none focus:border-[#c9a45c] focus:ring-1 focus:ring-[#c9a45c]/40 font-medium"
              />
              <Search className="w-4 h-4 text-[#c9a45c] absolute left-4 top-4" />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-8 py-3.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] text-xs uppercase tracking-[0.2em] font-semibold rounded-xl transition-colors disabled:opacity-40"
            >
              {loading ? 'Locating...' : 'Track Transit'}
            </button>
          </form>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                className="mt-4 p-3.5 bg-rose-950/50 border border-rose-500/40 rounded-xl text-rose-200 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Order Result Card */}
        <AnimatePresence mode="wait">
          {order && (
            <motion.div
              key={order.orderNumber}
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.65, ease: LUXURY_EASE }}
              className="bg-[#12110f] rounded-2xl border border-[#c9a45c]/22 overflow-hidden space-y-6 p-6 sm:p-7 shadow-[0_24px_60px_-25px_rgba(0,0,0,0.85)]"
            >
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#c9a45c]/15">
                <div>
                  <span className="text-[10px] text-[#a8998c] uppercase tracking-[0.2em]">
                    Tracking Order
                  </span>
                  <div className="font-mono text-lg font-semibold text-[#e7cfa0]">
                    {order.orderNumber}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#a8998c] uppercase tracking-[0.2em]">
                    Courier Partner
                  </span>
                  <div className="text-xs font-semibold text-[#f1dcd0]">
                    {order.courierName || 'Blue Dart Express Secured'}
                  </div>
                </div>
              </div>

              {/* Visual Tracking Stepper */}
              <div className="py-4 space-y-4">
                {currentStepIdx === -1 ? (
                  <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    <span>
                      This order has been cancelled{order.customerNote ? `: ${order.customerNote}` : '.'}
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-7 gap-3">
                    {steps.map((st, i) => (
                      <div key={i} className="flex flex-col items-center text-center space-y-2">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                            st.done
                              ? 'bg-[#c9a45c] text-[#0a0a0a] shadow-[0_0_20px_-4px_rgba(201,164,92,0.7)] ring-4 ring-[#c9a45c]/15'
                              : 'bg-[#181613] text-[#a8998c]/60 border border-[#f1dcd0]/12'
                          }`}
                        >
                          {st.done ? <CheckCircle className="w-5 h-5" /> : i + 1}
                        </div>
                        <span
                          className={`text-[11px] font-medium ${
                            st.done ? 'text-[#f1dcd0]' : 'text-[#a8998c]/60'
                          }`}
                        >
                          {st.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {order.customerNote && currentStepIdx !== -1 && (
                  <div className="p-3.5 rounded-xl bg-[#181613] border border-[#c9a45c]/25 text-xs text-[#f1dcd0]/90">
                    <strong className="text-[#e7cfa0]">Order Progress Note:</strong>{' '}
                    {order.customerNote}
                  </div>
                )}
              </div>

              {/* Shipment Attributes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-[#171512] rounded-xl text-xs text-[#a8998c] border border-[#c9a45c]/15">
                <div>
                  <span className="text-[#a8998c] block text-[10px] uppercase tracking-[0.16em] mb-0.5">
                    Tracking / AWB
                  </span>
                  <span className="font-mono font-semibold text-[#f1dcd0]">
                    {order.awbCode || 'Pending Assignment'}
                  </span>
                </div>
                <div>
                  <span className="text-[#a8998c] block text-[10px] uppercase tracking-[0.16em] mb-0.5">
                    Destination City
                  </span>
                  <span className="font-semibold text-[#f1dcd0]">
                    {order.city}, {order.state} - {order.pincode}
                  </span>
                </div>
                <div>
                  <span className="text-[#a8998c] block text-[10px] uppercase tracking-[0.16em] mb-0.5">
                    Status
                  </span>
                  <span className="text-emerald-300 font-semibold uppercase tracking-wider">
                    {getCustomerStatusMeta(order.orderStatus).label}
                  </span>
                </div>
              </div>

              {/* Product-City Shipment Tracking Breakdown */}
              {order.items.some((it) => it.dispatchCity || it.trackingNumber) && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-[#c9a45c] uppercase tracking-[0.18em]">
                    Shipment Tracking by Dispatch City
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {order.items
                      .filter((it) => it.dispatchCity || it.trackingNumber)
                      .map((it, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-500/30 text-xs flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-medium text-[#f1dcd0]">{it.name}</div>
                            <div className="text-[11px] text-[#a8998c] mt-0.5">
                              {it.dispatchCity ? `Dispatched from ${it.dispatchCity}` : 'Dispatch Hub'}{' '}
                              • {it.courierName || 'Courier'}
                            </div>
                            {it.trackingNumber && (
                              <div className="text-[11px] font-mono font-semibold text-emerald-300 mt-0.5">
                                Tracking: {it.trackingNumber}
                              </div>
                            )}
                          </div>
                          {it.trackingUrl && (
                            <a
                              href={it.trackingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-[#181613] border border-emerald-500/35 text-emerald-300 font-semibold text-[11px] hover:bg-emerald-900/40 shrink-0 transition-colors"
                            >
                              Track
                            </a>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Progress History */}
              {order.customerHistory && order.customerHistory.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-[#c9a45c]/15">
                  <h4 className="text-xs font-semibold text-[#c9a45c] uppercase tracking-[0.18em]">
                    Recent Progress Updates
                  </h4>
                  <div className="space-y-1.5">
                    {order.customerHistory.slice(0, 6).map((entry, idx) => (
                      <div key={idx} className="text-[11px] text-[#a8998c] flex items-start gap-2.5">
                        <span className="font-mono text-[#c9a45c]/80 shrink-0">
                          {new Date(entry.timestamp).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                        <span>
                          <strong className="text-[#f1dcd0]">{entry.status}</strong>
                          {entry.note ? ` — ${entry.note}` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Item List */}
              <div className="pt-2">
                <h4 className="text-xs font-semibold text-[#c9a45c] uppercase tracking-[0.18em] mb-3">
                  Items in This Shipment ({order.items.length})
                </h4>
                <div className="divide-y divide-[#c9a45c]/12">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="py-3 flex items-center justify-between text-xs gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={it.image || FALLBACK_JEWELLERY_IMAGE}
                          alt={it.name}
                          className="w-11 h-11 rounded-xl object-cover border border-[#c9a45c]/20 bg-[#181613] flex-shrink-0"
                          onError={handleImageError}
                        />
                        <div className="min-w-0">
                          <span className="font-medium text-[#f1dcd0] block truncate">
                            {it.name}
                          </span>
                          <span className="text-[11px] text-[#a8998c] font-mono">SKU: {it.sku}</span>
                        </div>
                      </div>
                      <span className="font-semibold text-[#e7cfa0] shrink-0">
                        Qty: {it.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-16">
          <div className="w-full max-w-2xl h-64 rounded-2xl luxury-skeleton" />
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
