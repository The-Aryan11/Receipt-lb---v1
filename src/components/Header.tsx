import React from 'react';

export type ActiveView = 'builder' | 'receipt' | 'history';

interface HeaderProps {
  activeView: ActiveView;
  savedCount: number;
  hasActiveReceipt: boolean;
  onNavigate: (view: ActiveView) => void;
  onNewBill: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  savedCount,
  hasActiveReceipt,
  onNavigate,
  onNewBill,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2DBD0] bg-[#F3EFE9]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line display wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('builder')}
          className="font-display cursor-pointer text-[22px] font-semibold tracking-[0.01em] text-[#3E2F3D] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E2F3D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EFE9]"
        >
          Lavenshine Blossom
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden items-center gap-7 text-sm md:flex">
          <button
            type="button"
            onClick={() => onNavigate('builder')}
            className={`relative cursor-pointer py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'builder'
                ? 'font-medium text-[#2B2320] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#3E2F3D]'
                : 'text-[#695E57] hover:text-[#2B2320]'
            }`}
          >
            Order Builder
          </button>

          {hasActiveReceipt && (
            <button
              type="button"
              onClick={() => onNavigate('receipt')}
              className={`relative cursor-pointer py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'receipt'
                  ? 'font-medium text-[#2B2320] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#3E2F3D]'
                  : 'text-[#695E57] hover:text-[#2B2320]'
              }`}
            >
              Receipt Preview
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className={`relative cursor-pointer py-1 transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'history'
                ? 'font-medium text-[#2B2320] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#3E2F3D]'
                : 'text-[#695E57] hover:text-[#2B2320]'
            }`}
          >
            Saved Receipts
            {savedCount > 0 && (
              <span className="ml-1.5 text-xs text-[#8C6E41] tabular-nums">
                ({savedCount})
              </span>
            )}
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewBill}
            className="cursor-pointer rounded-md bg-[#3E2F3D] px-4 py-2 text-xs font-medium text-[#FAF3E3] transition-colors hover:bg-[#2F232E] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E2F3D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EFE9]"
          >
            New Bill
          </button>
        </div>
      </div>

      {/* Mobile compact navigation strip */}
      <div className="flex items-center gap-5 overflow-x-auto border-t border-[#E6DFD4] px-6 py-2 text-xs md:hidden">
        <button
          type="button"
          onClick={() => onNavigate('builder')}
          className={`whitespace-nowrap shrink-0 ${
            activeView === 'builder' ? 'font-medium text-[#2B2320]' : 'text-[#695E57]'
          }`}
        >
          Order Builder
        </button>
        {hasActiveReceipt && (
          <button
            type="button"
            onClick={() => onNavigate('receipt')}
            className={`whitespace-nowrap shrink-0 ${
              activeView === 'receipt' ? 'font-medium text-[#2B2320]' : 'text-[#695E57]'
            }`}
          >
            Receipt
          </button>
        )}
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className={`whitespace-nowrap shrink-0 ${
            activeView === 'history' ? 'font-medium text-[#2B2320]' : 'text-[#695E57]'
          }`}
        >
          Saved{savedCount > 0 ? ` (${savedCount})` : ''}
        </button>
      </div>
    </header>
  );
};
