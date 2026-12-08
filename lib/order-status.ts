export const CUSTOMER_ORDER_STATUSES = [
  { value: 'PLACED', label: 'Order Placed', colorClass: 'bg-stone-100 text-stone-800 border-stone-200' },
  { value: 'CONFIRMED', label: 'Confirmed', colorClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  { value: 'PROCESSING', label: 'Crafting / QC', colorClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  { value: 'PACKED', label: 'Packed', colorClass: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { value: 'SHIPPED', label: 'Shipped', colorClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', colorClass: 'bg-teal-50 text-teal-800 border-teal-200' },
  { value: 'DELIVERED', label: 'Delivered', colorClass: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  { value: 'CANCELLED', label: 'Cancelled', colorClass: 'bg-rose-100 text-rose-800 border-rose-200' },
] as const;

export const INTERNAL_PROGRESS_STATUSES = [
  { value: 'PENDING_REVIEW', label: 'Pending Review', colorClass: 'bg-stone-100 text-stone-700 border-stone-200' },
  { value: 'QUALITY_CHECK', label: 'Quality Check', colorClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  { value: 'PACKING', label: 'Packing In Progress', colorClass: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { value: 'READY_FOR_DISPATCH', label: 'Ready for Dispatch', colorClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  { value: 'DISPATCHED', label: 'Dispatched to Courier', colorClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { value: 'ON_HOLD', label: 'On Hold (Internal)', colorClass: 'bg-orange-50 text-orange-800 border-orange-200' },
  { value: 'COMPLETED', label: 'Completed & Closed', colorClass: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  { value: 'RTO_ISSUE', label: 'RTO / Exception', colorClass: 'bg-rose-100 text-rose-800 border-rose-200' },
] as const;

export const COURIER_PARTNERS = [
  'Blue Dart',
  'Delhivery',
  'DTDC',
  'Shiprocket Express',
  'India Post',
  'Xpressbees',
  'Ecom Express',
  'FedEx India',
  'Trackon',
  'Other Courier',
] as const;

export const PRODUCT_HUB_CITIES = [
  'Ahmedabad',
  'Surat',
  'Jaipur',
  'Mumbai',
  'Rajkot',
  'Delhi',
  'Kolkata',
  'Bengaluru',
  'Chennai',
  'Hyderabad',
  'Pune',
] as const;

export interface StatusHistoryEntry {
  timestamp: string;
  scope: 'CUSTOMER' | 'INTERNAL' | 'SHIPMENT';
  status: string;
  note?: string;
  city?: string;
  trackingNumber?: string;
}

const CUSTOMER_STAGE_ORDER: Record<string, number> = {
  PLACED: 1,
  CONFIRMED: 2,
  PROCESSING: 3,
  PACKED: 4,
  SHIPPED: 5,
  OUT_FOR_DELIVERY: 6,
  DELIVERED: 7,
};

export function getCustomerStepIndex(orderStatus?: string | null, hasTracking?: boolean): number {
  const normalized = (orderStatus || 'CONFIRMED').toUpperCase();
  if (normalized === 'CANCELLED') return -1;
  const baseIdx = CUSTOMER_STAGE_ORDER[normalized] || 2;
  if (hasTracking && baseIdx < 5) return 5;
  return baseIdx;
}

export function getCustomerStatusMeta(status?: string | null) {
  const norm = (status || 'CONFIRMED').toUpperCase();
  return (
    CUSTOMER_ORDER_STATUSES.find((s) => s.value === norm) || {
      value: norm,
      label: norm,
      colorClass: 'bg-stone-100 text-stone-800 border-stone-200',
    }
  );
}

export function getInternalStatusMeta(status?: string | null) {
  const norm = (status || 'PENDING_REVIEW').toUpperCase();
  return (
    INTERNAL_PROGRESS_STATUSES.find((s) => s.value === norm) || {
      value: norm,
      label: norm,
      colorClass: 'bg-stone-100 text-stone-700 border-stone-200',
    }
  );
}

export function buildCourierTrackingUrl(courier?: string | null, trackingNumber?: string | null): string | null {
  const pin = (trackingNumber || '').trim();
  if (!pin) return null;
  const c = (courier || '').toLowerCase();
  if (c.includes('blue dart') || c.includes('bluedart')) {
    return `https://www.bluedart.com/tracking?trackFor=0&trackNo=${encodeURIComponent(pin)}`;
  }
  if (c.includes('delhivery')) {
    return `https://www.delhivery.com/track/package/${encodeURIComponent(pin)}`;
  }
  if (c.includes('dtdc')) {
    return `https://www.dtdc.in/tracking.asp?strCnno=${encodeURIComponent(pin)}`;
  }
  if (c.includes('india post')) {
    return `https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx?consignment=${encodeURIComponent(pin)}`;
  }
  if (c.includes('xpressbees')) {
    return `https://www.xpressbees.com/shipment/tracking?awbNo=${encodeURIComponent(pin)}`;
  }
  if (c.includes('shiprocket')) {
    return `https://shiprocket.co/tracking/${encodeURIComponent(pin)}`;
  }
  return `https://www.aftership.com/track/${encodeURIComponent(pin)}`;
}

export function parseStatusHistory(raw?: string | null): StatusHistoryEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendStatusHistory(
  raw: string | null | undefined,
  entries: StatusHistoryEntry[]
): string {
  const existing = parseStatusHistory(raw);
  const combined = [...entries, ...existing].slice(0, 50);
  return JSON.stringify(combined);
}

export function filterCustomerHistory(raw?: string | null): StatusHistoryEntry[] {
  return parseStatusHistory(raw).filter((e) => e.scope !== 'INTERNAL');
}
