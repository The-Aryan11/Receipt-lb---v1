import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Download,
  FileText,
  Image as ImageIcon,
  Printer,
} from 'lucide-react';
import { GeneratedReceipt } from '../types/billing';
import {
  BAKERY_NAME,
  BAKERY_SUBTITLE,
  BAKERY_TAGLINE,
  OFFICIAL_LOGO_URL,
  formatMoney,
} from '../utils/billing';
import {
  downloadReceiptAsImage,
  downloadReceiptAsPdf,
} from '../utils/receiptExporter';

interface CreamReceiptViewProps {
  receipt: GeneratedReceipt;
  onEditOrder: () => void;
  onNewBill: () => void;
}

export const CreamReceiptView: React.FC<CreamReceiptViewProps> = ({
  receipt,
  onEditOrder,
  onNewBill,
}) => {
  const [busyMode, setBusyMode] = useState<'image' | 'pdf' | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2600);
  };

  const handleDownloadImage = async () => {
    try {
      setBusyMode('image');
      await downloadReceiptAsImage(receipt, OFFICIAL_LOGO_URL);
      showNotice('Receipt image (PNG) downloaded');
    } catch {
      showNotice('Could not generate image. Please try again.');
    } finally {
      setBusyMode(null);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setBusyMode('pdf');
      await downloadReceiptAsPdf(receipt, OFFICIAL_LOGO_URL);
      showNotice('Receipt PDF downloaded');
    } catch {
      showNotice('Could not generate PDF. Please try again.');
    } finally {
      setBusyMode(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,640px)_320px] lg:justify-center"
    >
      {/* Cream Receipt Sheet */}
      <div className="print-only-receipt cream-paper mx-auto w-full max-w-[640px] border border-[#D8C9AD] p-5 shadow-[0_18px_48px_-20px_rgba(43,35,32,0.22)] sm:p-7">
        <div className="border border-[#E3D7BF] px-6 py-9 sm:px-11 sm:py-12">
          {/* 1–4. Prominently emphasized centered logo, Name, Subtitle, Tagline */}
          <div className="flex flex-col items-center text-center">
            <div className="rounded-full bg-[#FFFCF5] p-1.5 shadow-[0_10px_28px_-8px_rgba(74,21,39,0.28)] ring-1 ring-[#C9AE7C]/80">
              <img
                src={OFFICIAL_LOGO_URL}
                alt={`${BAKERY_NAME} emblem`}
                referrerPolicy="no-referrer"
                className="h-44 w-44 rounded-full object-contain sm:h-52 sm:w-52"
              />
            </div>
            <h1 className="font-display mt-5 text-4xl font-semibold tracking-[0.01em] text-[#4A3548] sm:text-[44px] sm:leading-[1.08]">
              {BAKERY_NAME}
            </h1>
            <p className="font-display mt-1 text-base font-medium tracking-[0.05em] text-[#8C6E41]">
              {BAKERY_SUBTITLE}
            </p>
            <p className="font-display mt-1.5 text-base italic text-[#5E5149]">
              “{BAKERY_TAGLINE}”
            </p>
          </div>

          {/* Ornamental divider */}
          <div className="my-7 flex items-center gap-4">
            <span className="h-px flex-1 bg-[#D8C9AD]" />
            <span className="h-2 w-2 rotate-45 bg-[#8C6E41]" aria-hidden="true" />
            <span className="h-px flex-1 bg-[#D8C9AD]" />
          </div>

          {/* 5. Customer Name (left) & Today's Date (right corner) */}
          <div className="flex items-end justify-between gap-4 pb-6">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#695E57]">Customer</p>
              <p className="mt-1 truncate text-base font-semibold text-[#2B2320]">
                {receipt.customerName}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[11px] font-medium text-[#695E57]">Date</p>
              <p className="mt-1 font-mono text-sm font-medium text-[#2B2320] tabular-nums">
                {receipt.issuedDateDisplay}
              </p>
            </div>
          </div>

          {/* 6. Items List */}
          <div className="border-t border-[#D8C9AD] pt-3">
            <div className="grid grid-cols-[1fr_48px_84px_92px] gap-2 border-b border-[#E3D7BF] pb-2.5 text-[11px] font-medium text-[#695E57] sm:grid-cols-[1fr_56px_100px_104px]">
              <span>Item</span>
              <span className="text-right">Qty</span>
              <span className="text-right">Price</span>
              <span className="text-right">Amount</span>
            </div>

            <div className="divide-y divide-dashed divide-[#E3D7BF]">
              {receipt.items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[1fr_48px_84px_92px] items-baseline gap-2 py-3.5 text-sm sm:grid-cols-[1fr_56px_100px_104px]"
                >
                  <span className="font-medium text-[#2B2320]">{item.name}</span>
                  <span className="text-right font-mono text-xs text-[#5E5149] tabular-nums sm:text-[13px]">
                    {item.quantity}
                  </span>
                  <span className="text-right font-mono text-xs text-[#5E5149] tabular-nums sm:text-[13px]">
                    {formatMoney(item.price, receipt.currency)}
                  </span>
                  <span className="text-right font-mono text-xs font-medium text-[#2B2320] tabular-nums sm:text-[13px]">
                    {formatMoney(item.lineTotal, receipt.currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 7. Optional Extras (if enabled) + Grand Total */}
          <div className="border-t border-[#D8C9AD] pt-4">
            {receipt.totals.hasExtras && (
              <div className="mb-4 space-y-2.5 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[#5E5149]">Subtotal</span>
                  <span className="font-mono text-[13px] text-[#2B2320] tabular-nums">
                    {formatMoney(receipt.totals.subtotal, receipt.currency)}
                  </span>
                </div>

                {receipt.enableDiscount && (
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[#5E5149]">
                      Discount
                      {receipt.discountMode === 'percent'
                        ? ` (${receipt.discountValue}%)`
                        : ''}
                    </span>
                    <span className="font-mono text-[13px] text-[#2C6040] tabular-nums">
                      - {formatMoney(receipt.totals.discountAmount, receipt.currency)}
                    </span>
                  </div>
                )}

                {receipt.enableGst && (
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[#5E5149]">
                      GST ({receipt.gstRate}%)
                    </span>
                    <span className="font-mono text-[13px] text-[#2B2320] tabular-nums">
                      {formatMoney(receipt.totals.gstAmount, receipt.currency)}
                    </span>
                  </div>
                )}

                {receipt.enableDelivery && (
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[#5E5149]">Delivery Charge</span>
                    <span className="font-mono text-[13px] text-[#2B2320] tabular-nums">
                      {formatMoney(receipt.totals.deliveryAmount, receipt.currency)}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-baseline justify-between gap-4 bg-[#F2E8D2] px-4 py-3.5">
              <span className="font-display text-xl font-semibold text-[#4A3548]">
                Grand Total
              </span>
              <span className="font-mono text-lg font-semibold text-[#2B2320] tabular-nums">
                {formatMoney(receipt.totals.grandTotal, receipt.currency)}
              </span>
            </div>
          </div>

          {/* 8. Payment Status */}
          <div className="mt-6 space-y-2.5 border-t border-[#E3D7BF] pt-5 text-sm">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[#5E5149]">Payment Status</span>
              <span
                className={`font-semibold ${
                  receipt.paymentStatus === 'paid'
                    ? 'text-[#2C6040]'
                    : 'text-[#8E382E]'
                }`}
              >
                {receipt.paymentStatus === 'paid' ? 'Paid' : 'Not Paid'}
              </span>
            </div>

            {receipt.paymentStatus === 'unpaid' && (
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[#5E5149]">Remaining Amount to be Paid</span>
                <span className="font-mono text-[14px] font-semibold text-[#8E382E] tabular-nums">
                  {formatMoney(receipt.remainingAmount, receipt.currency)}
                </span>
              </div>
            )}
          </div>

          {/* 9. Date of Delivery */}
          <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-[#E3D7BF] pt-5 text-sm">
            <span className="text-[#5E5149]">Date of Delivery</span>
            <span className="font-mono text-[14px] font-medium text-[#2B2320] tabular-nums">
              {receipt.deliveryDateDisplay}
            </span>
          </div>

          {/* Footer Ornament & Prominent Closing Note */}
          <div className="mt-8 flex items-center gap-4">
            <span className="h-px flex-1 bg-[#D8C9AD]" />
            <span className="h-2 w-2 rotate-45 bg-[#8C6E41]" aria-hidden="true" />
            <span className="h-px flex-1 bg-[#D8C9AD]" />
          </div>
          <div className="mt-5 text-center">
            <p className="font-display text-xl font-semibold text-[#4A3548] sm:text-[23px]">
              Thank you for choosing Lavenshine Blossom
            </p>
            <p className="font-display mt-1.5 text-lg font-medium italic text-[#8C6E41] sm:text-[20px]">
              Happy Ordering
            </p>
          </div>
        </div>
      </div>

      {/* Right Download & Actions Column */}
      <aside className="no-print lg:sticky lg:top-24">
        <div className="rounded-lg border border-[#E2DBD0] bg-white p-6 shadow-[0_1px_2px_rgba(43,35,32,0.04)]">
          <h2 className="font-display text-2xl font-semibold text-[#2B2320]">
            Receipt Ready
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#695E57]">
            Download this receipt as a high-resolution image or PDF to share with{' '}
            <span className="font-medium text-[#2B2320]">
              {receipt.customerName}
            </span>
            .
          </p>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={handleDownloadImage}
              disabled={busyMode !== null}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#3E2F3D] px-4 text-sm font-medium text-[#FAF3E3] transition-colors hover:bg-[#2F232E] disabled:opacity-60"
            >
              {busyMode === 'image' ? (
                <Download className="h-4 w-4 animate-bounce" />
              ) : (
                <ImageIcon className="h-4 w-4" />
              )}
              <span>
                {busyMode === 'image' ? 'Preparing Image…' : 'Download as Image'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={busyMode !== null}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#3E2F3D] bg-white px-4 text-sm font-medium text-[#3E2F3D] transition-colors hover:bg-[#FAF6F0] disabled:opacity-60"
            >
              {busyMode === 'pdf' ? (
                <Download className="h-4 w-4 animate-bounce" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              <span>
                {busyMode === 'pdf' ? 'Preparing PDF…' : 'Download as PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#DED7CC] bg-transparent px-4 text-xs font-medium text-[#5E5149] transition-colors hover:bg-[#FAF8F4] hover:text-[#2B2320]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Receipt</span>
            </button>
          </div>

          {feedback && (
            <div className="mt-4 flex items-center gap-2 rounded-md bg-[#EFF5F0] px-3 py-2 text-xs font-medium text-[#2C6040]">
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          <div className="my-5 h-px bg-[#EDE7DC]" />

          <div className="space-y-2">
            <button
              type="button"
              onClick={onEditOrder}
              className="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-xs font-medium text-[#2B2320] transition-colors hover:bg-[#FAF7F2]"
            >
              <span className="inline-flex items-center gap-2">
                <ArrowLeft className="h-3.5 w-3.5 text-[#695E57]" />
                Edit Order Details
              </span>
            </button>

            <button
              type="button"
              onClick={onNewBill}
              className="flex w-full cursor-pointer items-center justify-center rounded-md px-3 py-2 text-xs font-medium text-[#695E57] underline underline-offset-2 transition-colors hover:text-[#2B2320]"
            >
              Create Another Bill
            </button>
          </div>
        </div>
      </aside>
    </motion.div>
  );
};
