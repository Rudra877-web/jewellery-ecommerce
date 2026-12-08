'use client';

import React, { useState, useEffect } from 'react';
import {
  Truck,
  MessageSquare,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Save,
  MapPin,
  ClipboardCheck,
  Clock,
  Lock,
  ExternalLink,
} from 'lucide-react';
import { handleImageError, FALLBACK_JEWELLERY_IMAGE } from '@/lib/image-fallback';
import { generateOrderWhatsAppLink, generateCustomerUpdateWhatsAppLink } from '@/lib/whatsapp/wa-link';
import {
  CUSTOMER_ORDER_STATUSES,
  INTERNAL_PROGRESS_STATUSES,
  COURIER_PARTNERS,
  PRODUCT_HUB_CITIES,
  getCustomerStatusMeta,
  getInternalStatusMeta,
  parseStatusHistory,
} from '@/lib/order-status';

interface OrderItem {
  id: string;
  productId?: string | null;
  sku: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  metal?: string;
  purity?: string;
  dispatchCity?: string | null;
  trackingNumber?: string | null;
  courierName?: string | null;
  trackingUrl?: string | null;
}

interface OrderData {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  customerNote?: string | null;
  internalStatus?: string | null;
  internalNote?: string | null;
  statusHistory?: string | null;
  shiprocketOrderId?: string;
  shipmentId?: string;
  awbCode?: string;
  courierName?: string;
  trackingUrl?: string;
  shiprocketError?: string;
  whatsappSent: boolean;
  whatsappError?: string;
  whatsappRetryCount: number;
  createdAt: string;
  items: OrderItem[];
}

interface StatusDraft {
  orderStatus: string;
  paymentStatus: string;
  customerNote: string;
  internalStatus: string;
  internalNote: string;
}

interface CityTrackingDraft {
  dispatchCity: string;
  courierName: string;
  trackingNumber: string;
  trackingUrl: string;
  markAsShipped: boolean;
  saveCityToProduct: boolean;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [internalFilter, setInternalFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('6352273970');

  // Local editable drafts per expanded order & per product-city bucket
  const [statusDrafts, setStatusDrafts] = useState<Record<string, StatusDraft>>({});
  const [cityDrafts, setCityDrafts] = useState<Record<string, CityTrackingDraft>>({});

  const initDraftsForOrders = (list: OrderData[]) => {
    const nextStatus: Record<string, StatusDraft> = {};
    const nextCity: Record<string, CityTrackingDraft> = {};

    for (const ord of list) {
      nextStatus[ord.id] = {
        orderStatus: ord.orderStatus || 'CONFIRMED',
        paymentStatus: ord.paymentStatus || 'PENDING',
        customerNote: ord.customerNote || '',
        internalStatus: ord.internalStatus || 'PENDING_REVIEW',
        internalNote: ord.internalNote || '',
      };

      // Group items by dispatchCity
      const groups = groupItemsByCity(ord.items);
      for (const grp of groups) {
        const key = `${ord.id}::${grp.groupKey}`;
        const firstTracked = grp.items.find((i) => i.trackingNumber);
        nextCity[key] = {
          dispatchCity: grp.cityLabel === 'Unassigned Product City' ? '' : grp.cityLabel,
          courierName: firstTracked?.courierName || ord.courierName || 'Blue Dart',
          trackingNumber: firstTracked?.trackingNumber || ord.awbCode || '',
          trackingUrl: firstTracked?.trackingUrl || '',
          markAsShipped: ord.orderStatus !== 'DELIVERED' && ord.orderStatus !== 'CANCELLED',
          saveCityToProduct: true,
        };
      }
    }

    setStatusDrafts(nextStatus);
    setCityDrafts(nextCity);
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        internalStatus: internalFilter,
      });
      const res = await fetch(`/api/admin/orders?${params.toString()}`);
      const data = await res.json();
      if (data.orders) {
        setOrders(data.orders);
        initDraftsForOrders(data.orders);
      }
    } catch {
      setErrorMsg('Failed to fetch orders from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.ownerWhatsappNumber) {
          setOwnerPhone(d.settings.ownerWhatsappNumber);
        }
      })
      .catch(() => {});
  }, [statusFilter, internalFilter]);

  const handleAction = async (action: 'retry-shiprocket' | 'resend-whatsapp', orderId: string) => {
    setActionLoading(`${action}-${orderId}`);
    setFeedback('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, orderId }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback(data.message || 'Action executed successfully.');
        fetchOrders();
      } else {
        setErrorMsg(data.error || 'Action failed');
      }
    } catch {
      setErrorMsg('Network error executing action');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSaveStatusProgress = async (orderId: string) => {
    const draft = statusDrafts[orderId];
    if (!draft) return;

    setActionLoading(`status-${orderId}`);
    setFeedback('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-status',
          orderId,
          orderStatus: draft.orderStatus,
          paymentStatus: draft.paymentStatus,
          customerNote: draft.customerNote,
          internalStatus: draft.internalStatus,
          internalNote: draft.internalNote,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback(data.message || 'Order status and progress saved.');
        fetchOrders();
      } else {
        setErrorMsg(data.error || 'Failed to update status');
      }
    } catch {
      setErrorMsg('Network error updating order progress');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSaveCityTracking = async (orderId: string, groupKey: string, itemIds: string[]) => {
    const draftKey = `${orderId}::${groupKey}`;
    const draft = cityDrafts[draftKey];
    if (!draft) return;

    if (!draft.dispatchCity.trim()) {
      setErrorMsg('Please enter or choose the Product Dispatch City before saving tracking.');
      return;
    }
    if (!draft.trackingNumber.trim()) {
      setErrorMsg('Please enter a Tracking Number / AWB code.');
      return;
    }

    setActionLoading(`tracking-${draftKey}`);
    setFeedback('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-city-tracking',
          orderId,
          itemIds,
          dispatchCity: draft.dispatchCity.trim(),
          courierName: draft.courierName,
          trackingNumber: draft.trackingNumber.trim(),
          trackingUrl: draft.trackingUrl.trim(),
          markAsShipped: draft.markAsShipped,
          saveCityToProduct: draft.saveCityToProduct,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback(data.message || 'Tracking number assigned for product city.');
        fetchOrders();
      } else {
        setErrorMsg(data.error || 'Failed to save city tracking');
      }
    } catch {
      setErrorMsg('Network error saving city tracking');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8">
      <datalist id="admin-hub-cities">
        {PRODUCT_HUB_CITIES.map((city) => (
          <option key={city} value={city} />
        ))}
      </datalist>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.25em] uppercase text-[#9A7B1C]">
            Fulfillment, Progress &amp; City Logistics
          </span>
          <h1 className="font-serif text-3xl font-semibold text-stone-900">
            Orders &amp; Shipments ({orders.length})
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage customer &amp; internal progress stages, assign shipment tracking by product city, and monitor WhatsApp / Shiprocket sync.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 self-start lg:self-auto">
          {/* Customer Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border border-stone-200 shadow-sm text-[11px] font-medium">
            {['ALL', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                  statusFilter === st
                    ? 'bg-stone-900 text-white font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {st.replace(/_/g, ' ')}
              </button>
            ))}
          </div>

          {/* Internal Status Filter */}
          <select
            value={internalFilter}
            onChange={(e) => setInternalFilter(e.target.value)}
            className="text-xs py-2 px-3 rounded-xl border border-stone-200 bg-white font-medium text-stone-700 focus:outline-none focus:border-[#D4AF37]"
            title="Filter by internal progress status"
          >
            <option value="ALL">All Internal Stages</option>
            {INTERNAL_PROGRESS_STATUSES.map((st) => (
              <option key={st.value} value={st.value}>
                Internal: {st.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2 shadow-sm">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Orders List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-xs text-stone-400 border border-stone-200">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-xs text-stone-500 border border-stone-200">
            No orders match the selected customer/internal status filter.
          </div>
        ) : (
          orders.map((ord) => {
            const isExpanded = expandedOrderId === ord.id;
            const customerMeta = getCustomerStatusMeta(ord.orderStatus);
            const internalMeta = getInternalStatusMeta(ord.internalStatus);
            const draft = statusDrafts[ord.id];
            const cityGroups = groupItemsByCity(ord.items);
            const historyEntries = parseStatusHistory(ord.statusHistory);

            return (
              <div
                key={ord.id}
                className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
              >
                {/* Main Order Row Header */}
                <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="font-mono text-base font-bold text-stone-900">
                        {ord.orderNumber}
                      </span>
                      <div className="text-[11px] text-stone-500">
                        {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>

                    <div className="hidden sm:block pl-4 border-l border-stone-200">
                      <div className="text-xs font-semibold text-stone-900">{ord.customerName}</div>
                      <div className="text-[11px] text-stone-500">
                        {ord.customerPhone} • {ord.city}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Amount */}
                    <div className="text-right mr-1">
                      <div className="text-sm font-bold text-stone-900">
                        ₹{ord.totalAmount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-stone-500 uppercase">
                        {ord.paymentMethod} • {ord.paymentStatus}
                      </div>
                    </div>

                    {/* Customer Status Badge */}
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border uppercase tracking-wider ${customerMeta.colorClass}`}
                      title="Customer-visible status"
                    >
                      Customer: {customerMeta.label}
                    </span>

                    {/* Internal Progress Badge */}
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border ${internalMeta.colorClass}`}
                      title="Internal team workflow status"
                    >
                      <Lock className="w-2.5 h-2.5" />
                      Internal: {internalMeta.label}
                    </span>

                    {/* Tracking / Shiprocket Badge */}
                    <div>
                      {ord.awbCode ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200">
                          <Truck className="w-3 h-3 text-emerald-600" />
                          AWB: {ord.awbCode}
                        </span>
                      ) : ord.shiprocketOrderId ? (
                        <span
                          className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-200"
                          title={ord.shiprocketError || 'Shiprocket order registered. AWB pending.'}
                        >
                          <Truck className="w-3 h-3 text-amber-600" />
                          SR #{ord.shiprocketOrderId}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-stone-100 text-stone-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-stone-200">
                          Tracking Pending
                        </span>
                      )}
                    </div>

                    {/* WhatsApp Status Badge */}
                    <div>
                      {ord.whatsappSent ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200">
                          <MessageSquare className="w-3 h-3 text-emerald-600" />
                          WhatsApp Sent
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-rose-200">
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                          WhatsApp Skipped
                        </span>
                      )}
                    </div>

                    {/* Expand Button */}
                    <button
                      type="button"
                      onClick={() => setExpandedOrderId(isExpanded ? null : ord.id)}
                      className="p-2 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100 border border-stone-200 transition-colors"
                      aria-label="Expand order details"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <div className="p-6 bg-stone-50/70 border-t border-stone-100 space-y-6 text-xs">
                    {/* 1. Customer & Internal Progress Management Panel */}
                    {draft && (
                      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
                          <h4 className="font-serif text-base font-bold text-stone-900 flex items-center gap-2">
                            <ClipboardCheck className="w-4 h-4 text-[#D4AF37]" />
                            Customer &amp; Internal Progress Management
                          </h4>
                          <button
                            type="button"
                            onClick={() => handleSaveStatusProgress(ord.id)}
                            disabled={actionLoading === `status-${ord.id}`}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-stone-900 hover:bg-[#9A7B1C] text-white text-xs font-semibold rounded-xl transition-colors disabled:opacity-50"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>
                              {actionLoading === `status-${ord.id}` ? 'Saving...' : 'Save Progress & Status'}
                            </span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                          {/* Left: Customer-Facing Progress */}
                          <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200/80 space-y-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A7B1C] block">
                              Customer-Visible Progress (Shown on Account &amp; Track Order)
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                  Customer Order Status
                                </label>
                                <select
                                  value={draft.orderStatus}
                                  onChange={(e) =>
                                    setStatusDrafts((prev) => ({
                                      ...prev,
                                      [ord.id]: { ...draft, orderStatus: e.target.value },
                                    }))
                                  }
                                  className="w-full text-xs py-2 px-3 rounded-lg border border-stone-300 bg-white font-semibold"
                                >
                                  {CUSTOMER_ORDER_STATUSES.map((s) => (
                                    <option key={s.value} value={s.value}>
                                      {s.label} ({s.value})
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                  Payment Status
                                </label>
                                <select
                                  value={draft.paymentStatus}
                                  onChange={(e) =>
                                    setStatusDrafts((prev) => ({
                                      ...prev,
                                      [ord.id]: { ...draft, paymentStatus: e.target.value },
                                    }))
                                  }
                                  className="w-full text-xs py-2 px-3 rounded-lg border border-stone-300 bg-white font-semibold"
                                >
                                  <option value="PENDING">PENDING</option>
                                  <option value="PAID">PAID</option>
                                  <option value="FAILED">FAILED</option>
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                Customer Status Note / Message (Optional)
                              </label>
                              <input
                                type="text"
                                placeholder="e.g. Quality check passed; being packed for courier pickup"
                                value={draft.customerNote}
                                onChange={(e) =>
                                  setStatusDrafts((prev) => ({
                                    ...prev,
                                    [ord.id]: { ...draft, customerNote: e.target.value },
                                  }))
                                }
                                className="w-full text-xs py-2 px-3 rounded-lg border border-stone-300 bg-white"
                              />
                            </div>
                          </div>

                          {/* Right: Internal Team Workflow Progress */}
                          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                              <Lock className="w-3 h-3 text-stone-500" />
                              Internal Team Progress (Admin Only — Hidden from Customer)
                            </span>
                            <div>
                              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                Internal Fulfillment Stage
                              </label>
                              <select
                                value={draft.internalStatus}
                                onChange={(e) =>
                                  setStatusDrafts((prev) => ({
                                    ...prev,
                                    [ord.id]: { ...draft, internalStatus: e.target.value },
                                  }))
                                }
                                className="w-full text-xs py-2 px-3 rounded-lg border border-stone-300 bg-white font-semibold"
                              >
                                {INTERNAL_PROGRESS_STATUSES.map((s) => (
                                  <option key={s.value} value={s.value}>
                                    {s.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                Internal Team Notes / Remarks
                              </label>
                              <input
                                type="text"
                                placeholder="e.g. Verified stock with Ahmedabad vendor; dispatch via Blue Dart"
                                value={draft.internalNote}
                                onChange={(e) =>
                                  setStatusDrafts((prev) => ({
                                    ...prev,
                                    [ord.id]: { ...draft, internalNote: e.target.value },
                                  }))
                                }
                                className="w-full text-xs py-2 px-3 rounded-lg border border-stone-300 bg-white"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Compact Timeline */}
                        {historyEntries.length > 0 && (
                          <div className="pt-2 border-t border-stone-100 space-y-1.5">
                            <span className="text-[10.5px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Recent Progress Log
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {historyEntries.slice(0, 6).map((h, i) => (
                                <div
                                  key={i}
                                  className="text-[11px] px-2.5 py-1 rounded-lg bg-stone-50 border border-stone-200 text-stone-700"
                                >
                                  <span
                                    className={`font-bold mr-1.5 ${
                                      h.scope === 'INTERNAL'
                                        ? 'text-stone-600'
                                        : h.scope === 'SHIPMENT'
                                          ? 'text-emerald-700'
                                          : 'text-[#9A7B1C]'
                                    }`}
                                  >
                                    [{h.scope}]
                                  </span>
                                  <span className="font-semibold">{h.status}</span>
                                  {h.city ? ` (${h.city})` : ''}
                                  {h.note ? `: ${h.note}` : ''}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 2. Product-City Shipment Tracking Manager */}
                    <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4 shadow-sm">
                      <div className="border-b border-stone-100 pb-3">
                        <h4 className="font-serif text-base font-bold text-stone-900 flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#D4AF37]" />
                          Shipment Tracking Manager (By Product City)
                        </h4>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          Assign or update tracking numbers per product origin / dispatch city. Ideal when items ship from Jaipur, Ahmedabad, Surat, or regional hubs.
                        </p>
                      </div>

                      <div className="space-y-3">
                        {cityGroups.map((grp) => {
                          const draftKey = `${ord.id}::${grp.groupKey}`;
                          const cDraft = cityDrafts[draftKey];
                          if (!cDraft) return null;

                          return (
                            <div
                              key={grp.groupKey}
                              className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="font-semibold text-stone-900 text-xs flex items-center gap-1.5">
                                  <Truck className="w-3.5 h-3.5 text-[#D4AF37]" />
                                  <span>
                                    Product City Group:{' '}
                                    <span className="text-[#9A7B1C]">{grp.cityLabel}</span>
                                  </span>
                                  <span className="text-stone-400 font-normal">
                                    ({grp.items.length} item{grp.items.length > 1 ? 's' : ''}:{' '}
                                    {grp.items.map((i) => i.sku).join(', ')})
                                  </span>
                                </div>

                                {grp.items[0]?.trackingNumber && (
                                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold">
                                    Active Tracking: {grp.items[0].trackingNumber}
                                  </span>
                                )}
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                <div>
                                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                    Product Dispatch City *
                                  </label>
                                  <input
                                    type="text"
                                    list="admin-hub-cities"
                                    placeholder="e.g. Ahmedabad, Jaipur, Surat"
                                    value={cDraft.dispatchCity}
                                    onChange={(e) =>
                                      setCityDrafts((prev) => ({
                                        ...prev,
                                        [draftKey]: { ...cDraft, dispatchCity: e.target.value },
                                      }))
                                    }
                                    className="w-full text-xs py-2 px-3 rounded-lg border border-stone-300 bg-white font-medium"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                    Courier Partner
                                  </label>
                                  <select
                                    value={cDraft.courierName}
                                    onChange={(e) =>
                                      setCityDrafts((prev) => ({
                                        ...prev,
                                        [draftKey]: { ...cDraft, courierName: e.target.value },
                                      }))
                                    }
                                    className="w-full text-xs py-2 px-3 rounded-lg border border-stone-300 bg-white"
                                  >
                                    {COURIER_PARTNERS.map((cp) => (
                                      <option key={cp} value={cp}>
                                        {cp}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                    Tracking Number / AWB *
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="e.g. BD784512963IN"
                                    value={cDraft.trackingNumber}
                                    onChange={(e) =>
                                      setCityDrafts((prev) => ({
                                        ...prev,
                                        [draftKey]: { ...cDraft, trackingNumber: e.target.value },
                                      }))
                                    }
                                    className="w-full text-xs py-2 px-3 rounded-lg border border-stone-300 bg-white font-mono font-semibold"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                                    Tracking URL (Auto if blank)
                                  </label>
                                  <input
                                    type="url"
                                    placeholder="Auto-generated from courier"
                                    value={cDraft.trackingUrl}
                                    onChange={(e) =>
                                      setCityDrafts((prev) => ({
                                        ...prev,
                                        [draftKey]: { ...cDraft, trackingUrl: e.target.value },
                                      }))
                                    }
                                    className="w-full text-xs py-2 px-3 rounded-lg border border-stone-300 bg-white"
                                  />
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                <div className="flex flex-wrap items-center gap-4 text-[11px] text-stone-700">
                                  <label className="flex items-center gap-1.5 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={cDraft.markAsShipped}
                                      onChange={(e) =>
                                        setCityDrafts((prev) => ({
                                          ...prev,
                                          [draftKey]: { ...cDraft, markAsShipped: e.target.checked },
                                        }))
                                      }
                                      className="rounded text-[#D4AF37]"
                                    />
                                    <span>Mark order as <strong>SHIPPED</strong> &amp; internal <strong>DISPATCHED</strong></span>
                                  </label>

                                  <label className="flex items-center gap-1.5 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={cDraft.saveCityToProduct}
                                      onChange={(e) =>
                                        setCityDrafts((prev) => ({
                                          ...prev,
                                          [draftKey]: { ...cDraft, saveCityToProduct: e.target.checked },
                                        }))
                                      }
                                      className="rounded text-[#D4AF37]"
                                    />
                                    <span>Save city to Product catalog</span>
                                  </label>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSaveCityTracking(
                                      ord.id,
                                      grp.groupKey,
                                      grp.items.map((i) => i.id)
                                    )
                                  }
                                  disabled={actionLoading === `tracking-${draftKey}`}
                                  className="px-4 py-2 bg-[#D4AF37] hover:bg-[#B38F24] text-stone-950 font-bold text-xs rounded-xl transition-colors shadow-sm disabled:opacity-50"
                                >
                                  {actionLoading === `tracking-${draftKey}`
                                    ? 'Saving...'
                                    : 'Save City Tracking'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3. Customer Address, Shiprocket Details & Automation Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Customer Details */}
                      <div className="space-y-1.5">
                        <h4 className="font-semibold text-stone-900 uppercase tracking-wider text-[11px]">
                          Customer &amp; Delivery Address
                        </h4>
                        <p className="text-stone-800 font-medium">{ord.customerName}</p>
                        <p className="text-stone-600">{ord.customerPhone}</p>
                        <p className="text-stone-600">{ord.customerEmail}</p>
                        <p className="text-stone-700 pt-1">
                          {ord.shippingAddress}, {ord.city}, {ord.state} - {ord.pincode}
                        </p>
                      </div>

                      {/* Logistics Info */}
                      <div className="space-y-1.5">
                        <h4 className="font-semibold text-stone-900 uppercase tracking-wider text-[11px]">
                          Primary Shipment Details
                        </h4>
                        <p className="text-stone-600">
                          Shiprocket Order ID: <strong>{ord.shiprocketOrderId || 'None'}</strong>
                        </p>
                        <p className="text-stone-600">
                          Shipment ID: <strong>{ord.shipmentId || 'None'}</strong>
                        </p>
                        <p className="text-stone-600">
                          Primary AWB / Tracking: <strong>{ord.awbCode || 'Unassigned'}</strong>
                        </p>
                        <p className="text-stone-600">
                          Courier: <strong>{ord.courierName || 'Blue Dart Express Secured'}</strong>
                        </p>
                        {ord.trackingUrl && (
                          <a
                            href={ord.trackingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#9A7B1C] font-semibold hover:underline"
                          >
                            Open Tracking Link <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {ord.shiprocketError && (
                          <p className="text-rose-600 text-[11px] font-medium">
                            Error: {ord.shiprocketError}
                          </p>
                        )}
                      </div>

                      {/* Integration Actions */}
                      <div className="space-y-2">
                        <h4 className="font-semibold text-stone-900 uppercase tracking-wider text-[11px]">
                          Automation Actions
                        </h4>
                        <div className="space-y-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleAction('retry-shiprocket', ord.id)}
                            disabled={actionLoading === `retry-shiprocket-${ord.id}`}
                            className="w-full py-2 px-3 bg-stone-900 hover:bg-[#9A7B1C] text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Retry Shiprocket Order</span>
                          </button>

                          <a
                            href={generateCustomerUpdateWhatsAppLink(ord.customerPhone, {
                              orderNumber: ord.orderNumber,
                              customerName: ord.customerName,
                              awbCode: ord.awbCode,
                              courierName: ord.courierName,
                              trackingUrl: ord.trackingUrl,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2 px-3 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-colors shadow-sm text-xs"
                          >
                            <MessageSquare className="w-3.5 h-3.5 fill-current" />
                            <span>WhatsApp to Customer</span>
                          </a>

                          <a
                            href={generateOrderWhatsAppLink(ownerPhone, {
                              orderNumber: ord.orderNumber,
                              customerName: ord.customerName,
                              customerPhone: ord.customerPhone,
                              totalAmount: ord.totalAmount,
                              paymentMethod: ord.paymentMethod,
                              shippingAddress: ord.shippingAddress,
                              city: ord.city,
                              state: ord.state,
                              pincode: ord.pincode,
                              items: ord.items,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors border border-stone-200 text-xs"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Open in Owner WhatsApp</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleAction('resend-whatsapp', ord.id)}
                            disabled={actionLoading === `resend-whatsapp-${ord.id}`}
                            className="w-full py-1.5 px-3 bg-stone-800 hover:bg-stone-900 text-stone-300 text-[11px] rounded-lg font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Trigger Auto-API Alert</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 4. Ordered Items List with City & Tracking Pill */}
                    <div className="pt-3 border-t border-stone-200">
                      <h4 className="font-semibold text-stone-900 uppercase tracking-wider text-[11px] mb-3">
                        Included Jewellery Items ({ord.items.length})
                      </h4>
                      <div className="divide-y divide-stone-200/60 bg-white rounded-xl border border-stone-200 p-2">
                        {ord.items.map((it) => (
                          <div key={it.id} className="py-2.5 px-3 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={it.image || FALLBACK_JEWELLERY_IMAGE}
                                alt={it.name}
                                className="w-10 h-10 object-cover rounded-lg border border-stone-200"
                                onError={handleImageError}
                              />
                              <div>
                                <span className="font-medium text-stone-900">{it.name}</span>
                                <span className="text-[11px] text-stone-500 block">
                                  SKU: {it.sku} {it.purity ? `• ${it.purity} ${it.metal}` : ''}
                                  {it.dispatchCity ? ` • Product City: ${it.dispatchCity}` : ''}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-right">
                              {it.trackingNumber && (
                                <span className="text-[10.5px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                                  {it.courierName || 'Courier'}: {it.trackingNumber}
                                </span>
                              )}
                              <div>
                                <span className="text-stone-500">Qty: {it.quantity} × </span>
                                <span className="font-semibold text-stone-900">
                                  ₹{it.price.toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function groupItemsByCity(items: OrderItem[]) {
  const map = new Map<string, { groupKey: string; cityLabel: string; items: OrderItem[] }>();
  for (const item of items) {
    const clean = item.dispatchCity?.trim();
    const key = clean ? clean.toLowerCase() : '__unassigned__';
    const label = clean || 'Unassigned Product City';
    if (!map.has(key)) {
      map.set(key, { groupKey: key, cityLabel: label, items: [] });
    }
    map.get(key)!.items.push(item);
  }
  return Array.from(map.values());
}
