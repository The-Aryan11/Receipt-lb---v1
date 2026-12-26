import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Trash2 } from 'lucide-react';
import { GeneratedReceipt } from '../types/billing';
import { formatMoney } from '../utils/billing';

interface SavedReceiptsViewProps {
  receipts: GeneratedReceipt[];
  onOpenReceipt: (receipt: GeneratedReceipt) => void;
  onDeleteReceipt: (id: string) => void;
  onStartNew: () => void;
}

export const SavedReceiptsView: React.FC<SavedReceiptsViewProps> = ({
  receipts,
  onOpenReceipt,
  onDeleteReceipt,
  onStartNew,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="mx-auto max-w-[980px] rounded-lg border border-[#E2DBD0] bg-white p-6 shadow-[0_1px_2px_rgba(43,35,32,0.04)] sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EDE7DC] pb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#2B2320]">
            Saved Receipts
          </h1>
          <p className="mt-1 text-sm text-[#695E57]">
            Previously generated bills saved in this browser for quick re-download.
          </p>
        </div>
        <span className="text-xs text-[#695E57] tabular-nums">
          {receipts.length} {receipts.length === 1 ? 'receipt' : 'receipts'}
        </span>
      </div>

      {receipts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FileText className="h-9 w-9 text-[#C9BDA9]" />
          <h2 className="font-display mt-4 text-2xl font-medium text-[#2B2320]">
            No receipts saved yet
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[#695E57]">
            Once you click Proceed on an order, your generated cream receipt is kept here automatically.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-6 cursor-pointer rounded-md bg-[#3E2F3D] px-5 py-2.5 text-xs font-medium text-[#FAF3E3] transition-colors hover:bg-[#2F232E]"
          >
            Create First Bill
          </button>
        </div>
      ) : (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EDE7DC] text-xs font-medium text-[#695E57]">
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Issued</th>
                <th className="py-3 pr-4">Delivery Date</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Total</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EBE2]">
              {receipts.map((rec) => (
                <tr
                  key={rec.id}
                  className="transition-colors hover:bg-[#FCF9F4]"
                >
                  <td className="py-3.5 pr-4">
                    <button
                      type="button"
                      onClick={() => onOpenReceipt(rec)}
                      className="cursor-pointer font-medium text-[#2B2320] hover:text-[#3E2F3D] hover:underline"
                    >
                      {rec.customerName}
                    </button>
                    <div className="text-xs text-[#695E57]">
                      {rec.items.length}{' '}
                      {rec.items.length === 1 ? 'item' : 'items'}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-[#5E5149] tabular-nums">
                    {rec.issuedDateDisplay}
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-[#5E5149] tabular-nums">
                    {rec.deliveryDateDisplay}
                  </td>
                  <td className="py-3.5 pr-4 text-xs">
                    {rec.paymentStatus === 'paid' ? (
                      <span className="font-medium text-[#2C6040]">Paid</span>
                    ) : (
                      <div>
                        <span className="font-medium text-[#8E382E]">
                          Not Paid
                        </span>
                        <span className="ml-1.5 font-mono text-[11px] text-[#7D6661] tabular-nums">
                          ({formatMoney(rec.remainingAmount, rec.currency)} due)
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 text-right font-mono text-sm font-medium text-[#2B2320] tabular-nums">
                    {formatMoney(rec.totals.grandTotal, rec.currency)}
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenReceipt(rec)}
                        className="cursor-pointer rounded border border-[#DED7CC] px-2.5 py-1 text-xs font-medium text-[#3E2F3D] transition-colors hover:bg-[#FAF6F0]"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReceipt(rec.id)}
                        aria-label={`Delete receipt for ${rec.customerName}`}
                        className="cursor-pointer rounded p-1.5 text-[#8A7D74] transition-colors hover:bg-[#FAF0EE] hover:text-[#8E382E]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
};
