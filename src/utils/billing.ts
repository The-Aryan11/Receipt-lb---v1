import {
  BillingOrder,
  CalculatedTotals,
  CurrencyCode,
  GeneratedReceipt,
  OrderItem,
  ReceiptItem,
} from '../types/billing';

export const OFFICIAL_LOGO_URL =
  '/assets/aistudio/photo_2026-12-21_01-04-17_6eb731bc.jpg';

export const BAKERY_NAME = 'Lavenshine Blossom';
export const BAKERY_SUBTITLE = 'Artisanal Bakery';
export const BAKERY_TAGLINE = 'Where Artistry Meets Sweet Indulgence';

const STORAGE_KEYS = {
  RECEIPTS: 'lavenshine_blossom_receipts_v1',
  CURRENCY: 'lavenshine_blossom_currency_v1',
};

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; locale: string; label: string }
> = {
  INR: { symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  USD: { symbol: '$', locale: 'en-US', label: 'USD ($)' },
  GBP: { symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
  EUR: { symbol: '€', locale: 'en-IE', label: 'EUR (€)' },
};

export function createEmptyItem(): OrderItem {
  return {
    id: crypto.randomUUID(),
    name: '',
    price: '',
    quantity: '1',
  };
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialOrder(currency: CurrencyCode = 'INR'): BillingOrder {
  return {
    customerName: '',
    currency,
    items: [createEmptyItem()],
    enableDiscount: false,
    discountMode: 'percent',
    discountValue: '10',
    enableGst: false,
    gstRate: '5',
    enableDelivery: false,
    deliveryCharge: '100',
    paymentStatus: 'paid',
    remainingAmount: '',
    remainingManuallyEdited: false,
    deliveryDate: getTodayIso(),
  };
}

export function parsePositiveNumber(value: string): number {
  const num = Number.parseFloat(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return num;
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.INR;
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat(meta.locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
  return `${meta.symbol}${formatted}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function calculateTotals(order: BillingOrder): CalculatedTotals {
  const subtotal = order.items.reduce((sum, item) => {
    const price = parsePositiveNumber(item.price);
    const qty = parsePositiveNumber(item.quantity);
    return sum + price * qty;
  }, 0);

  let discountAmount = 0;
  if (order.enableDiscount) {
    const val = parsePositiveNumber(order.discountValue);
    if (order.discountMode === 'percent') {
      const clampedPct = Math.min(val, 100);
      discountAmount = (subtotal * clampedPct) / 100;
    } else {
      discountAmount = Math.min(val, subtotal);
    }
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);

  let gstAmount = 0;
  if (order.enableGst) {
    const rate = parsePositiveNumber(order.gstRate);
    gstAmount = (taxableAmount * rate) / 100;
  }

  let deliveryAmount = 0;
  if (order.enableDelivery) {
    deliveryAmount = parsePositiveNumber(order.deliveryCharge);
  }

  const grandTotal = Math.max(0, taxableAmount + gstAmount + deliveryAmount);
  const hasExtras =
    order.enableDiscount || order.enableGst || order.enableDelivery;

  return {
    subtotal: round2(subtotal),
    discountAmount: round2(discountAmount),
    taxableAmount: round2(taxableAmount),
    gstAmount: round2(gstAmount),
    deliveryAmount: round2(deliveryAmount),
    grandTotal: round2(grandTotal),
    hasExtras,
  };
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function generateReceiptNumber(existingCount: number): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const seq = String(existingCount + 1).padStart(3, '0');
  return `LB-${y}${m}${d}-${seq}`;
}

export function buildGeneratedReceipt(
  order: BillingOrder,
  existingCount: number
): GeneratedReceipt {
  const validItems: ReceiptItem[] = order.items
    .filter(
      (item) =>
        item.name.trim().length > 0 && parsePositiveNumber(item.quantity) > 0
    )
    .map((item) => {
      const price = round2(parsePositiveNumber(item.price));
      const quantity = parsePositiveNumber(item.quantity);
      return {
        id: item.id,
        name: item.name.trim(),
        price,
        quantity,
        lineTotal: round2(price * quantity),
      };
    });

  const totals = calculateTotals({
    ...order,
    items: validItems.map((i) => ({
      id: i.id,
      name: i.name,
      price: String(i.price),
      quantity: String(i.quantity),
    })),
  });

  const todayIso = getTodayIso();
  const parsedRemaining =
    order.paymentStatus === 'unpaid'
      ? order.remainingManuallyEdited
        ? Math.min(parsePositiveNumber(order.remainingAmount), totals.grandTotal)
        : totals.grandTotal
      : 0;

  return {
    id: crypto.randomUUID(),
    receiptNumber: generateReceiptNumber(existingCount),
    issuedDateIso: todayIso,
    issuedDateDisplay: formatDisplayDate(todayIso),
    customerName: order.customerName.trim(),
    currency: order.currency,
    items: validItems,
    enableDiscount: order.enableDiscount,
    discountMode: order.discountMode,
    discountValue: parsePositiveNumber(order.discountValue),
    enableGst: order.enableGst,
    gstRate: parsePositiveNumber(order.gstRate),
    enableDelivery: order.enableDelivery,
    deliveryCharge: parsePositiveNumber(order.deliveryCharge),
    totals,
    paymentStatus: order.paymentStatus,
    remainingAmount: round2(parsedRemaining),
    deliveryDateIso: order.deliveryDate,
    deliveryDateDisplay: formatDisplayDate(order.deliveryDate),
    createdAt: Date.now(),
  };
}

export function loadSavedReceipts(): GeneratedReceipt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECEIPTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReceipts(receipts: GeneratedReceipt[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify(receipts.slice(0, 50)));
  } catch {
    // ignore storage quota errors
  }
}

export function loadPreferredCurrency(): CurrencyCode {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENCY) as CurrencyCode | null;
    if (raw && raw in CURRENCY_META) return raw;
    return 'INR';
  } catch {
    return 'INR';
  }
}

export function savePreferredCurrency(currency: CurrencyCode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENCY, currency);
  } catch {
    // ignore
  }
}

export function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40) || 'customer';
}
