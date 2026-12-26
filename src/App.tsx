/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  BillingOrder,
  CurrencyCode,
  GeneratedReceipt,
} from './types/billing';
import {
  buildGeneratedReceipt,
  calculateTotals,
  createInitialOrder,
  loadPreferredCurrency,
  loadSavedReceipts,
  parsePositiveNumber,
  savePreferredCurrency,
  saveReceipts,
} from './utils/billing';
import { ActiveView, Header } from './components/Header';
import { BillingForm } from './components/BillingForm';
import { LiveSummaryPanel } from './components/LiveSummaryPanel';
import { CreamReceiptView } from './components/CreamReceiptView';
import { SavedReceiptsView } from './components/SavedReceiptsView';

export default function App() {
  const [order, setOrder] = useState<BillingOrder>(() =>
    createInitialOrder(loadPreferredCurrency())
  );
  const [activeView, setActiveView] = useState<ActiveView>('builder');
  const [activeReceipt, setActiveReceipt] = useState<GeneratedReceipt | null>(
    null
  );
  const [savedReceipts, setSavedReceipts] = useState<GeneratedReceipt[]>(() =>
    loadSavedReceipts()
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const totals = useMemo(() => calculateTotals(order), [order]);

  const handleOrderChange = (
    updater: (prev: BillingOrder) => BillingOrder
  ) => {
    setOrder(updater);
    if (validationError) setValidationError(null);
  };

  const handleCurrencyChange = (currency: CurrencyCode) => {
    savePreferredCurrency(currency);
    setOrder((prev) => ({ ...prev, currency }));
  };

  const handleProceed = () => {
    if (!order.customerName.trim()) {
      setValidationError('Please enter the customer name before proceeding.');
      return;
    }

    const hasValidItem = order.items.some(
      (item) =>
        item.name.trim().length > 0 &&
        parsePositiveNumber(item.price) > 0 &&
        parsePositiveNumber(item.quantity) > 0
    );

    if (!hasValidItem) {
      setValidationError(
        'Please add at least one item with a name, price, and quantity greater than zero.'
      );
      return;
    }

    if (!order.deliveryDate) {
      setValidationError('Please select a date of delivery.');
      return;
    }

    setValidationError(null);
    const receipt = buildGeneratedReceipt(order, savedReceipts.length);
    setActiveReceipt(receipt);

    const updated = [receipt, ...savedReceipts].slice(0, 50);
    setSavedReceipts(updated);
    saveReceipts(updated);

    setActiveView('receipt');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewBill = () => {
    setOrder(createInitialOrder(order.currency));
    setValidationError(null);
    setActiveView('builder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSavedReceipt = (receipt: GeneratedReceipt) => {
    setActiveReceipt(receipt);
    setActiveView('receipt');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSavedReceipt = (id: string) => {
    const updated = savedReceipts.filter((r) => r.id !== id);
    setSavedReceipts(updated);
    saveReceipts(updated);
    if (activeReceipt?.id === id) {
      setActiveReceipt(null);
      if (activeView === 'receipt') setActiveView('history');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F3EFE9] text-[#2B2320]">
        <Header
          activeView={activeView}
          savedCount={savedReceipts.length}
          hasActiveReceipt={activeReceipt !== null}
          onNavigate={setActiveView}
          onNewBill={handleNewBill}
        />

        <main className="mx-auto max-w-[1240px] px-5 py-8 sm:px-6 sm:py-10">
          {activeView === 'builder' && (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
              <BillingForm
                order={order}
                totals={totals}
                validationError={validationError}
                onChange={handleOrderChange}
                onCurrencyChange={handleCurrencyChange}
                onProceed={handleProceed}
              />

              <LiveSummaryPanel order={order} totals={totals} />
            </div>
          )}

          {activeView === 'receipt' && activeReceipt && (
            <CreamReceiptView
              receipt={activeReceipt}
              onEditOrder={() => {
                setActiveView('builder');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNewBill={handleNewBill}
            />
          )}

          {activeView === 'history' && (
            <SavedReceiptsView
              receipts={savedReceipts}
              onOpenReceipt={handleOpenSavedReceipt}
              onDeleteReceipt={handleDeleteSavedReceipt}
              onStartNew={handleNewBill}
            />
          )}
        </main>
      </div>
    </MotionConfig>
  );
}
