import * as React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  placeholder?: string;
  options: { value: string; label: string }[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', label, error, placeholder, options, id: selectIdProp, ...props }, ref) => {
    const generatedId = React.useId();
    const selectId = selectIdProp || `ss-select-${generatedId.replace(/:/g, '-')}`;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-[#0F172A] mb-1.5 dark:text-[#F8FAFC]">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            className={`block w-full rounded-xl border bg-white px-3.5 py-2.5 text-[#0F172A] placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A] disabled:bg-gray-100 disabled:pointer-events-none appearance-none pr-10 dark:bg-[#1E293B] dark:border-[#334155] dark:text-[#F8FAFC] dark:disabled:bg-gray-800 ${
              error ? 'border-[#DC2626]' : 'border-gray-300'
            } ${className}`}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
        {error && (
          <p className="text-[#DC2626] text-xs mt-1 font-medium">{error}</p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
