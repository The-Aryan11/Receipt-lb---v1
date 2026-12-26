import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  id: string;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  id,
}) => {
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="cursor-pointer select-none">
        <span className="block text-sm font-medium text-[#2B2320]">{label}</span>
        {description && (
          <span className="mt-0.5 block text-xs text-[#695E57]">{description}</span>
        )}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E2F3D] focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
          checked ? 'bg-[#3E2F3D]' : 'bg-[#D7CFC4]'
        }`}
      >
        <span
          className={`inline-block h-4.5 w-4.5 rounded-full bg-[#FAF8F4] shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-5.5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};
