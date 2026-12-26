export type CurrencyCode = 'INR' | 'USD' | 'GBP' | 'EUR';

export type DiscountMode = 'percent' | 'fixed';

export type PaymentStatus = 'paid' | 'unpaid';

export interface OrderItem {
  id: string;
  name: string;
  price: string;
  quantity: string;
}

export interface BillingOrder {
  customerName: string;
  currency: CurrencyCode;
  items: OrderItem[];
  enableDiscount: boolean;
  discountMode: DiscountMode;
  discountValue: string;
  enableGst: boolean;
  gstRate: string;
  enableDelivery: boolean;
  deliveryCharge: string;
  paymentStatus: PaymentStatus;
  remainingAmount: string;
  remainingManuallyEdited: boolean;
  deliveryDate: string;
}

export interface ReceiptItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface CalculatedTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  gstAmount: number;
  deliveryAmount: number;
  grandTotal: number;
  hasExtras: boolean;
}

export interface GeneratedReceipt {
  id: string;
  receiptNumber: string;
  issuedDateIso: string; // today's date in YYYY-MM-DD
  issuedDateDisplay: string;
  customerName: string;
  currency: CurrencyCode;
  items: ReceiptItem[];
  enableDiscount: boolean;
  discountMode: DiscountMode;
  discountValue: number;
  enableGst: boolean;
  gstRate: number;
  enableDelivery: boolean;
  deliveryCharge: number;
  totals: CalculatedTotals;
  paymentStatus: PaymentStatus;
  remainingAmount: number;
  deliveryDateIso: string;
  deliveryDateDisplay: string;
  createdAt: number;
}
