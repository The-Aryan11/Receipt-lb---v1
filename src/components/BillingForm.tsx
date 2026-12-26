import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import {
  BillingOrder,
  CalculatedTotals,
  CurrencyCode,
  DiscountMode,
  OrderItem,
  PaymentStatus,
} from '../types/billing';
import {
  CURRENCY_META,
  createEmptyItem,
  formatMoney,
  parsePositiveNumber,
} from '../utils/billing';
import { ToggleSwitch } from './ToggleSwitch';

interface BillingFormProps {
  order: BillingOrder;
  totals: CalculatedTotals;
  validationError: string | null;
  onChange: (updater: (prev: BillingOrder) => BillingOrder) => void;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onProceed: () => void;
}

const GST_PRESETS = ['5', '12', '18'];

export const BillingForm: React.FC<BillingFormProps> = ({
  order,
  totals,
  validationError,
  onChange,
  onCurrencyChange,
  onProceed,
}) => {
  const symbol = CURRENCY_META[order.currency].symbol;

  const updateItem = (id: string, patch: Partial<OrderItem>) => {
    onChange((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const addItem = () => {
    onChange((prev) => ({
      ...prev,
      items: [...prev.items, createEmptyItem()],
    }));
  };

  const removeItem = (id: string) => {
    onChange((prev) => {
      if (prev.items.length === 1) {
        return { ...prev, items: [createEmptyItem()] };
      }
      return { ...prev, items: prev.items.filter((i) => i.id !== id) };
    });
  };

  const setDiscountMode = (mode: DiscountMode) => {
    onChange((prev) => ({ ...prev, discountMode: mode }));
  };

  const setPaymentStatus = (status: PaymentStatus) => {
    onChange((prev) => ({
      ...prev,
      paymentStatus: status,
      remainingManuallyEdited: status === 'paid' ? false : prev.remainingManuallyEdited,
      remainingAmount:
        status === 'unpaid' && !prev.remainingManuallyEdited
          ? String(totals.grandTotal.toFixed(2))
          : prev.remainingAmount,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onProceed();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-[#E2DBD0] bg-white p-6 shadow-[0_1px_2px_rgba(43,35,32,0.04)] sm:p-8"
      noValidate
    >
      {/* Top Intro & Currency */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EDE7DC] pb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#2B2320] sm:text-[34px]">
            Create Customer Bill
          </h1>
          <p className="mt-1 text-sm text-[#695E57]">
            Enter order details and switch on any optional charges before generating the receipt.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="currency-select"
            className="text-xs font-medium text-[#695E57]"
          >
            Currency
          </label>
          <select
            id="currency-select"
            value={order.currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="cursor-pointer rounded-md border border-[#DED7CC] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-medium text-[#2B2320] focus:border-[#3E2F3D] focus:outline-none"
          >
            {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
              <option key={code} value={code}>
                {CURRENCY_META[code].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 1. Customer Name */}
      <section className="border-b border-[#EDE7DC] py-6">
        <label
          htmlFor="customer-name"
          className="block text-sm font-medium text-[#2B2320]"
        >
          Customer Name
        </label>
        <input
          id="customer-name"
          type="text"
          value={order.customerName}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, customerName: e.target.value }))
          }
          placeholder="e.g. Ananya Sharma"
          className="mt-2 h-11 w-full rounded-md border border-[#DED7CC] bg-[#FCFBF9] px-3.5 text-sm text-[#2B2320] placeholder:text-[#A3988F] transition-colors focus:border-[#3E2F3D] focus:bg-white focus:outline-none"
        />
      </section>

      {/* 2. Order Items */}
      <section className="border-b border-[#EDE7DC] py-6">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h2 className="text-sm font-medium text-[#2B2320]">Order Items</h2>
          <span className="text-xs text-[#695E57] tabular-nums">
            {order.items.length} {order.items.length === 1 ? 'line' : 'lines'}
          </span>
        </div>

        {/* Column headers (desktop) */}
        <div className="mb-2 hidden grid-cols-[1fr_112px_84px_100px_36px] gap-3 px-1 text-xs text-[#695E57] sm:grid">
          <span>Item Name</span>
          <span className="text-right">Price ({symbol})</span>
          <span className="text-right">Qty</span>
          <span className="text-right">Amount</span>
          <span />
        </div>

        <div className="space-y-3">
          {order.items.map((item, idx) => {
            const lineAmount =
              parsePositiveNumber(item.price) * parsePositiveNumber(item.quantity);
            return (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-2.5 border-b border-[#F2ECE2] pb-3 last:border-b-0 last:pb-0 sm:grid-cols-[1fr_112px_84px_100px_36px] sm:items-center sm:gap-3 sm:border-b-0 sm:pb-0"
              >
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateItem(item.id, { name: e.target.value })}
                  placeholder={
                    idx === 0
                      ? 'e.g. Belgian Truffle Cake (1 kg)'
                      : 'Add bakery item name'
                  }
                  aria-label={`Item ${idx + 1} name`}
                  className="h-10 w-full rounded-md border border-[#DED7CC] bg-[#FCFBF9] px-3 text-sm text-[#2B2320] placeholder:text-[#A3988F] focus:border-[#3E2F3D] focus:bg-white focus:outline-none"
                />

                <div className="grid grid-cols-[1fr_80px_auto_36px] items-center gap-2 sm:contents">
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs text-[#877B72]">
                      {symbol}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      value={item.price}
                      onChange={(e) => updateItem(item.id, { price: e.target.value })}
                      placeholder="0.00"
                      aria-label={`Item ${idx + 1} price`}
                      className="h-10 w-full rounded-md border border-[#DED7CC] bg-[#FCFBF9] pr-2.5 pl-6 text-right font-mono text-sm text-[#2B2320] placeholder:text-[#A3988F] tabular-nums focus:border-[#3E2F3D] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <input
                    type="number"
                    min="1"
                    step="any"
                    inputMode="decimal"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(item.id, { quantity: e.target.value })
                    }
                    placeholder="1"
                    aria-label={`Item ${idx + 1} quantity`}
                    className="h-10 w-full rounded-md border border-[#DED7CC] bg-[#FCFBF9] px-2.5 text-right font-mono text-sm text-[#2B2320] placeholder:text-[#A3988F] tabular-nums focus:border-[#3E2F3D] focus:bg-white focus:outline-none"
                  />

                  <span className="text-right font-mono text-xs font-medium text-[#2B2320] tabular-nums sm:text-sm">
                    {formatMoney(lineAmount, order.currency)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove item ${idx + 1}`}
                    title="Remove item"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#8A7D74] transition-colors hover:bg-[#F5EDE8] hover:text-[#8E382E]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D8D0C3] bg-transparent px-3.5 py-2 text-xs font-medium text-[#3E2F3D] transition-colors hover:border-[#3E2F3D] hover:bg-[#FAF7F2] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Another Item
        </button>
      </section>

      {/* 3. Optional Additional Switches (Discount, GST, Delivery) */}
      <section className="border-b border-[#EDE7DC] py-6">
        <div className="mb-4">
          <h2 className="text-sm font-medium text-[#2B2320]">
            Additional Options
          </h2>
          <p className="mt-0.5 text-xs text-[#695E57]">
            Turn a switch on to configure and include it on the receipt.
          </p>
        </div>

        <div className="divide-y divide-[#F0EAE0]">
          {/* Discount Toggle */}
          <div className="py-3.5 first:pt-0">
            <ToggleSwitch
              id="toggle-discount"
              label="Discount"
              description={
                order.enableDiscount
                  ? `Applying ${formatMoney(totals.discountAmount, order.currency)} off subtotal`
                  : 'Off — excluded from receipt'
              }
              checked={order.enableDiscount}
              onChange={(checked) =>
                onChange((prev) => ({ ...prev, enableDiscount: checked }))
              }
            />
            <AnimatePresence initial={false}>
              {order.enableDiscount && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="mt-3.5 flex flex-wrap items-center gap-3 pl-0.5"
                >
                  <div className="inline-flex rounded-md bg-[#F2ECE3] p-0.5">
                    <button
                      type="button"
                      onClick={() => setDiscountMode('percent')}
                      className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        order.discountMode === 'percent'
                          ? 'bg-white text-[#2B2320] shadow-xs'
                          : 'text-[#695E57] hover:text-[#2B2320]'
                      }`}
                    >
                      Percentage (%)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiscountMode('fixed')}
                      className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        order.discountMode === 'fixed'
                          ? 'bg-white text-[#2B2320] shadow-xs'
                          : 'text-[#695E57] hover:text-[#2B2320]'
                      }`}
                    >
                      Flat Amount ({symbol})
                    </button>
                  </div>

                  <div className="relative w-36">
                    <input
                      type="number"
                      min="0"
                      max={order.discountMode === 'percent' ? 100 : undefined}
                      step="any"
                      inputMode="decimal"
                      value={order.discountValue}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          discountValue: e.target.value,
                        }))
                      }
                      aria-label="Discount value"
                      className="h-9 w-full rounded-md border border-[#DED7CC] bg-[#FCFBF9] px-3 pr-8 text-right font-mono text-sm text-[#2B2320] tabular-nums focus:border-[#3E2F3D] focus:bg-white focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-[#695E57]">
                      {order.discountMode === 'percent' ? '%' : symbol}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* GST Toggle */}
          <div className="py-3.5">
            <ToggleSwitch
              id="toggle-gst"
              label="GST"
              description={
                order.enableGst
                  ? `Adding ${formatMoney(totals.gstAmount, order.currency)} tax`
                  : 'Off — excluded from receipt'
              }
              checked={order.enableGst}
              onChange={(checked) =>
                onChange((prev) => ({ ...prev, enableGst: checked }))
              }
            />
            <AnimatePresence initial={false}>
              {order.enableGst && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="mt-3.5 flex flex-wrap items-center gap-3 pl-0.5"
                >
                  <div className="inline-flex rounded-md bg-[#F2ECE3] p-0.5">
                    {GST_PRESETS.map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({ ...prev, gstRate: rate }))
                        }
                        className={`cursor-pointer rounded px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                          order.gstRate === rate
                            ? 'bg-white text-[#2B2320] shadow-xs'
                            : 'text-[#695E57] hover:text-[#2B2320]'
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>

                  <div className="relative w-28">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="any"
                      inputMode="decimal"
                      value={order.gstRate}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, gstRate: e.target.value }))
                      }
                      aria-label="Custom GST percentage"
                      className="h-9 w-full rounded-md border border-[#DED7CC] bg-[#FCFBF9] px-3 pr-7 text-right font-mono text-sm text-[#2B2320] tabular-nums focus:border-[#3E2F3D] focus:bg-white focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-[#695E57]">
                      %
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Delivery Charge Toggle */}
          <div className="py-3.5 last:pb-0">
            <ToggleSwitch
              id="toggle-delivery"
              label="Delivery"
              description={
                order.enableDelivery
                  ? `Adding ${formatMoney(totals.deliveryAmount, order.currency)} delivery charge`
                  : 'Off — excluded from receipt'
              }
              checked={order.enableDelivery}
              onChange={(checked) =>
                onChange((prev) => ({ ...prev, enableDelivery: checked }))
              }
            />
            <AnimatePresence initial={false}>
              {order.enableDelivery && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="mt-3.5 flex items-center gap-3 pl-0.5"
                >
                  <label
                    htmlFor="delivery-charge-input"
                    className="text-xs text-[#695E57]"
                  >
                    Delivery Charge
                  </label>
                  <div className="relative w-36">
                    <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs text-[#877B72]">
                      {symbol}
                    </span>
                    <input
                      id="delivery-charge-input"
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      value={order.deliveryCharge}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          deliveryCharge: e.target.value,
                        }))
                      }
                      className="h-9 w-full rounded-md border border-[#DED7CC] bg-[#FCFBF9] pr-3 pl-6 text-right font-mono text-sm text-[#2B2320] tabular-nums focus:border-[#3E2F3D] focus:bg-white focus:outline-none"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 4. Payment Status & Remaining Amount */}
      <section className="border-b border-[#EDE7DC] py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-medium text-[#2B2320]">Payment Status</h2>
            <p className="mt-0.5 text-xs text-[#695E57]">
              Mark whether the full amount has been received.
            </p>
          </div>

          <div className="inline-flex rounded-md bg-[#F2ECE3] p-1">
            <button
              type="button"
              onClick={() => setPaymentStatus('paid')}
              className={`cursor-pointer rounded px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                order.paymentStatus === 'paid'
                  ? 'bg-[#2C6040] text-white shadow-xs'
                  : 'text-[#695E57] hover:text-[#2B2320]'
              }`}
            >
              Paid
            </button>
            <button
              type="button"
              onClick={() => setPaymentStatus('unpaid')}
              className={`cursor-pointer rounded px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                order.paymentStatus === 'unpaid'
                  ? 'bg-[#8E382E] text-white shadow-xs'
                  : 'text-[#695E57] hover:text-[#2B2320]'
              }`}
            >
              Not Paid
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {order.paymentStatus === 'unpaid' && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-md bg-[#FAF5F2] p-4"
            >
              <div>
                <label
                  htmlFor="remaining-amount"
                  className="block text-xs font-medium text-[#5A2C26]"
                >
                  Remaining Amount to be Paid
                </label>
                <p className="mt-0.5 text-xs text-[#7D6661]">
                  Defaults to the grand total, or adjust if an advance was paid.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="relative w-40">
                  <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs text-[#7D6661]">
                    {symbol}
                  </span>
                  <input
                    id="remaining-amount"
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={
                      order.remainingManuallyEdited
                        ? order.remainingAmount
                        : totals.grandTotal.toFixed(2)
                    }
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        remainingAmount: e.target.value,
                        remainingManuallyEdited: true,
                      }))
                    }
                    className="h-10 w-full rounded-md border border-[#DFC9C4] bg-white pr-3 pl-6 text-right font-mono text-sm font-medium text-[#8E382E] tabular-nums focus:border-[#8E382E] focus:outline-none"
                  />
                </div>
                {order.remainingManuallyEdited && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        remainingAmount: totals.grandTotal.toFixed(2),
                        remainingManuallyEdited: false,
                      }))
                    }
                    className="cursor-pointer text-xs text-[#695E57] underline underline-offset-2 hover:text-[#2B2320] whitespace-nowrap shrink-0"
                  >
                    Full total
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 5. Date of Delivery */}
      <section className="py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <label
              htmlFor="delivery-date"
              className="block text-sm font-medium text-[#2B2320]"
            >
              Date of Delivery
            </label>
            <p className="mt-0.5 text-xs text-[#695E57]">
              Shown at the bottom of the customer receipt.
            </p>
          </div>
          <input
            id="delivery-date"
            type="date"
            value={order.deliveryDate}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, deliveryDate: e.target.value }))
            }
            className="h-10 cursor-pointer rounded-md border border-[#DED7CC] bg-[#FCFBF9] px-3 font-mono text-sm text-[#2B2320] tabular-nums focus:border-[#3E2F3D] focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {/* Validation feedback */}
      {validationError && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-[#E5C4BF] bg-[#FAF0EE] px-4 py-2.5 text-xs font-medium text-[#8E382E]"
        >
          {validationError}
        </div>
      )}

      {/* Proceed CTA */}
      <div className="pt-2">
        <button
          type="submit"
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#3E2F3D] px-6 text-sm font-medium text-[#FAF3E3] transition-colors hover:bg-[#2F232E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E2F3D] focus-visible:ring-offset-2"
        >
          <span>Proceed</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
};
