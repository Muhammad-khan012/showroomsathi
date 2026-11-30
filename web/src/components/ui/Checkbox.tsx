import * as React from 'react';

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className = '', label, error, ...props }, ref) => (
    <div className="flex items-center gap-2">
      <input
        ref={ref}
        type="checkbox"
        className={`w-4 h-4 rounded border-gray-300 text-[#1E3A8A] focus:ring-[#1E3A8A] focus:ring-2 transition-colors ${
          error ? 'border-[#DC2626]' : ''
        } ${className}`}
        {...props}
      />
      {label && <label className="text-sm text-[#0F172A] cursor-pointer">{label}</label>}
      {error && <span className="text-[#DC2626] text-xs">{error}</span>}
    </div>
  )
);

Checkbox.displayName = 'Checkbox';
