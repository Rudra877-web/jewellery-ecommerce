'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Sparkles,
  Plus,
  Trash2,
  Share2,
  Copy,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Tag,
  MessageSquare,
  Clock,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Flame,
} from 'lucide-react';

interface Promotion {
  id: string;
  title: string;
  description: string;
  code: string;
  discountPercent: number;
  festivalName?: string | null;
  startDate: string;
  endDate: string;
  channel: string;
  productLink?: string | null;
  isActive: boolean;
}

interface ProductItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  slug: string;
  sizes?: string | null;
  colors?: string | null;
  images: string;
}

interface IndianFestival {
  name: string;
  month: number;
  day: number;
  defaultDiscount: number;
  tag: string;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [festivals, setFestivals] = useState<IndianFestival[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Calendar State
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth()); // 0-indexed

  // Promotion Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState('20');
  const [festivalName, setFestivalName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [channel, setChannel] = useState('WHATSAPP');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [productLink, setProductLink] = useState('');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/promotions');
      const data = await res.json();
      if (data.success) {
        setPromotions(data.promotions || []);
        setFestivals(data.festivals || []);
        setProducts(data.products || []);
      }
    } catch {
      setError('Failed to load promotions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  // When product or variants change, regenerate deep product link
  useEffect(() => {
    if (!selectedProductId) {
      setProductLink('');
      return;
    }

    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) return;

    const baseUrl = 'https://jewellery-ecommerce-opal.vercel.app';
    const params = new URLSearchParams();
    if (selectedSize) params.append('size', selectedSize);
    if (selectedColor) params.append('color', selectedColor);
    if (code) params.append('coupon', code);

    const query = params.toString() ? `?${params.toString()}` : '';
    setProductLink(`${baseUrl}/product/${prod.slug}${query}`);
  }, [selectedProductId, selectedSize, selectedColor, code, products]);

  // Auto-Suggest Promotion for a Festival
  const handleAutoSuggest = (fest: IndianFestival) => {
    const festDate = new Date(currentYear, fest.month - 1, fest.day, 23, 59);
    const preFestDate = new Date(festDate);
    preFestDate.setDate(preFestDate.getDate() - 15);
    preFestDate.setHours(9, 0, 0, 0);

    const toLocalDateTime = (d: Date) => {
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    const startStr = toLocalDateTime(preFestDate);
    const endStr = toLocalDateTime(festDate);

    const cleanCode = fest.name.split(' ')[0].toUpperCase().replace(/\W/g, '') + fest.defaultDiscount;

    setTitle(`${fest.name} Festive Dhamaka`);
    setFestivalName(fest.name);
    setCode(cleanCode);
    setDiscountPercent(String(fest.defaultDiscount));
    setStartDate(startStr);
    setEndDate(endStr);
    setChannel('ALL');
    setDescription(
      `Special ${fest.defaultDiscount}% festive discount celebrating ${fest.name}. 100% Anti-Tarnish & Waterproof jewellery with complimentary insured delivery across India.`
    );

    setMessage(`Auto-suggested festive campaign generated for ${fest.name}! (15 days pre-festival window set with start & end time).`);
    setTimeout(() => setMessage(''), 5000);
  };

  const handleCreatePromotion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !startDate || !endDate) {
      setError('Please fill in title and schedule dates.');
      return;
    }

    setSaving(true);
    setMessage('');
    setError('');

    try {
      const res = await fetch('/api/admin/promotions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          code,
          discountPercent,
          festivalName,
          startDate,
          endDate,
          channel,
          productLink,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMessage('Promotion successfully scheduled and saved!');
        setTitle('');
        setDescription('');
        setCode('');
        setFestivalName('');
        setStartDate('');
        setEndDate('');
        setSelectedProductId('');
        setProductLink('');
        fetchPromotions();
        setTimeout(() => setMessage(''), 4000);
      } else {
        setError(data.error || 'Failed to save promotion');
      }
    } catch {
      setError('Network error saving promotion');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, promoTitle: string) => {
    if (!confirm(`Delete promotion "${promoTitle}"?`)) return;

    try {
      const res = await fetch(`/api/admin/promotions?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        setPromotions((prev) => prev.filter((p) => p.id !== id));
        setMessage('Promotion removed.');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch {
      setError('Error deleting promotion');
    }
  };

  // Generate Broadcast text for WhatsApp / SMS
  const broadcastText = `✨ *Shree Fashion Jewellery — ${title || 'Special Celebration Offer'}* ✨

Celebrate with our bestselling 100% Anti-Tarnish & Waterproof Jewellery. 18K Micro Gold PVD Plated & Hypoallergenic!

🎁 *Exclusive Discount:* Use Code *${code || 'FESTIVE20'}* to get *${discountPercent}% OFF*!
${productLink ? `\n🔗 *Shop Featured Piece:* ${productLink}` : '\n🔗 *Browse Catalogue:* https://jewellery-ecommerce-opal.vercel.app/category/all'}

🚚 *Complimentary Insured Delivery Across India* • Zero Advance Needed for COD.
Order on WhatsApp: +91 63522 73970`;

  const copyBroadcastText = () => {
    navigator.clipboard.writeText(broadcastText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const openWhatsAppBroadcast = () => {
    const encoded = encodeURIComponent(broadcastText);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

  const openSmsBroadcast = () => {
    const plainSms = broadcastText.replace(/\*/g, '');
    window.location.href = `sms:?body=${encodeURIComponent(plainSms)}`;
  };

  // Calendar calculations
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun

  const selectedProdObj = products.find((p) => p.id === selectedProductId);
  const sizeOptions = selectedProdObj?.sizes
    ? selectedProdObj.sizes.split(',').map((s) => s.trim())
    : [];
  const colorOptions = selectedProdObj?.colors
    ? selectedProdObj.colors.split(',').map((s) => s.trim())
    : [];

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#9A7B1C] font-semibold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            Marketing & Festival Automation
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            Indian Festival & Promotion Calendar
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Indian festivals highlighted in rich gold with 15-day pre-festival promotion windows in light gold. Auto-generate campaigns and WhatsApp deep-links with variant parameters.
          </p>
        </div>
      </div>

      {/* Alerts */}
      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-800 flex items-center gap-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-800 flex items-center gap-2 shadow-sm animate-in fade-in">
          <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. INTERACTIVE FESTIVAL & PROMOTION CALENDAR */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
          <div className="flex items-center gap-3">
            <CalendarIcon className="w-5 h-5 text-[#D4AF37]" />
            <h2 className="font-serif text-xl font-bold text-stone-900">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </h2>
          </div>

          {/* Month Switcher & Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#D4AF37] border border-[#B38F24] inline-block shadow-sm" />
              <span className="text-stone-700 font-semibold">Festival Day (Rich Gold)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#FAF3D1] border border-[#D4AF37]/60 inline-block shadow-sm" />
              <span className="text-stone-700 font-semibold">15-Day Promotion Window (Light Gold)</span>
            </div>

            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
              <button
                onClick={() => {
                  if (currentMonth === 0) {
                    setCurrentMonth(11);
                    setCurrentYear((y) => y - 1);
                  } else {
                    setCurrentMonth((m) => m - 1);
                  }
                }}
                className="p-1.5 hover:bg-white rounded-lg text-stone-700 transition-colors"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (currentMonth === 11) {
                    setCurrentMonth(0);
                    setCurrentYear((y) => y + 1);
                  } else {
                    setCurrentMonth((m) => m + 1);
                  }
                }}
                className="p-1.5 hover:bg-white rounded-lg text-stone-700 transition-colors"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 7-Day Calendar Grid */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="font-bold text-stone-500 py-2 uppercase tracking-wider text-[11px]">
              {d}
            </div>
          ))}

          {/* Empty spacer days */}
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="h-24 sm:h-28 rounded-xl bg-stone-50/50 opacity-40 border border-stone-100" />
          ))}

          {/* Days of Month */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const thisDate = new Date(currentYear, currentMonth, dayNum);

            // Check if this date is a festival day
            const festToday = festivals.find(
              (f) => f.month === currentMonth + 1 && f.day === dayNum
            );

            // Check if this date is in the 15-day pre-festival window
            const preFest = festivals.find((f) => {
              const fDate = new Date(currentYear, f.month - 1, f.day);
              const windowStart = new Date(fDate);
              windowStart.setDate(windowStart.getDate() - 15);
              return thisDate >= windowStart && thisDate < fDate;
            });

            // Check if there is an active user promotion on this day
            const activePromo = promotions.find((p) => {
              const start = new Date(p.startDate);
              const end = new Date(p.endDate);
              return thisDate >= start && thisDate <= end;
            });

            let cellBg = 'bg-stone-50/70 border-stone-200 text-stone-700';
            if (festToday) {
              cellBg = 'bg-[#D4AF37] border-[#9A7B1C] text-stone-950 font-bold shadow-md';
            } else if (preFest) {
              cellBg = 'bg-[#FAF3D1] border-[#D4AF37]/50 text-stone-900 font-semibold';
            } else if (activePromo) {
              cellBg = 'bg-amber-50 border-amber-300 text-stone-900';
            }

            return (
              <div
                key={dayNum}
                className={`h-24 sm:h-28 p-2 rounded-xl border flex flex-col justify-between text-left transition-all ${cellBg}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{dayNum}</span>
                  {festToday && (
                    <span className="w-2 h-2 rounded-full bg-stone-950 animate-ping" />
                  )}
                </div>

                {festToday && (
                  <div className="min-w-0">
                    <span className="text-[10px] sm:text-[11px] font-extrabold uppercase leading-tight line-clamp-2 block text-stone-950">
                      {festToday.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAutoSuggest(festToday)}
                      className="mt-1 text-[9px] bg-stone-950 text-[#E6CA65] font-bold px-1.5 py-0.5 rounded shadow-sm hover:bg-stone-800 transition-colors block w-full text-center"
                    >
                      ⚡ Auto-Suggest
                    </button>
                  </div>
                )}

                {preFest && !festToday && (
                  <div className="min-w-0">
                    <span className="text-[9px] sm:text-[10px] text-stone-800 leading-tight line-clamp-1 block font-medium">
                      ⏳ Pre-{preFest.name.split(' ')[0]}
                    </span>
                    <span className="text-[8.5px] text-[#9A7B1C] font-bold block">
                      Promotion Window
                    </span>
                  </div>
                )}

                {activePromo && !festToday && (
                  <div className="mt-auto">
                    <span className="text-[8.5px] bg-[#9A7B1C] text-white px-1 py-0.2 rounded font-bold truncate block">
                      {activePromo.code} ({activePromo.discountPercent}%)
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Upcoming Festivals Quick-Action Bar */}
        <div className="border-t border-stone-100 pt-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#9A7B1C] block mb-2.5">
            Key Indian Festivals & Auto-Suggest Campaigns:
          </span>
          <div className="flex flex-wrap gap-2">
            {festivals.map((fest) => (
              <button
                key={fest.name}
                type="button"
                onClick={() => handleAutoSuggest(fest)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FAF3D1] to-[#F5E8B7] border border-[#D4AF37]/50 hover:border-[#D4AF37] text-stone-900 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 group"
              >
                <Flame className="w-3.5 h-3.5 text-[#9A7B1C] group-hover:scale-110 transition-transform" />
                <span>{fest.name}</span>
                <span className="text-[10px] bg-[#D4AF37] text-stone-950 px-1.5 py-0.2 rounded font-bold">
                  {fest.defaultDiscount}% OFF
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. CREATE PROMOTION & WHATSAPP / SMS BROADCAST GENERATOR */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left: Schedule Promotion Form */}
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
          <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2 border-b border-stone-100 pb-3">
            <Plus className="w-4 h-4 text-[#D4AF37]" />
            Schedule New Promotion Campaign
          </h3>

          <form onSubmit={handleCreatePromotion} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Campaign Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Diwali Dhamaka Anti-Tarnish Collection"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Coupon Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. DIWALI30"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min="5"
                  max="90"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Schedule Start Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Schedule End Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Broadcast Channel
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white"
              >
                <option value="ALL">WhatsApp + SMS + Storefront Banner</option>
                <option value="WHATSAPP">WhatsApp Broadcast Only</option>
                <option value="SMS">SMS Broadcast Only</option>
              </select>
            </div>

            {/* Target Product Selection */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Link Specific Product (Optional for deep-link)
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => {
                  setSelectedProductId(e.target.value);
                  setSelectedSize('');
                  setSelectedColor('');
                }}
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white"
              >
                <option value="">General Storefront Broadcast</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (SKU: {p.sku} • ₹{p.price.toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            {/* Variant Selectors if product chosen */}
            {selectedProdObj && (sizeOptions.length > 0 || colorOptions.length > 0) && (
              <div className="grid grid-cols-2 gap-3 p-3 bg-stone-50 rounded-xl border border-stone-200">
                {sizeOptions.length > 0 && (
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                      Configure Size
                    </label>
                    <select
                      value={selectedSize}
                      onChange={(e) => setSelectedSize(e.target.value)}
                      className="w-full text-xs py-2 px-2.5 rounded-lg border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white"
                    >
                      <option value="">Any Size</option>
                      {sizeOptions.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                )}

                {colorOptions.length > 0 && (
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                      Configure Color/Finish
                    </label>
                    <select
                      value={selectedColor}
                      onChange={(e) => setSelectedColor(e.target.value)}
                      className="w-full text-xs py-2 px-2.5 rounded-lg border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white"
                    >
                      <option value="">Any Finish</option>
                      {colorOptions.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Campaign Description / Greeting
              </label>
              <textarea
                rows={3}
                placeholder="Festival invitation and promotional message..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 bg-stone-950 hover:bg-[#9A7B1C] text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-40"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" /> : <CalendarIcon className="w-4 h-4 text-[#D4AF37]" />}
              <span>{saving ? 'Scheduling...' : 'Save & Schedule Promotion'}</span>
            </button>
          </form>
        </div>

        {/* Right: Broadcast Preview & WhatsApp / SMS Generator */}
        <div className="bg-gradient-to-br from-stone-900 to-stone-950 text-white p-6 rounded-2xl border border-[#D4AF37]/30 shadow-lg space-y-5">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
              WhatsApp & SMS Broadcast Generator
            </h3>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold">
              Ready to Send
            </span>
          </div>

          <div className="space-y-3">
            <span className="text-xs text-stone-400 block">
              Generated Message Preview (with auto-configured variant link):
            </span>

            <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 font-mono text-xs whitespace-pre-line text-stone-200 leading-relaxed shadow-inner">
              {broadcastText}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              type="button"
              onClick={openWhatsAppBroadcast}
              className="py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow transition-all active:scale-95"
            >
              <Share2 className="w-4 h-4" />
              <span>Send WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={openSmsBroadcast}
              className="py-3 px-4 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow transition-all active:scale-95"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Send SMS</span>
            </button>

            <button
              type="button"
              onClick={copyBroadcastText}
              className="py-3 px-4 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2 border border-stone-700 transition-all active:scale-95"
            >
              <Copy className="w-4 h-4 text-[#D4AF37]" />
              <span>{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. ACTIVE & SCHEDULED PROMOTIONS LIST */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-4">
        <h3 className="font-serif text-lg font-bold text-stone-900 border-b border-stone-100 pb-3 flex items-center justify-between">
          <span>Active & Scheduled Promotions</span>
          <span className="text-xs text-stone-500 font-normal">{promotions.length} total</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-y border-stone-200 text-stone-600 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Title / Festival</th>
                <th className="py-3 px-4">Coupon Code</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Schedule Window</th>
                <th className="py-3 px-4">Target Link</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {promotions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-400">
                    No promotions scheduled yet. Click an auto-suggest festival above to schedule one.
                  </td>
                </tr>
              ) : (
                promotions.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-stone-900">
                      <div>{p.title}</div>
                      {p.festivalName && (
                        <span className="text-[10px] text-[#9A7B1C] font-normal">
                          Festival: {p.festivalName}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#9A7B1C]">
                      {p.code}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {p.discountPercent}% OFF
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-stone-600">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-stone-400" />
                        <span>
                          {new Date(p.startDate).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} —{' '}
                          {new Date(p.endDate).toLocaleString('en-IN', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-stone-500 max-w-xs truncate">
                      {p.productLink ? (
                        <a
                          href={p.productLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#9A7B1C] hover:underline flex items-center gap-1 truncate"
                        >
                          <ExternalLink className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{p.productLink}</span>
                        </a>
                      ) : (
                        <span className="text-stone-400">All Products</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDelete(p.id, p.title)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete promotion"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
