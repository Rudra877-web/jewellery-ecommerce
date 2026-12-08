'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  MessageSquare,
  Truck,
  CreditCard,
  Save,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Loader2,
  ExternalLink,
  Info,
  Upload,
  BookOpen,
} from 'lucide-react';
import { useBrandStore } from '@/lib/brand-store';
import IntegrationGuideModal, { GuideType } from '@/components/admin/IntegrationGuideModal';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    siteName: 'Shree Fashion Jewellery',
    siteLogo: '/images/logo.png',
    pincodeMode: 'BLACKLIST',
    ownerWhatsappNumber: '+916352273970',
    shiprocketEmail: '',
    shiprocketPassword: '',
    shiprocketSandbox: true,
    razorpayKeyId: 'rzp_test_jewellerymate',
    razorpayKeySecret: 'mock_razorpay_secret_key',
    whatsappToken: '',
    whatsappPhoneId: '',
    whatsappProvider: 'mock',
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [activeGuide, setActiveGuide] = useState<GuideType | null>(null);

  const [testingShiprocket, setTestingShiprocket] = useState(false);
  const [shiprocketTestResult, setShiprocketTestResult] = useState<{
    success?: boolean;
    message?: string;
  } | null>(null);

  const [testingWhatsapp, setTestingWhatsapp] = useState(false);
  const [whatsappTestResult, setWhatsappTestResult] = useState<{
    success?: boolean;
    message?: string;
  } | null>(null);

  const testWhatsapp = async () => {
    setTestingWhatsapp(true);
    setWhatsappTestResult(null);
    try {
      const res = await fetch('/api/admin/whatsapp/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: form.ownerWhatsappNumber,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setWhatsappTestResult({
          success: true,
          message: data.message || 'Meta WhatsApp test message sent successfully!',
        });
      } else {
        setWhatsappTestResult({
          success: false,
          message: data.error || 'Failed to dispatch Meta WhatsApp test message',
        });
      }
    } catch {
      setWhatsappTestResult({
        success: false,
        message: 'Could not connect to WhatsApp test endpoint. Check server logs.',
      });
    } finally {
      setTestingWhatsapp(false);
    }
  };

  const testShiprocket = async () => {
    setTestingShiprocket(true);
    setShiprocketTestResult(null);
    try {
      const res = await fetch('/api/admin/shiprocket/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.shiprocketEmail,
          password: form.shiprocketPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setShiprocketTestResult({
          success: true,
          message: data.message || 'Shiprocket connected successfully!',
        });
      } else {
        setShiprocketTestResult({
          success: false,
          message: data.error || 'Authentication failed',
        });
      }
    } catch {
      setShiprocketTestResult({
        success: false,
        message: 'Could not connect to test endpoint. Check server logs.',
      });
    } finally {
      setTestingShiprocket(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/admin/settings');
      const data = await res.json();
      if (data.settings) {
        setForm({
          siteName: data.settings.siteName || 'Shree Fashion Jewellery',
          siteLogo: data.settings.siteLogo || '/images/logo.png',
          pincodeMode: data.settings.pincodeMode || 'BLACKLIST',
          ownerWhatsappNumber:
            typeof data.settings.ownerWhatsappNumber === 'string'
              ? data.settings.ownerWhatsappNumber
              : '',
          shiprocketEmail: data.settings.shiprocketEmail || '',
          shiprocketPassword: data.settings.shiprocketPassword || '',
          shiprocketSandbox: data.settings.shiprocketSandbox ?? true,
          razorpayKeyId:
            typeof data.settings.razorpayKeyId === 'string'
              ? data.settings.razorpayKeyId
              : '',
          razorpayKeySecret: data.settings.razorpayKeySecret || '',
          whatsappToken: data.settings.whatsappToken || '',
          whatsappPhoneId: data.settings.whatsappPhoneId || '',
          whatsappProvider: data.settings.whatsappProvider || 'mock',
        });
      }
    } catch {}
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        useBrandStore.getState().setBrand({
          siteName: form.siteName,
          siteLogo: form.siteLogo,
          ownerWhatsappNumber: form.ownerWhatsappNumber,
        });
        setMessage('Brand identity & API integration settings saved successfully.');
      } else {
        setError(data.error || 'Failed to save settings');
      }
    } catch {
      setError('Network error saving settings');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, size, size);
          const scale = Math.min(size / img.width, size / img.height);
          const w = img.width * scale;
          const h = img.height * scale;
          ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
          const dataUri = canvas.toDataURL('image/png', 0.9);
          setForm((prev) => ({ ...prev, siteLogo: dataUri }));
        }
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.25em] uppercase text-[#9A7B1C]">
            Configurations
          </span>
          <h1 className="font-serif text-3xl font-semibold text-stone-900">
            Integration Settings
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage owner WhatsApp alerts, Shiprocket logistics keys, and Razorpay payment credentials.
          </p>
        </div>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* 0. Brand Identity & Storefront Settings */}
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="font-serif text-xl font-semibold text-stone-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
              Storefront Brand Identity & Logo
            </h2>
            <span className="text-[10px] bg-[#D4AF37]/20 text-[#9A7B1C] border border-[#D4AF37]/40 px-2.5 py-1 rounded-full font-bold">
              Live Brand Config
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">
                  Website / Store Name
                </label>
                <input
                  type="text"
                  required
                  value={form.siteName}
                  onChange={(e) => setForm({ ...form, siteName: e.target.value })}
                  placeholder="e.g. Shree Fashion Jewellery"
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] font-semibold"
                />
                <p className="text-[10.5px] text-stone-500 mt-1">
                  Reflected across header, footer, SEO metadata, invoice, and WhatsApp notifications.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">
                  Website Logo Image (Upload File or Paste URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={form.siteLogo}
                    onChange={(e) => setForm({ ...form, siteLogo: e.target.value })}
                    placeholder="e.g. /images/logo.png"
                    className="flex-1 text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] font-mono"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-stone-900 hover:bg-[#9A7B1C] text-white text-xs font-semibold cursor-pointer transition-colors flex-shrink-0">
                    <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Upload Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, siteLogo: '/images/logo.png' })}
                    className="px-3 py-2.5 rounded-xl border border-stone-200 hover:bg-stone-100 text-xs font-medium text-stone-600 flex-shrink-0"
                  >
                    Reset Default
                  </button>
                </div>
                <p className="text-[10.5px] text-stone-500 mt-1">
                  Upload any square/circular logo image (auto-optimized to 256×256 PNG) or enter a hosted URL. Default: <code className="bg-stone-100 px-1 py-0.5 rounded">/images/logo.png</code>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">
                  Default Delivery Pincode Validation Mode
                </label>
                <select
                  value={form.pincodeMode}
                  onChange={(e) => setForm({ ...form, pincodeMode: e.target.value })}
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white font-medium"
                >
                  <option value="BLACKLIST">BLACKLIST (Deliver everywhere except blacklisted PIN codes)</option>
                  <option value="WHITELIST">WHITELIST (Deliver strictly only to approved PIN codes)</option>
                </select>
              </div>
            </div>

            {/* Logo Preview */}
            <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-[#FAF9F6] border border-stone-200 text-center space-y-3">
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                Live Logo Preview
              </span>
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-lg bg-black flex items-center justify-center">
                <img
                  src={form.siteLogo || '/images/logo.png'}
                  alt={form.siteName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/logo.png';
                  }}
                />
              </div>
              <div>
                <span className="font-serif text-sm font-bold text-stone-900 block truncate max-w-[200px]">
                  {form.siteName || 'Shree Fashion Jewellery'}
                </span>
                <span className="text-[9.5px] uppercase tracking-wider text-[#9A7B1C] font-semibold block">
                  Anti-Tarnish Jewellery
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 1. Owner WhatsApp Notifications */}
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-xl font-semibold text-stone-900 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-emerald-600" />
                Meta WhatsApp Cloud API Integration
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 font-bold uppercase tracking-wider">
                Optional • Auto-Skips If Blank
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveGuide('whatsapp')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>How to Generate &amp; Use</span>
              </button>

              <button
                type="button"
                disabled={testingWhatsapp}
                onClick={testWhatsapp}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-emerald-500 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold transition-all disabled:opacity-50"
              >
                {testingWhatsapp ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending Test WhatsApp...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Test WhatsApp Dispatch</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Meta WhatsApp Cloud API Info & Functionality Impact */}
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/90 text-emerald-950 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-emerald-900">
                    Used For: Order Confirmations, Floating Concierge Chat, Admin Order Dispatch &amp; Promo Broadcasts
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveGuide('whatsapp')}
                    className="text-[11px] font-bold text-emerald-800 underline hover:text-emerald-950"
                  >
                    View Setup Guide (All 3 Options) &rarr;
                  </button>
                </div>
                <p className="text-[11.5px] text-emerald-800/90 leading-relaxed">
                  <strong>Not required:</strong> If credentials or phone number are available, messaging works live; otherwise automated WhatsApp alerts skip cleanly without affecting checkout or order creation.
                </p>
                <div className="mt-1 text-[11px] text-emerald-900/90 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <div>• Server-side token: <span className="font-mono font-semibold">WHATSAPP_ACCESS_TOKEN</span></div>
                  <div>• Phone ID: <span className="font-mono font-semibold">WHATSAPP_PHONE_NUMBER_ID</span></div>
                  <div>• Business Account: <span className="font-mono font-semibold">WHATSAPP_BUSINESS_ACCOUNT_ID</span></div>
                  <div>• Webhook Verify: <span className="font-mono font-semibold">WHATSAPP_VERIFY_TOKEN</span></div>
                </div>
              </div>
            </div>
          </div>

          {whatsappTestResult && (
            <div
              className={`p-3.5 rounded-xl text-xs font-medium flex items-start gap-2.5 ${
                whatsappTestResult.success
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-800'
              }`}
            >
              {whatsappTestResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="leading-relaxed">{whatsappTestResult.message}</div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-medium text-stone-700 mb-1">
                Owner WhatsApp Mobile Number (with country code) <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. +919876543210 (leave blank to skip)"
                value={form.ownerWhatsappNumber}
                onChange={(e) => setForm({ ...form, ownerWhatsappNumber: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-stone-300 font-mono font-medium"
              />
              <span className="text-[10px] text-stone-400 mt-1 block">
                If provided, store owner receives WhatsApp order breakdown &amp; storefront concierge chat displays.
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-medium text-stone-700">
                  WhatsApp Delivery Provider
                </label>
                <button
                  type="button"
                  onClick={() => setActiveGuide('whatsapp')}
                  className="text-[11px] font-semibold text-emerald-700 hover:underline"
                >
                  How all 3 options work?
                </button>
              </div>
              <select
                value={form.whatsappProvider}
                onChange={(e) => setForm({ ...form, whatsappProvider: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-stone-300 bg-white font-medium"
              >
                <option value="meta">Meta WhatsApp Business Cloud API (Official Graph API)</option>
                <option value="direct">Direct 1-Click WhatsApp Link (Instant wa.me)</option>
                <option value="mock">Sandbox / Simulator (Internal Log)</option>
              </select>
              <span className="text-[10px] text-stone-400 mt-1 block">
                Missing API keys skip messaging safely in every mode without breaking orders.
              </span>
            </div>

            {form.whatsappProvider === 'meta' && (
              <>
                <div>
                  <label className="block font-medium text-stone-700 mb-1">
                    Meta Graph API Access Token
                  </label>
                  <input
                    type="password"
                    placeholder="EAAG... (or configured via WHATSAPP_ACCESS_TOKEN in .env)"
                    value={form.whatsappToken}
                    onChange={(e) => setForm({ ...form, whatsappToken: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-stone-300 font-mono"
                  />
                  <span className="text-[10px] text-stone-400 mt-1 block">
                    Permanent System User Token from Meta Business Manager &gt; System Users
                  </span>
                </div>

                <div>
                  <label className="block font-medium text-stone-700 mb-1">
                    Meta Phone Number ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 104829384918234"
                    value={form.whatsappPhoneId}
                    onChange={(e) => setForm({ ...form, whatsappPhoneId: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-stone-300 font-mono"
                  />
                  <span className="text-[10px] text-stone-400 mt-1 block">
                    From Meta WhatsApp App Dashboard &gt; API Setup &gt; Phone Number ID
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* 2. Shiprocket Integration */}
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-xl font-semibold text-stone-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#D4AF37]" />
                Shiprocket Logistics Integration
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 font-bold uppercase tracking-wider">
                Optional • Sandbox Fallback
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveGuide('shiprocket')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>How to Generate &amp; Use</span>
              </button>

              <button
                type="button"
                disabled={testingShiprocket}
                onClick={testShiprocket}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#D4AF37] text-[#9A7B1C] hover:bg-[#D4AF37]/10 text-xs font-semibold transition-all disabled:opacity-50"
              >
                {testingShiprocket ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Testing Connection...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Test Connection</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Critical Explanation Notice for Shiprocket API */}
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/90 text-amber-950 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-amber-900">
                    Used For: Pincode Serviceability Checks, Auto Order/AWB Dispatch &amp; Live Order Tracking (/track-order)
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveGuide('shiprocket')}
                    className="text-[11px] font-bold text-amber-900 underline"
                  >
                    Open Full Setup Guide &rarr;
                  </button>
                </div>
                <p className="text-[11.5px] text-amber-800/90 mt-1 leading-relaxed">
                  <strong>Not required:</strong> When credentials are blank or Sandbox Mode is active, orders skip live Shiprocket API calls cleanly with local tracking fallback. If connecting live, create a dedicated API User under <b>Shiprocket &rarr; Settings &rarr; API &rarr; Configure</b> (not your main login).
                </p>
              </div>
            </div>
          </div>

          {shiprocketTestResult && (
            <div
              className={`p-3.5 rounded-xl text-xs font-medium flex items-start gap-2.5 ${
                shiprocketTestResult.success
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border border-rose-200 text-rose-800'
              }`}
            >
              {shiprocketTestResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="leading-relaxed">{shiprocketTestResult.message}</div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-medium text-stone-700 mb-1">
                Shiprocket API User Email
              </label>
              <input
                type="email"
                placeholder="api-user@yourdomain.com"
                value={form.shiprocketEmail}
                onChange={(e) => setForm({ ...form, shiprocketEmail: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-stone-300"
              />
              <span className="text-[10px] text-stone-400 mt-1 block">
                Dedicated email created under Shiprocket &gt; Settings &gt; API
              </span>
            </div>

            <div>
              <label className="block font-medium text-stone-700 mb-1">
                Shiprocket API User Password
              </label>
              <input
                type="password"
                placeholder="••••••••••••"
                value={form.shiprocketPassword}
                onChange={(e) => setForm({ ...form, shiprocketPassword: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-stone-300 font-mono"
              />
              <span className="text-[10px] text-stone-400 mt-1 block">
                Password configured for this API user
              </span>
            </div>

            <div className="sm:col-span-2 pt-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.shiprocketSandbox}
                  onChange={(e) => setForm({ ...form, shiprocketSandbox: e.target.checked })}
                  className="w-4 h-4 text-[#D4AF37] rounded border-stone-300"
                />
                <div>
                  <span className="font-medium text-stone-800">
                    Enable Shiprocket Mock / Sandbox Mode
                  </span>
                  <p className="text-[11px] text-stone-400">
                    When enabled or when credentials are blank, orders generate simulated live AWBs (e.g. AWB-JM-202688) for risk-free testing.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* 3. Razorpay Payment Gateway */}
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-xl font-semibold text-stone-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#D4AF37]" />
                Razorpay Online Payment Gateway
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 font-bold uppercase tracking-wider">
                Optional • COD &amp; Simulator Ready
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveGuide('razorpay')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FDFBF7] hover:bg-[#FAF3D1] text-[#9A7B1C] border border-[#D4AF37]/40 text-xs font-semibold transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>How to Generate &amp; Use</span>
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 flex items-start gap-2">
            <Info className="w-4 h-4 text-[#9A7B1C] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-stone-900">
                Used For: Online Payment at Checkout (UPI, Cards, NetBanking), Payment Verification &amp; Webhooks
              </p>
              <p className="text-[11px] text-stone-600 mt-0.5">
                <strong>Not required:</strong> If keys are blank or left in test/mock mode, Cash on Delivery (COD) and the built-in Sandbox Payment Simulator work without interruption.{' '}
                <button
                  type="button"
                  onClick={() => setActiveGuide('razorpay')}
                  className="text-[#9A7B1C] font-bold underline ml-1"
                >
                  Open Setup Guide &rarr;
                </button>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-medium text-stone-700 mb-1">
                Razorpay Key ID <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="rzp_test_... or rzp_live_... (leave blank for sandbox/COD)"
                value={form.razorpayKeyId}
                onChange={(e) => setForm({ ...form, razorpayKeyId: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-stone-300 font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-stone-700 mb-1">
                Razorpay Key Secret <span className="text-stone-400 font-normal">(Optional)</span>
              </label>
              <input
                type="password"
                placeholder="•••••••••••• (leave blank for sandbox/COD)"
                value={form.razorpayKeySecret}
                onChange={(e) => setForm({ ...form, razorpayKeySecret: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-stone-300 font-mono"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 bg-[#D4AF37] hover:bg-[#B38F24] text-stone-950 text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Preferences...' : 'Save All Settings'}</span>
          </button>
        </div>
      </form>

      {/* Setup & System Usage Guide Popup Modal */}
      <IntegrationGuideModal
        activeGuide={activeGuide}
        onSelectGuide={setActiveGuide}
        onClose={() => setActiveGuide(null)}
      />
    </div>
  );
}
