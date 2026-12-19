'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package,
  MapPin,
  LogOut,
  Truck,
  ExternalLink,
  CheckCircle2,
  ShoppingBag,
  Phone,
  Mail,
  ChevronRight,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useCustomerStore } from '@/lib/customer-store';
import { FALLBACK_JEWELLERY_IMAGE, handleImageError } from '@/lib/image-fallback';
import { getCustomerStatusMeta, getCustomerStepIndex } from '@/lib/order-status';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

const DARK_STATUS_BADGE: Record<string, string> = {
  PLACED: 'bg-[#1f1c17] text-[#f1dcd0] border-[#c9a45c]/25',
  CONFIRMED: 'bg-amber-950/60 text-[#e7cfa0] border-[#c9a45c]/40',
  PROCESSING: 'bg-sky-950/60 text-sky-300 border-sky-500/35',
  PACKED: 'bg-indigo-950/60 text-indigo-300 border-indigo-500/35',
  SHIPPED: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/35',
  OUT_FOR_DELIVERY: 'bg-teal-950/60 text-teal-300 border-teal-500/35',
  DELIVERED: 'bg-emerald-950/75 text-emerald-200 border-emerald-400/45',
  CANCELLED: 'bg-rose-950/60 text-rose-300 border-rose-500/40',
};

interface OrderItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  quantity: number;
  image?: string | null;
  metal?: string | null;
  purity?: string | null;
  dispatchCity?: string | null;
  trackingNumber?: string | null;
  courierName?: string | null;
  trackingUrl?: string | null;
}

interface OrderRecord {
  id: string;
  orderNumber: string;
  totalAmount: number;
  orderStatus: string;
  customerNote?: string | null;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  awbCode?: string | null;
  courierName?: string | null;
  trackingUrl?: string | null;
  items: OrderItem[];
}

export default function AccountPage() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { user, isLoading, fetchUser, logout, setUser } = useCustomerStore();

  const [activeTab, setActiveTab] = useState<'ORDERS' | 'ADDRESS'>('ORDERS');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Address form
  const [addressForm, setAddressForm] = useState({
    name: '',
    email: '',
    address: '',
    pincode: '',
    city: '',
    state: '',
  });
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressMsg, setAddressMsg] = useState('');
  const [addressError, setAddressError] = useState('');

  useEffect(() => {
    fetchUser().then((currentUser) => {
      if (!currentUser) {
        router.push('/login?redirect=/account');
      } else {
        setAddressForm({
          name: currentUser.name || '',
          email: currentUser.email || '',
          address: currentUser.address || '',
          pincode: currentUser.pincode || '',
          city: currentUser.city || '',
          state: currentUser.state || '',
        });

        // Fetch orders
        fetch('/api/customer/orders')
          .then((res) => res.json())
          .then((data) => {
            if (data.success && data.orders) {
              setOrders(data.orders);
            }
          })
          .catch((err) => console.error(err))
          .finally(() => setOrdersLoading(false));
      }
    });
  }, [fetchUser, router]);

  // Handle Address Save
  const handleAddressSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddressSaving(true);
    setAddressMsg('');
    setAddressError('');

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addressForm),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        setAddressMsg('Delivery address updated successfully!');
      } else {
        setAddressError(data.error || 'Failed to update address.');
      }
    } catch {
      setAddressError('Network error while saving address.');
    } finally {
      setAddressSaving(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 w-full space-y-6">
          <div className="h-32 rounded-3xl luxury-skeleton" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-3 h-36 rounded-2xl luxury-skeleton" />
            <div className="lg:col-span-9 h-72 rounded-2xl luxury-skeleton" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const inputClass =
    'w-full text-xs py-2.5 px-3.5 rounded-xl bg-[#181613] border border-[#c9a45c]/22 text-[#f1dcd0] placeholder:text-[#a8998c]/55 focus:outline-none focus:border-[#c9a45c] focus:ring-1 focus:ring-[#c9a45c]/40 transition-colors';

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-24 sm:pb-16 w-full">
        {/* Profile Welcome Header */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="bg-[#12110f] rounded-3xl border border-[#c9a45c]/22 p-6 sm:p-8 mb-8 shadow-[0_24px_60px_-25px_rgba(0,0,0,0.85)] flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#c9a45c]/15 border border-[#c9a45c]/35 flex items-center justify-center text-[#e7cfa0] font-serif text-3xl font-normal">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-serif text-3xl sm:text-4xl font-light text-[#f1dcd0]">
                  {user.name}
                </h1>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] bg-[#1a1712] text-[#e7cfa0] border border-[#c9a45c]/35 px-3 py-0.5 rounded-full">
                  Privileged Member
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#a8998c] mt-1.5">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#c9a45c]" />
                  +91 {user.phone}
                </span>
                {user.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#c9a45c]" />
                    {user.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => logout()}
              className="px-4 py-2.5 text-xs font-medium text-[#a8998c] hover:text-rose-300 bg-[#181613] hover:bg-rose-950/40 border border-[#f1dcd0]/12 hover:border-rose-500/35 rounded-full transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
            <Link
              href="/"
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] rounded-full transition-colors flex items-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Shop Catalogue</span>
            </Link>
          </div>
        </motion.div>

        {/* Account Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Navigation (3 cols) */}
          <div className="lg:col-span-3 bg-[#12110f] p-3 rounded-2xl border border-[#c9a45c]/18 space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('ORDERS')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
                activeTab === 'ORDERS'
                  ? 'bg-[#c9a45c] text-[#0a0a0a]'
                  : 'text-[#a8998c] hover:text-[#f1dcd0] hover:bg-[#181613]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                My Orders ({orders.length})
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('ADDRESS')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
                activeTab === 'ADDRESS'
                  ? 'bg-[#c9a45c] text-[#0a0a0a]'
                  : 'text-[#a8998c] hover:text-[#f1dcd0] hover:bg-[#181613]'
              }`}
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Saved Address
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Right Content Area (9 cols) */}
          <div className="lg:col-span-9 space-y-6">
            <AnimatePresence mode="wait">
              {/* TAB: MY ORDERS */}
              {activeTab === 'ORDERS' && (
                <motion.div
                  key="tab-orders"
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: LUXURY_EASE }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-[#c9a45c]/18">
                    <h2 className="font-serif text-2xl font-light text-[#f1dcd0] flex items-center gap-2.5">
                      <Package className="w-5 h-5 text-[#c9a45c]" />
                      Order History &amp; Shipments
                    </h2>
                    <span className="text-xs text-[#a8998c]">
                      {orders.length} {orders.length === 1 ? 'Order' : 'Orders'} Placed
                    </span>
                  </div>

                  {ordersLoading ? (
                    <div className="h-44 rounded-2xl luxury-skeleton" />
                  ) : orders.length === 0 ? (
                    <div className="bg-[#12110f] rounded-2xl border border-[#c9a45c]/18 p-12 text-center space-y-4">
                      <div className="w-14 h-14 rounded-full bg-[#1a1712] border border-[#c9a45c]/30 flex items-center justify-center text-[#c9a45c] mx-auto">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                      <h3 className="font-serif text-2xl font-light text-[#f1dcd0]">No orders yet</h3>
                      <p className="text-xs text-[#a8998c] max-w-sm mx-auto leading-relaxed">
                        You haven&apos;t placed any jewellery orders yet. Discover our latest arrivals in Anti-Tarnish &amp; Waterproof 18K PVD Fashion Jewellery.
                      </p>
                      <Link
                        href="/"
                        className="inline-flex px-6 py-2.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] text-xs font-semibold uppercase tracking-[0.18em] rounded-full transition-colors"
                      >
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    orders.map((ord) => {
                      const statusMeta = getCustomerStatusMeta(ord.orderStatus);
                      const statusClasses =
                        DARK_STATUS_BADGE[statusMeta.value] ||
                        'bg-[#1f1c17] text-[#f1dcd0] border-[#c9a45c]/25';

                      return (
                        <div
                          key={ord.id}
                          className="bg-[#12110f] rounded-2xl border border-[#c9a45c]/18 hover:border-[#c9a45c]/35 p-6 space-y-4 transition-colors shadow-[0_20px_50px_-25px_rgba(0,0,0,0.85)]"
                        >
                          {/* Order top bar */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#c9a45c]/15">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-sm font-semibold text-[#e7cfa0]">
                                  #{ord.orderNumber}
                                </span>
                                <span
                                  className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${statusClasses}`}
                                >
                                  {statusMeta.label}
                                </span>
                                <span
                                  className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                                    ord.paymentStatus === 'PAID'
                                      ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/35'
                                      : 'bg-amber-950/60 text-[#e7cfa0] border-[#c9a45c]/35'
                                  }`}
                                >
                                  {ord.paymentMethod} • {ord.paymentStatus}
                                </span>
                              </div>
                              <span className="text-[11px] text-[#a8998c] block mt-1">
                                Placed on{' '}
                                {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </span>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="font-serif text-xl font-medium text-[#f1dcd0] tabular-nums">
                                ₹{ord.totalAmount.toLocaleString('en-IN')}
                              </span>
                              <Link
                                href={`/track-order?orderNumber=${ord.orderNumber}`}
                                className="px-3.5 py-1.5 text-xs font-medium text-[#f1dcd0] hover:text-[#0a0a0a] bg-[#181613] hover:bg-[#c9a45c] border border-[#c9a45c]/30 rounded-full flex items-center gap-1.5 transition-colors"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                <span>Track</span>
                              </Link>
                            </div>
                          </div>

                          {/* Customer Order Progress Stepper */}
                          {(() => {
                            const hasTracking = Boolean(
                              ord.awbCode || ord.items.some((i) => Boolean(i.trackingNumber))
                            );
                            const stepIdx = getCustomerStepIndex(ord.orderStatus, hasTracking);
                            const progressLabels = [
                              'Placed',
                              'Confirmed',
                              'Crafting',
                              'Packed',
                              'Shipped',
                              'Out',
                              'Delivered',
                            ];
                            if (stepIdx === -1) {
                              return (
                                <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 font-medium">
                                  Order Cancelled{ord.customerNote ? `: ${ord.customerNote}` : '.'}
                                </div>
                              );
                            }
                            return (
                              <div className="space-y-2 bg-[#171512] border border-[#c9a45c]/15 rounded-xl p-3.5">
                                <div className="grid grid-cols-7 gap-1.5">
                                  {progressLabels.map((lbl, idx) => {
                                    const done = idx + 1 <= stepIdx;
                                    return (
                                      <div key={lbl} className="text-center">
                                        <div
                                          className={`h-1.5 rounded-full mb-1.5 ${
                                            done ? 'bg-[#c9a45c]' : 'bg-[#2a251d]'
                                          }`}
                                        />
                                        <span
                                          className={`text-[9.5px] font-medium block truncate ${
                                            done ? 'text-[#f1dcd0]' : 'text-[#a8998c]/55'
                                          }`}
                                        >
                                          {lbl}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                                {ord.customerNote && (
                                  <p className="text-[11px] text-[#a8998c] pt-1.5 border-t border-[#c9a45c]/12">
                                    <strong className="text-[#e7cfa0]">Update:</strong>{' '}
                                    {ord.customerNote}
                                  </p>
                                )}
                              </div>
                            );
                          })()}

                          {/* Items */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {ord.items.map((it) => (
                              <div
                                key={it.id}
                                className="flex items-center gap-3 p-2.5 rounded-xl bg-[#171512] border border-[#c9a45c]/15"
                              >
                                <img
                                  src={it.image || FALLBACK_JEWELLERY_IMAGE}
                                  alt={it.name}
                                  className="w-12 h-12 rounded-lg object-cover bg-[#12110f] border border-[#c9a45c]/20 flex-shrink-0"
                                  onError={handleImageError}
                                />
                                <div className="min-w-0 flex-1">
                                  <h4 className="text-xs font-medium text-[#f1dcd0] truncate">
                                    {it.name}
                                  </h4>
                                  <p className="text-[10px] text-[#a8998c]">
                                    Qty: {it.quantity} • ₹{it.price.toLocaleString('en-IN')}
                                  </p>
                                  {(it.dispatchCity || it.trackingNumber) && (
                                    <p className="text-[10px] text-emerald-300 font-medium mt-0.5 truncate">
                                      {it.dispatchCity ? `From ${it.dispatchCity}` : 'Shipment'}
                                      {it.trackingNumber ? ` • Track: ${it.trackingNumber}` : ''}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Logistics Tracking Info (Main + Product-City Shipments) */}
                          {(ord.awbCode || ord.items.some((i) => i.trackingNumber)) && (
                            <div className="space-y-2">
                              {ord.awbCode && (
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs p-3 rounded-xl bg-[#181613] border border-[#c9a45c]/25 text-[#f1dcd0]">
                                  <span className="flex items-center gap-2">
                                    <Truck className="w-4 h-4 text-[#c9a45c]" />
                                    <span>
                                      Courier: <strong>{ord.courierName || 'Blue Dart Express'}</strong> | AWB:{' '}
                                      <code className="font-mono text-[#e7cfa0]">{ord.awbCode}</code>
                                    </span>
                                  </span>
                                  {ord.trackingUrl && (
                                    <a
                                      href={ord.trackingUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-[#c9a45c] font-semibold flex items-center gap-1 hover:underline"
                                    >
                                      Live Tracking <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                              )}

                              {ord.items
                                .filter((i) => i.trackingNumber && i.trackingNumber !== ord.awbCode)
                                .map((i) => (
                                  <div
                                    key={`${i.id}-track`}
                                    className="flex flex-wrap items-center justify-between gap-2 text-[11px] p-2.5 rounded-xl bg-emerald-950/35 border border-emerald-500/30 text-emerald-200"
                                  >
                                    <span className="flex items-center gap-2">
                                      <Truck className="w-3.5 h-3.5 text-emerald-400" />
                                      <span>
                                        {i.dispatchCity ? <strong>From {i.dispatchCity}</strong> : 'Hub Dispatch'} ({i.courierName || 'Courier'}) • Tracking:{' '}
                                        <code className="font-mono font-bold text-emerald-300">{i.trackingNumber}</code>
                                      </span>
                                    </span>
                                    {i.trackingUrl && (
                                      <a
                                        href={i.trackingUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-emerald-300 font-semibold flex items-center gap-1 hover:underline"
                                      >
                                        Track Package <ExternalLink className="w-3 h-3" />
                                      </a>
                                    )}
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </motion.div>
              )}

              {/* TAB: SAVED ADDRESS */}
              {activeTab === 'ADDRESS' && (
                <motion.div
                  key="tab-address"
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: LUXURY_EASE }}
                  className="bg-[#12110f] rounded-2xl border border-[#c9a45c]/20 p-6 sm:p-8 space-y-6 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.85)]"
                >
                  <div>
                    <h2 className="font-serif text-2xl font-light text-[#f1dcd0] flex items-center gap-2.5">
                      <MapPin className="w-5 h-5 text-[#c9a45c]" />
                      Default Delivery Address
                    </h2>
                    <p className="text-xs text-[#a8998c] mt-1">
                      This address will be automatically populated whenever you proceed to checkout.
                    </p>
                  </div>

                  {addressMsg && (
                    <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/35 text-emerald-200 text-xs font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span>{addressMsg}</span>
                    </div>
                  )}

                  {addressError && (
                    <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/35 text-rose-200 text-xs font-medium">
                      {addressError}
                    </div>
                  )}

                  <form onSubmit={handleAddressSave} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={addressForm.name}
                          onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={addressForm.email}
                          onChange={(e) => setAddressForm({ ...addressForm, email: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                        Street Address &amp; Flat / House No.
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 402, Golden Heritage Residency"
                        value={addressForm.address}
                        onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                          PIN Code
                        </label>
                        <input
                          type="text"
                          placeholder="110001"
                          value={addressForm.pincode}
                          onChange={(e) =>
                            setAddressForm({
                              ...addressForm,
                              pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                          City
                        </label>
                        <input
                          type="text"
                          value={addressForm.city}
                          onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                          State
                        </label>
                        <input
                          type="text"
                          value={addressForm.state}
                          onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={addressSaving}
                      className="px-7 py-3 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] font-semibold text-xs uppercase tracking-[0.18em] rounded-full transition-colors disabled:opacity-50"
                    >
                      {addressSaving ? 'Saving Changes...' : 'Save Default Address'}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
