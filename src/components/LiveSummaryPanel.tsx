import React from 'react';
import { BillingOrder, CalculatedTotals } from '../types/billing';
import {
  BAKERY_NAME,
  BAKERY_SUBTITLE,
  OFFICIAL_LOGO_URL,
  formatDisplayDate,
  formatMoney,
  getTodayIso,
  parsePositiveNumber,
} from '../utils/billing';

interface LiveSummaryPanelProps {
  order: BillingOrder;
  totals: CalculatedTotals;
}

export const LiveSummaryPanel: React.FC<LiveSummaryPanelProps> = ({
  order,
  totals,
}) => {
  const filledItems = order.items.filter((i) => i.name.trim().length > 0);
  const remainingPreview =
    order.paymentStatus === 'unpaid'
      ? order.remainingManuallyEdited
        ? Math.min(parsePositiveNumber(order.remainingAmount), totals.grandTotal)
        : totals.grandTotal
      : 0;

  return (
    <aside className="lg:sticky lg:top-24">
      {/* Compact Cream Preview Sheet */}
      <div className="cream-paper rounded-lg border border-[#D8C9AD] p-6 shadow-[0_8px_28px_-14px_rgba(43,35,32,0.18)]">
        <div className="border border-[#E3D7BF] p-5">
          <div className="flex flex-col items-center text-center">
            <div className="rounded-full bg-[#FFFCF5] p-1 shadow-[0_5px_18px_-5px_rgba(74,21,39,0.2)] ring-1 ring-[#C9AE7C]/70">
              <img
                src={OFFICIAL_LOGO_URL}
                alt={`${BAKERY_NAME} logo`}
                referrerPolicy="no-referrer"
                className="h-24 w-24 rounded-full object-contain"
              />
            </div>
            <p className="font-display mt-3 text-2xl font-semibold text-[#4A3548]">
              {BAKERY_NAME}
            </p>
            <p className="font-display text-xs tracking-[0.04em] text-[#8C6E41]">
              {BAKERY_SUBTITLE}
            </p>
          </div>

          <div className="my-4 h-px bg-[#DFD2B8]" />

          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="truncate font-medium text-[#2B2320]">
              {order.customerName.trim() || 'Customer name pending'}
            </span>
            <span className="shrink-0 font-mono text-[11px] text-[#695E57] tabular-nums">
              {formatDisplayDate(getTodayIso())}
            </span>
          </div>

          <div className="my-4 space-y-2 border-y border-dashed border-[#DFD2B8] py-3.5 text-xs">
            {filledItems.length === 0 ? (
              <p className="py-2 text-center italic text-[#8A7D72]">
                Items you add will appear here live.
              </p>
            ) : (
              filledItems.map((item) => {
                const qty = parsePositiveNumber(item.quantity);
                const price = parsePositiveNumber(item.price);
                return (
                  <div
                    key={item.id}
                    className="flex items-baseline justify-between gap-3"
                  >
                    <span className="truncate text-[#2B2320]">
                      {item.name}
                      <span className="ml-1.5 font-mono text-[11px] text-[#695E57] tabular-nums">
                        ×{qty}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[#2B2320] tabular-nums">
                      {formatMoney(price * qty, order.currency)}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          {/* Breakdown */}
          {totals.hasExtras && (
            <div className="mb-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#5E5149]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(totals.subtotal, order.currency)}
                </span>
              </div>
              {order.enableDiscount && (
                <div className="flex justify-between text-[#2C6040]">
                  <span>
                    Discount
                    {order.discountMode === 'percent'
                      ? ` (${order.discountValue || 0}%)`
                      : ''}
                  </span>
                  <span className="font-mono tabular-nums">
                    - {formatMoney(totals.discountAmount, order.currency)}
                  </span>
                </div>
              )}
              {order.enableGst && (
                <div className="flex justify-between text-[#5E5149]">
                  <span>GST ({order.gstRate || 0}%)</span>
                  <span className="font-mono tabular-nums">
                    {formatMoney(totals.gstAmount, order.currency)}
                  </span>
                </div>
              )}
              {order.enableDelivery && (
                <div className="flex justify-between text-[#5E5149]">
                  <span>Delivery</span>
                  <span className="font-mono tabular-nums">
                    {formatMoney(totals.deliveryAmount, order.currency)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Grand Total */}
          <div className="flex items-baseline justify-between bg-[#F2E8D2] px-3 py-2.5">
            <span className="font-display text-base font-semibold text-[#4A3548]">
              Grand Total
            </span>
            <span className="font-mono text-base font-semibold text-[#2B2320] tabular-nums">
              {formatMoney(totals.grandTotal, order.currency)}
            </span>
          </div>

          <div className="mt-4 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#5E5149]">Payment Status</span>
              <span
                className={`font-medium ${
                  order.paymentStatus === 'paid'
                    ? 'text-[#2C6040]'
                    : 'text-[#8E382E]'
                }`}
              >
                {order.paymentStatus === 'paid' ? 'Paid' : 'Not Paid'}
              </span>
            </div>
            {order.paymentStatus === 'unpaid' && (
              <div className="flex justify-between">
                <span className="text-[#5E5149]">Remaining</span>
                <span className="font-mono font-medium text-[#8E382E] tabular-nums">
                  {formatMoney(remainingPreview, order.currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#5E5149]">Delivery Date</span>
              <span className="font-mono text-[#2B2320] tabular-nums">
                {formatDisplayDate(order.deliveryDate)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
