'use client';

import React, { useEffect } from 'react';
import {
  X,
  MessageSquare,
  Truck,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  BookOpen,
  Info,
  Zap,
} from 'lucide-react';

export type GuideType = 'whatsapp' | 'shiprocket' | 'razorpay';

interface IntegrationGuideModalProps {
  activeGuide: GuideType | null;
  onSelectGuide: (guide: GuideType) => void;
  onClose: () => void;
}

export default function IntegrationGuideModal({
  activeGuide,
  onSelectGuide,
  onClose,
}: IntegrationGuideModalProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (activeGuide) {
      window.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [activeGuide, onClose]);

  if (!activeGuide) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 backdrop-blur-sm p-3 sm:p-6 animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Integration Setup & System Usage Guide"
    >
      <div
        className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl border border-stone-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-stone-950 to-stone-900 text-white px-5 py-4 flex items-center justify-between border-b border-[#D4AF37]/30 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 flex items-center justify-center text-[#E6CA65]">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold tracking-wide text-white leading-tight">
                Integration Setup & System Usage Guide
              </h3>
              <p className="text-[11px] text-stone-300">
                How to generate credentials, optional fallback behavior & where each integration is used
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
            aria-label="Close guide popup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3-Option Tabs Bar */}
        <div className="bg-stone-50 border-b border-stone-200 px-5 py-2.5 flex flex-wrap gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => onSelectGuide('whatsapp')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeGuide === 'whatsapp'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>1. WhatsApp (All 3 Options)</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectGuide('shiprocket')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeGuide === 'shiprocket'
                ? 'bg-[#D4AF37] text-stone-950 shadow-sm'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>2. Shiprocket Logistics</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectGuide('razorpay')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeGuide === 'razorpay'
                ? 'bg-stone-900 text-[#E6CA65] shadow-sm'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>3. Razorpay Payments</span>
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs text-stone-700 leading-relaxed">
          {/* ================= GUIDE 1: WHATSAPP ================= */}
          {activeGuide === 'whatsapp' && (
            <>
              {/* Optional Safe-Skip Guarantee */}
              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-sky-900">
                    Optional Integration (Not Required) — Safe Skip Supported
                  </span>
                  <p className="text-[11.5px] text-sky-800 mt-0.5">
                    WhatsApp credentials and phone number are <strong>not mandatory</strong>. If valid credentials are available, automated WhatsApp alerts and concierge messaging run live. If left blank or unconfigured, WhatsApp dispatch is <strong>cleanly skipped</strong> and orders/checkout still complete 100% normally without errors.
                  </p>
                </div>
              </div>

              {/* Which Functionality Needs This */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Which Functionalities in Our System Use WhatsApp?
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] text-stone-700">
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span><b>Checkout Order Alerts:</b> Sends order summary to Store Owner & Customer after COD/Razorpay confirmation.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span><b>Order Success Page:</b> Shows instant 1-Click &ldquo;Open in WhatsApp&rdquo; concierge receipt button.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span><b>Storefront Floating Chat:</b> Bottom-right WhatsApp Concierge button (auto-hides if owner number is blank).</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span><b>Admin Orders &amp; Promotions:</b> 1-Click customer shipping updates in Orders &amp; festive campaign broadcasts.</span>
                  </li>
                </ul>
              </div>

              {/* All 3 WhatsApp Options Breakdown */}
              <div className="space-y-3">
                <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                  All 3 Delivery Provider Options — How to Generate &amp; How Each Works:
                </h4>

                {/* Option A: Meta Cloud API */}
                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-950 text-xs">
                      Option 1: Meta WhatsApp Business Cloud API (Official Graph API)
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                      Automated Server Dispatch
                    </span>
                  </div>
                  <p className="text-[11.5px] text-stone-700">
                    <b>How it works in our system:</b> Sends automated background WhatsApp messages via <code className="bg-white px-1 rounded border">graph.facebook.com</code> whenever a customer confirms an order (<code className="bg-white px-1 rounded border">lib/whatsapp/meta-provider.ts</code>). If Token or Phone ID is missing, it skips gracefully without blocking orders.
                  </p>
                  <div className="bg-white p-3 rounded-lg border border-emerald-100 space-y-1.5">
                    <span className="font-semibold text-emerald-900 block">How to Generate Credentials:</span>
                    <ol className="list-decimal ml-4 space-y-1 text-[11px] text-stone-700">
                      <li>
                        Open{' '}
                        <a
                          href="https://developers.facebook.com"
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-700 underline font-semibold inline-flex items-center gap-0.5"
                        >
                          Meta for Developers <ExternalLink className="w-3 h-3" />
                        </a>{' '}
                        ➔ Click <b>My Apps ➔ Create App ➔ Business</b> ➔ Add the <b>WhatsApp</b> product.
                      </li>
                      <li>
                        Go to <b>WhatsApp ➔ API Setup</b> to copy your <b>Phone Number ID</b>.
                      </li>
                      <li>
                        For a permanent token, open <b>Meta Business Settings ➔ Users ➔ System Users</b> ➔ Create an Admin System User ➔ Assign your App ➔ <b>Generate Token</b> with <code className="bg-stone-100 px-1 rounded">whatsapp_business_messaging</code> and <code className="bg-stone-100 px-1 rounded">whatsapp_business_management</code>.
                      </li>
                      <li>
                        In <b>WhatsApp Manager ➔ Message Templates</b>, create and approve template <code className="bg-stone-100 px-1 rounded">order_confirmation</code> (Utility, English US) with 4 body variables: Customer Name, Order #, Amount, Items.
                      </li>
                      <li>
                        Paste Token &amp; Phone Number ID in Settings (or leave blank to auto-skip).
                      </li>
                    </ol>
                  </div>
                </div>

                {/* Option B: Direct 1-Click wa.me Link */}
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-950 text-xs">
                      Option 2: Direct 1-Click WhatsApp Link (Instant wa.me)
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                      Zero API Keys Needed
                    </span>
                  </div>
                  <p className="text-[11.5px] text-stone-700">
                    <b>How to configure:</b> No developer account or API token required! Just enter your <b>Owner WhatsApp Mobile Number</b> (with country code, e.g. <code className="bg-white px-1 rounded border">+916352273970</code>) — or leave blank to skip.
                  </p>
                  <p className="text-[11.5px] text-stone-700">
                    <b>How it works in our system:</b> Skips background Meta API calls and instead generates 1-click pre-filled <code className="bg-white px-1 rounded border">https://wa.me/...</code> buttons on the <b>Order Success Page</b>, <b>Admin Orders</b>, <b>Promotions Calendar</b>, and <b>Floating Concierge Widget</b>.
                  </p>
                </div>

                {/* Option C: Sandbox / Simulator */}
                <div className="p-4 rounded-xl border border-stone-200 bg-stone-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-900 text-xs">
                      Option 3: Sandbox / Simulator (Internal Log)
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-200 text-stone-800 font-bold">
                      Risk-Free Testing Mode
                    </span>
                  </div>
                  <p className="text-[11.5px] text-stone-700">
                    <b>How to configure:</b> Ready out of the box — zero credentials needed.
                  </p>
                  <p className="text-[11.5px] text-stone-700">
                    <b>How it works in our system:</b> Prints formatted WhatsApp order alerts to server logs (<code className="bg-white px-1 rounded border">MockWhatsAppProvider</code>) and returns simulated <code className="bg-white px-1 rounded border">wamid.mock...</code> receipts without sending real WhatsApp messages or using Meta quota.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* ================= GUIDE 2: SHIPROCKET ================= */}
          {activeGuide === 'shiprocket' && (
            <>
              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-sky-900">
                    Optional Integration (Not Required) — Safe Skip &amp; Sandbox Fallback
                  </span>
                  <p className="text-[11.5px] text-sky-800 mt-0.5">
                    Shiprocket credentials are <strong>not required</strong> to run your store. If blank or Sandbox Mode is checked, our system automatically skips live Shiprocket API dispatch and generates local tracking &amp; pincode serviceability so checkout never fails.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Which Functionalities Need Shiprocket?
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] text-stone-700">
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span><b>Pincode Serviceability Checker:</b> Estimates transit days &amp; COD eligibility on Product Pages &amp; Checkout (after checking your local Pincode Blacklist).</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span><b>Automatic Shipment Booking:</b> Pushes confirmed orders to Shiprocket to create <code className="bg-white px-1 rounded border">shiprocketOrderId</code> &amp; AWB tracking code.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span><b>Track Order Page:</b> Live BlueDart / courier timeline on <code className="bg-white px-1 rounded border">/track-order</code>.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span><b>Admin Orders Console:</b> Displays courier name, AWB, and tracking link per order.</span>
                  </li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2.5">
                <h4 className="font-bold text-amber-950 text-xs flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-amber-700" />
                  How to Generate Dedicated Shiprocket API User Credentials:
                </h4>
                <ol className="list-decimal ml-4 space-y-1.5 text-[11.5px] text-stone-800">
                  <li>
                    Log into{' '}
                    <a
                      href="https://app.shiprocket.in"
                      target="_blank"
                      rel="noreferrer"
                      className="text-amber-800 underline font-semibold inline-flex items-center gap-0.5"
                    >
                      Shiprocket Dashboard <ExternalLink className="w-3 h-3" />
                    </a>
                    .
                  </li>
                  <li>
                    Navigate to <b>Settings ➔ API ➔ Configure</b> (or click <b>+ Add New API User</b>).
                  </li>
                  <li>
                    Create a <b>dedicated API User email</b> (must be different from your primary login email to avoid <code className="bg-amber-100 px-1 rounded">403</code> auth errors) and set an API password.
                  </li>
                  <li>
                    Ensure your Warehouse Pickup Location name is active in Shiprocket (e.g., <code className="bg-white px-1 rounded border">Primary</code>).
                  </li>
                  <li>
                    Paste the API email &amp; password here. Keep <b>Sandbox Mode</b> checked for testing, or uncheck it when ready to create real Shiprocket shipments.
                  </li>
                </ol>
              </div>
            </>
          )}

          {/* ================= GUIDE 3: RAZORPAY ================= */}
          {activeGuide === 'razorpay' && (
            <>
              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-sky-900">
                    Optional Integration (Not Required) — Safe Fallback &amp; COD Support
                  </span>
                  <p className="text-[11.5px] text-sky-800 mt-0.5">
                    Razorpay keys are <strong>not mandatory</strong>. If left blank or configured with test/mock keys, customers can complete orders seamlessly via <b>Cash on Delivery (COD)</b> or our interactive <b>Sandbox Payment Modal</b> without any gateway errors.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Which Functionalities Need Razorpay?
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] text-stone-700">
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span><b>Online Checkout Payment:</b> UPI (GPay, PhonePe, Paytm), Credit/Debit Cards &amp; NetBanking on <code className="bg-white px-1 rounded border">/checkout</code>.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span><b>HMAC-SHA256 Verification:</b> Verifies payment signatures via <code className="bg-white px-1 rounded border">/api/razorpay/verify</code> before creating <code className="bg-white px-1 rounded border">PAID</code> orders.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span><b>Promo &amp; Clearance Sync:</b> Automatically charges final discounted totals after promo codes &amp; clearance markdowns.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span><b>Payment Webhooks:</b> Processes async capture events at <code className="bg-white px-1 rounded border">/api/webhooks/razorpay</code>.</span>
                  </li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-[#D4AF37]/40 bg-[#FDFBF7] space-y-2.5">
                <h4 className="font-bold text-stone-900 text-xs flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  How to Generate Razorpay API Key ID &amp; Secret:
                </h4>
                <ol className="list-decimal ml-4 space-y-1.5 text-[11.5px] text-stone-800">
                  <li>
                    Sign into your{' '}
                    <a
                      href="https://dashboard.razorpay.com"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#9A7B1C] underline font-semibold inline-flex items-center gap-0.5"
                    >
                      Razorpay Dashboard <ExternalLink className="w-3 h-3" />
                    </a>
                    .
                  </li>
                  <li>
                    Toggle top bar between <b>Test Mode</b> (free sandbox testing) or <b>Live Mode</b> (real money payments after KYC).
                  </li>
                  <li>
                    Go to <b>Account &amp; Settings ➔ API Keys</b> (under Website and app settings).
                  </li>
                  <li>
                    Click <b>Generate Test Key / Regenerate Live Key</b>.
                  </li>
                  <li>
                    Copy the <b>Key ID</b> (<code className="bg-white px-1 rounded border">rzp_test_...</code> or <code className="bg-white px-1 rounded border">rzp_live_...</code>) and <b>Key Secret</b> and paste them into Admin Settings (or leave blank for Cash on Delivery + Sandbox modal).
                  </li>
                </ol>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="bg-stone-50 px-5 py-3.5 border-t border-stone-200 flex items-center justify-between flex-shrink-0">
          <span className="text-[11px] text-stone-500">
            All 3 integrations are strictly optional — storefront checkout works even without external API keys.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-stone-950 hover:bg-[#9A7B1C] text-white text-xs font-semibold rounded-xl transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
