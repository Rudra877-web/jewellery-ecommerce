'use client';

import React, { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  ArrowRight,
  ShoppingBag,
  CheckCircle2,
  Lock,
  Sparkles,
  User as UserIcon,
  LogIn,
  AlertTriangle,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useCartStore } from '@/lib/cart-store';
import { useCustomerStore } from '@/lib/customer-store';
import { handleImageError, FALLBACK_JEWELLERY_IMAGE } from '@/lib/image-fallback';
import PaymentGatewayModal from '@/components/checkout/PaymentGatewayModal';
import { useReducedMotion } from '@/lib/motion/useReducedMotion';

const emptySubscribe = () => () => {};

// Smooth exponential deceleration curve (expo.out / power3.out feel, never bouncy)
const LUXURY_EASE = [0.16, 1, 0.3, 1] as const;

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay?: any;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = useReducedMotion();

  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const getSubtotal = useCartStore((s) => s.getSubtotal);
  const getSavings = useCartStore((s) => s.getSavings);

  const { user, fetchUser } = useCustomerStore();

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    shippingAddress: '',
    pincode: '',
    city: '',
    state: '',
    paymentMethod: 'COD' as 'COD' | 'RAZORPAY',
    saveAddressToProfile: true,
  });

  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeBlocked, setPincodeBlocked] = useState(false);
  const [pincodeBlockReason, setPincodeBlockReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Promo Coupon State
  const [couponInput, setCouponInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountPercent: number;
    title: string;
  } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState('');
  const lastAutoFillPinRef = useRef<string>('');

  // Online Payment Gateway Modal state
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentSessionData, setPaymentSessionData] = useState<{
    orderNumber: string;
    razorpayOrderId: string;
    amount: number;
  } | null>(null);

  useEffect(() => {
    fetchUser().then((currentUser) => {
      if (currentUser) {
        setForm((prev) => ({
          ...prev,
          customerName: currentUser.name || prev.customerName,
          customerPhone: currentUser.phone || prev.customerPhone,
          customerEmail: currentUser.email || prev.customerEmail,
          shippingAddress: currentUser.address || prev.shippingAddress,
          pincode: currentUser.pincode || prev.pincode,
          city: currentUser.city || prev.city,
          state: currentUser.state || prev.state,
        }));
      }
    });
  }, [fetchUser]);

  // Auto-fill City & State from 6-digit Indian PIN code & verify blacklist / state exclusion
  useEffect(() => {
    const cleanPin = form.pincode.trim().replace(/\D/g, '');
    if (cleanPin.length !== 6) return;

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setPincodeLoading(true);
    });

    fetch('/api/pincode/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pincode: cleanPin, state: form.state }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.success) {
          if (data.blacklisted || data.serviceable === false) {
            setPincodeBlocked(true);
            const reason = data.reason || data.error || 'Restricted delivery zone';
            setPincodeBlockReason(reason);
            setErrorMessage(
              data.stateExcluded
                ? `Delivery is currently excluded for ${data.excludedState || data.state}. ${reason}`
                : `Delivery is unserviceable to PIN code ${cleanPin}. ${reason}`
            );
          } else {
            setPincodeBlocked(false);
            setPincodeBlockReason('');
            setErrorMessage('');
            if (lastAutoFillPinRef.current !== cleanPin) {
              lastAutoFillPinRef.current = cleanPin;
              setForm((prev) => ({
                ...prev,
                city: data.city || prev.city,
                state: data.state || prev.state,
              }));
            }
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setPincodeLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [form.pincode, form.state]);

  if (!isMounted) {
    return (
      <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 w-full space-y-6">
          <div className="h-10 w-64 rounded-lg luxury-skeleton" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 h-96 rounded-2xl luxury-skeleton" />
            <div className="lg:col-span-5 h-80 rounded-2xl luxury-skeleton" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const subtotal = getSubtotal();
  const savings = getSavings();
  const promoDiscount = appliedPromo
    ? Math.round((subtotal * appliedPromo.discountPercent) / 100)
    : 0;
  const total = Math.max(0, subtotal - promoDiscount);

  const contactDone = Boolean(form.customerName.trim() && form.customerPhone.trim().length >= 10);
  const addressDone = Boolean(
    form.shippingAddress.trim() &&
      form.pincode.trim().length === 6 &&
      form.city.trim() &&
      form.state.trim() &&
      !pincodeBlocked
  );

  const handleApplyCoupon = async () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) return;
    setPromoLoading(true);
    setPromoError('');
    try {
      const res = await fetch('/api/promotions/active', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAppliedPromo({
          code: data.code,
          discountPercent: data.discountPercent,
          title: data.title,
        });
      } else {
        setPromoError(data.error || 'Invalid or expired coupon code.');
      }
    } catch {
      setPromoError('Could not validate coupon code.');
    } finally {
      setPromoLoading(false);
    }
  };

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (items.length === 0) {
      setErrorMessage('Your bag is empty.');
      return;
    }

    if (
      !form.customerName ||
      !form.customerPhone ||
      !form.shippingAddress ||
      !form.pincode ||
      !form.city ||
      !form.state
    ) {
      setErrorMessage('Please complete all required shipping details.');
      return;
    }

    if (pincodeBlocked) {
      setErrorMessage(
        `Cannot place order: PIN code ${form.pincode} is not serviceable for shipping (${pincodeBlockReason}). Please provide an alternative delivery address.`
      );
      return;
    }

    setSubmitting(true);

    // 1. CASH ON DELIVERY (COD)
    if (form.paymentMethod === 'COD') {
      try {
        const res = await fetch('/api/orders/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...form,
            promoCode: appliedPromo?.code || null,
            userId: user?.id || null,
            items: items.map((i) => ({
              sku: i.sku,
              quantity: i.quantity,
              size: i.size || null,
              color: i.color || null,
            })),
          }),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          clearCart();
          window.location.href = data.redirectUrl;
        } else {
          setErrorMessage(data.error || 'Failed to place order. Please try again.');
          setSubmitting(false);
        }
      } catch {
        setErrorMessage('Network error while placing order. Please try again.');
        setSubmitting(false);
      }
      return;
    }

    // 2. ONLINE PAYMENT VIA RAZORPAY (CARDS, UPI, NETBANKING)
    try {
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promoCode: appliedPromo?.code || null,
          items: items.map((i) => ({
            sku: i.sku,
            quantity: i.quantity,
            size: i.size || null,
            color: i.color || null,
          })),
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success) {
        setErrorMessage(orderData.error || 'Failed to initialize online payment gateway.');
        setSubmitting(false);
        return;
      }

      const { razorpayOrderId, amount, currency, keyId, isMock, orderNumber } = orderData;

      // Check if real Razorpay SDK can open
      if (!isMock && typeof window !== 'undefined' && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: keyId,
          amount: amount,
          currency: currency || 'INR',
          name: 'Shree Fashion Jewellery',
          description: `Order #${orderNumber}`,
          order_id: razorpayOrderId,
          prefill: {
            name: form.customerName,
            email: form.customerEmail,
            contact: form.customerPhone,
          },
          theme: {
            color: '#c9a45c',
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          handler: async function (response: any) {
            try {
              const verifyRes = await fetch('/api/razorpay/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpayOrderId: response.razorpay_order_id || razorpayOrderId,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                  orderNumber,
                  promoCode: appliedPromo?.code || null,
                  userId: user?.id || null,
                  ...form,
                  items: items.map((i) => ({
                    sku: i.sku,
                    quantity: i.quantity,
                    size: i.size || null,
                    color: i.color || null,
                  })),
                }),
              });

              const verifyData = await verifyRes.json();
              if (verifyRes.ok && verifyData.success) {
                clearCart();
                window.location.href = verifyData.redirectUrl;
              } else {
                setErrorMessage(verifyData.error || 'Payment verification failed.');
                setSubmitting(false);
              }
            } catch {
              setErrorMessage('Error verifying payment.');
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: function () {
              setSubmitting(false);
            },
          },
        });

        rzp.open();
        return;
      }

      // If in sandbox / mock mode OR Razorpay script not loaded, open our interactive gateway modal
      setPaymentSessionData({
        orderNumber,
        razorpayOrderId,
        amount,
      });
      setPaymentModalOpen(true);
      setSubmitting(false);
    } catch {
      setErrorMessage('Failed to connect to payment gateway. Please try again.');
      setSubmitting(false);
    }
  };

  // Callback when user completes payment in the modal
  const handleModalPaymentSuccess = async (paymentId: string, signature?: string) => {
    if (!paymentSessionData) return;

    const verifyRes = await fetch('/api/razorpay/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpayOrderId: paymentSessionData.razorpayOrderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: signature || 'simulated_signature_valid',
        orderNumber: paymentSessionData.orderNumber,
        promoCode: appliedPromo?.code || null,
        userId: user?.id || null,
        ...form,
        items: items.map((i) => ({
          sku: i.sku,
          quantity: i.quantity,
          size: i.size || null,
          color: i.color || null,
        })),
      }),
    });

    const verifyData = await verifyRes.json();
    if (verifyRes.ok && verifyData.success) {
      clearCart();
      setTimeout(() => {
        router.push(verifyData.redirectUrl);
      }, 500);
    } else {
      throw new Error(verifyData.error || 'Payment verification failed');
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-[#f1dcd0]">
        <Header />
        <main className="flex-1 max-w-2xl mx-auto px-4 pt-32 pb-20 text-center space-y-5 w-full">
          <div className="w-16 h-16 rounded-full bg-[#151310] border border-[#c9a45c]/30 flex items-center justify-center text-[#c9a45c] mx-auto">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-light text-[#f1dcd0]">
            Your bag is empty
          </h1>
          <p className="text-xs sm:text-sm text-[#a8998c] max-w-sm mx-auto leading-relaxed">
            Explore our handcrafted collections of Anti-Tarnish &amp; Waterproof 18K Gold Plated fashion jewellery and sparkling solitaires.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] text-xs font-semibold uppercase tracking-[0.2em] rounded-full transition-colors"
            >
              <span>Start Shopping</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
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
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-24 sm:pb-14 w-full">
        {/* Checkout Header + Smooth Progress Step Indicator */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#c9a45c]/18"
        >
          <div>
            <span className="text-[11px] font-medium tracking-[0.28em] uppercase text-[#c9a45c] block mb-1.5">
              Secure Checkout
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-light text-[#f1dcd0]">
              Shipping &amp; Payment
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            {[
              { label: '01 Contact', active: true, done: contactDone },
              { label: '02 Delivery', active: contactDone, done: addressDone },
              { label: '03 Payment', active: addressDone, done: false },
            ].map((step) => (
              <span
                key={step.label}
                className={`px-3 py-1 rounded-full border transition-colors ${
                  step.done
                    ? 'bg-emerald-950/50 border-emerald-500/35 text-emerald-300'
                    : step.active
                    ? 'bg-[#c9a45c]/15 border-[#c9a45c]/45 text-[#e7cfa0]'
                    : 'bg-[#141210] border-[#f1dcd0]/10 text-[#a8998c]'
                }`}
              >
                {step.done ? '✓ ' : ''}
                {step.label}
              </span>
            ))}
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[#a8998c] pl-2 border-l border-[#c9a45c]/20">
              <Lock className="w-3.5 h-3.5 text-[#c9a45c]" />
              256-Bit Encrypted
            </span>
          </div>
        </motion.div>

        {/* Customer Login Notice / Status Banner */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: LUXURY_EASE }}
          className="mb-7"
        >
          {user ? (
            <div className="p-4 rounded-2xl bg-emerald-950/35 border border-emerald-500/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-900/50 border border-emerald-500/35 flex items-center justify-center text-emerald-300">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#f1dcd0] block">
                    Signed in as {user.name} (+91 {user.phone})
                  </span>
                  <span className="text-[11px] text-[#a8998c]">
                    Your saved delivery address has been automatically applied below.
                  </span>
                </div>
              </div>
              <Link
                href="/account"
                className="text-xs font-semibold text-[#c9a45c] underline hover:text-[#e7cfa0] whitespace-nowrap"
              >
                View Account
              </Link>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#12110f] border border-[#c9a45c]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#c9a45c]/15 border border-[#c9a45c]/30 flex items-center justify-center text-[#c9a45c] flex-shrink-0">
                  <UserIcon className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#f1dcd0] block">
                    Already have an account with us?
                  </span>
                  <span className="text-[11px] text-[#a8998c]">
                    Sign in for instant 1-click address autofill and order history tracking.
                  </span>
                </div>
              </div>
              <Link
                href="/login?redirect=/checkout"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] text-xs font-semibold uppercase tracking-[0.16em] rounded-full transition-colors self-start sm:self-auto"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Customer Sign In</span>
              </Link>
            </div>
          )}
        </motion.div>

        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              className="mb-6 p-4 rounded-2xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs font-medium"
            >
              {errorMessage}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Form Fields (7 cols) */}
          <div className="lg:col-span-7 space-y-7">
            {/* 1. Customer Contact */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: LUXURY_EASE }}
              className="bg-[#12110f] p-6 sm:p-7 rounded-2xl border border-[#c9a45c]/18 space-y-4"
            >
              <h2 className="font-serif text-2xl font-normal text-[#f1dcd0] border-b border-[#c9a45c]/15 pb-3 flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#c9a45c] text-[#0a0a0a] text-xs flex items-center justify-center font-sans font-bold">
                  1
                </span>
                Contact Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Priya Sharma"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                    Mobile Number (10 digits) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={form.customerPhone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        customerPhone: e.target.value.replace(/\D/g, '').slice(0, 10),
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                    Email Address (for order &amp; invoice dispatch)
                  </label>
                  <input
                    type="email"
                    placeholder="priya.sharma@example.com"
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
            </motion.div>

            {/* 2. Delivery Address with Pincode auto-fill */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: LUXURY_EASE }}
              className="bg-[#12110f] p-6 sm:p-7 rounded-2xl border border-[#c9a45c]/18 space-y-4"
            >
              <h2 className="font-serif text-2xl font-normal text-[#f1dcd0] border-b border-[#c9a45c]/15 pb-3 flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#c9a45c] text-[#0a0a0a] text-xs flex items-center justify-center font-sans font-bold">
                  2
                </span>
                Shipping Address
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                    Flat / House No. &amp; Building Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Flat 402, Golden Heights"
                    value={form.shippingAddress}
                    onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-medium text-[#e7cfa0]/90 mb-1.5 flex items-center justify-between">
                      <span>PIN Code *</span>
                      {pincodeLoading && (
                        <span className="text-[10px] text-[#c9a45c]">Resolving...</span>
                      )}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="110001"
                      value={form.pincode}
                      onChange={(e) => {
                        const nextPin = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setForm({ ...form, pincode: nextPin });
                        if (nextPin.length < 6) {
                          setPincodeBlocked(false);
                          setPincodeBlockReason('');
                        }
                      }}
                      className={`${inputClass} font-mono font-semibold`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#e7cfa0]/90 mb-1.5">
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="State"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Save address checkbox for logged in user */}
                {user && (
                  <label className="flex items-center gap-2.5 pt-2 cursor-pointer text-xs text-[#a8998c]">
                    <input
                      type="checkbox"
                      checked={form.saveAddressToProfile}
                      onChange={(e) =>
                        setForm({ ...form, saveAddressToProfile: e.target.checked })
                      }
                      className="rounded accent-[#c9a45c]"
                    />
                    <span>Save / Update this as my default shipping address</span>
                  </label>
                )}

                {/* Blacklisted Pincode Warning Banner */}
                <AnimatePresence>
                  {pincodeBlocked && (
                    <motion.div
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      className="p-3.5 bg-rose-950/50 border border-rose-500/40 rounded-xl text-xs flex items-start gap-3 text-rose-200"
                    >
                      <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold block text-rose-100">
                          Shipping Unserviceable to this PIN Code
                        </span>
                        <p className="mt-0.5 text-rose-200/90">
                          PIN code <strong>{form.pincode}</strong> is currently not serviceable (
                          {pincodeBlockReason}). Cash on Delivery and Prepaid shipping are blocked for this pincode. Please provide an alternative delivery address.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center gap-2.5 p-3 bg-[#171512] rounded-xl text-[11px] text-[#a8998c] border border-[#c9a45c]/15">
                  <Truck className="w-4 h-4 text-[#c9a45c] flex-shrink-0" />
                  <span>
                    Blue Dart Express Insured Delivery: Estimated 2-4 business days upon dispatch.
                  </span>
                </div>
              </div>
            </motion.div>

            {/* 3. Payment Method: COD vs Razorpay */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.22, ease: LUXURY_EASE }}
              className="bg-[#12110f] p-6 sm:p-7 rounded-2xl border border-[#c9a45c]/18 space-y-4"
            >
              <h2 className="font-serif text-2xl font-normal text-[#f1dcd0] border-b border-[#c9a45c]/15 pb-3 flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#c9a45c] text-[#0a0a0a] text-xs flex items-center justify-center font-sans font-bold">
                  3
                </span>
                Payment Options
              </h2>

              <div className="space-y-3">
                {/* Online Payment via Razorpay */}
                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                    form.paymentMethod === 'RAZORPAY'
                      ? 'border-[#c9a45c] bg-[#c9a45c]/10 shadow-[0_0_25px_-10px_rgba(201,164,92,0.45)]'
                      : 'border-[#f1dcd0]/12 bg-[#171512] hover:border-[#c9a45c]/35'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="RAZORPAY"
                    checked={form.paymentMethod === 'RAZORPAY'}
                    onChange={() => setForm({ ...form, paymentMethod: 'RAZORPAY' })}
                    className="mt-1 accent-[#c9a45c]"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#f1dcd0] flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#c9a45c]" />
                        Online Payment (Razorpay Cards, UPI, NetBanking)
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300 bg-emerald-950/60 border border-emerald-500/35 px-2.5 py-0.5 rounded-full">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-[#a8998c] mt-1">
                      Pay securely via Credit/Debit Cards (Visa, Mastercard, RuPay), UPI (Google Pay, PhonePe, Paytm), and Net Banking.
                    </p>
                  </div>
                </label>

                {/* Cash On Delivery */}
                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                    form.paymentMethod === 'COD'
                      ? 'border-[#c9a45c] bg-[#c9a45c]/10 shadow-[0_0_25px_-10px_rgba(201,164,92,0.45)]'
                      : 'border-[#f1dcd0]/12 bg-[#171512] hover:border-[#c9a45c]/35'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={form.paymentMethod === 'COD'}
                    onChange={() => setForm({ ...form, paymentMethod: 'COD' })}
                    className="mt-1 accent-[#c9a45c]"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#f1dcd0] flex items-center gap-2">
                        <Banknote className="w-4 h-4 text-[#c9a45c]" />
                        Cash on Delivery (COD)
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#e7cfa0] bg-[#1e1b16] border border-[#c9a45c]/30 px-2.5 py-0.5 rounded-full">
                        Zero Advance Needed
                      </span>
                    </div>
                    <p className="text-xs text-[#a8998c] mt-1">
                      Pay securely with cash or UPI QR code at your doorstep upon receiving your sealed jewellery parcel.
                    </p>
                  </div>
                </label>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Order Summary (5 cols) */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.18, ease: LUXURY_EASE }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="bg-[#12110f] p-6 sm:p-7 rounded-2xl border border-[#c9a45c]/22 space-y-5 sticky top-28 shadow-[0_24px_60px_-25px_rgba(0,0,0,0.85)]">
              <h2 className="font-serif text-2xl font-normal text-[#f1dcd0] border-b border-[#c9a45c]/15 pb-3 flex items-center justify-between">
                <span>Order Summary</span>
                <span className="text-xs text-[#a8998c] font-sans font-normal">
                  {items.length} {items.length === 1 ? 'item' : 'items'}
                </span>
              </h2>

              {/* Items List */}
              <div className="divide-y divide-[#c9a45c]/12 max-h-72 overflow-y-auto pr-1">
                {items.map((item, idx) => (
                  <div
                    key={`${item.sku}-${item.size || ''}-${item.color || ''}-${idx}`}
                    className="py-3 flex gap-3.5"
                  >
                    <img
                      src={item.image || FALLBACK_JEWELLERY_IMAGE}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover bg-[#181613] border border-[#c9a45c]/20 flex-shrink-0"
                      onError={handleImageError}
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-medium text-[#f1dcd0] truncate">{item.name}</h4>
                      <p className="text-[10px] text-[#a8998c]">
                        SKU: {item.sku} • {item.purity} {item.metal}
                      </p>
                      {(item.size || item.color) && (
                        <div className="flex flex-wrap items-center gap-1 mt-1">
                          {item.size && (
                            <span className="text-[9.5px] bg-[#1a1813] border border-[#c9a45c]/25 text-[#e7cfa0] px-1.5 py-0.5 rounded font-medium">
                              Size: {item.size}
                            </span>
                          )}
                          {item.color && (
                            <span className="text-[9.5px] bg-[#1f1b13] border border-[#c9a45c]/35 text-[#f1dcd0] px-1.5 py-0.5 rounded font-medium">
                              Finish: {item.color}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="flex justify-between items-center mt-1.5 text-xs">
                        <span className="text-[#a8998c]">Qty: {item.quantity}</span>
                        <span className="font-semibold text-[#f1dcd0] tabular-nums">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Coupon Box */}
              <div className="border-t border-[#c9a45c]/15 pt-4 space-y-2.5">
                <label className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c9a45c]">
                  Festive / Promo Coupon Code
                </label>
                {appliedPromo ? (
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-950/45 border border-emerald-500/35 text-xs text-emerald-200">
                    <div>
                      <span className="font-mono font-bold text-emerald-300">
                        {appliedPromo.code}
                      </span>
                      <span className="ml-1.5 text-[11px]">
                        ({appliedPromo.discountPercent}% OFF applied)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setCouponInput('');
                      }}
                      className="text-rose-300 hover:text-rose-200 underline font-semibold text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. CLEARANCE50 or DIWALI30"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 text-xs py-2 px-3 rounded-xl bg-[#181613] border border-[#c9a45c]/22 text-[#f1dcd0] placeholder:text-[#a8998c]/50 focus:outline-none focus:border-[#c9a45c] font-mono uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={promoLoading || !couponInput.trim()}
                      className="px-4 py-2 bg-[#1c1914] hover:bg-[#c9a45c] hover:text-[#0a0a0a] border border-[#c9a45c]/35 text-[#e7cfa0] text-xs font-semibold rounded-xl transition-colors disabled:opacity-40"
                    >
                      {promoLoading ? '...' : 'Apply'}
                    </button>
                  </div>
                )}
                {promoError && <p className="text-[11px] text-rose-300">{promoError}</p>}
              </div>

              {/* Price Breakdown */}
              <div className="border-t border-[#c9a45c]/15 pt-4 space-y-2.5 text-xs">
                <div className="flex justify-between text-[#a8998c]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#f1dcd0] tabular-nums">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between text-[#a8998c]">
                  <span>Shiprocket Insured Transit</span>
                  <span className="text-emerald-300 font-semibold">Complimentary (₹0)</span>
                </div>

                {savings > 0 && (
                  <div className="flex justify-between text-emerald-300 font-medium">
                    <span>MRP Savings</span>
                    <span className="tabular-nums">-₹{savings.toLocaleString('en-IN')}</span>
                  </div>
                )}

                {promoDiscount > 0 && appliedPromo && (
                  <div className="flex justify-between text-emerald-300 font-semibold">
                    <span>
                      Promo ({appliedPromo.code} - {appliedPromo.discountPercent}%)
                    </span>
                    <span className="tabular-nums">
                      -₹{promoDiscount.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}

                <div className="border-t border-[#c9a45c]/20 pt-3.5 flex justify-between items-baseline">
                  <span className="text-[11px] font-semibold text-[#c9a45c] uppercase tracking-[0.2em]">
                    Total Payable
                  </span>
                  <span className="font-serif text-3xl font-medium text-[#f1dcd0] tabular-nums">
                    ₹{total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || pincodeBlocked}
                className="w-full py-4 bg-[#c9a45c] hover:bg-[#e7cfa0] text-[#0a0a0a] font-semibold text-xs uppercase tracking-[0.2em] rounded-full transition-colors shadow-[0_14px_34px_-10px_rgba(201,164,92,0.5)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <span>Securing Order &amp; Payment...</span>
                ) : pincodeBlocked ? (
                  <span className="text-rose-950">Shipping Blocked for PIN {form.pincode}</span>
                ) : (
                  <>
                    <span>
                      {form.paymentMethod === 'RAZORPAY' ? 'Pay Online' : 'Place Order'} (₹
                      {total.toLocaleString('en-IN')})
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Trust assurances */}
              <div className="space-y-2.5 pt-3 border-t border-[#c9a45c]/15 text-[11px] text-[#a8998c]">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#c9a45c] flex-shrink-0" />
                  <span>100% Anti-Tarnish &amp; Waterproof Certified Jewellery</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#c9a45c] flex-shrink-0" />
                  <span>
                    Order confirmation &amp; live tracking saved in your account (WhatsApp alerts when enabled)
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </form>
      </main>

      {/* Online Card / UPI Gateway Modal */}
      {paymentSessionData && (
        <PaymentGatewayModal
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          orderNumber={paymentSessionData.orderNumber}
          razorpayOrderId={paymentSessionData.razorpayOrderId}
          amount={paymentSessionData.amount}
          customerName={form.customerName}
          customerPhone={form.customerPhone}
          customerEmail={form.customerEmail}
          onSuccess={handleModalPaymentSuccess}
        />
      )}

      <Footer />
    </div>
  );
}
