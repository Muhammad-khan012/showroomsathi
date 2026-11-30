import * as React from 'react';

export interface SwitchProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ className = '', label, checked = false, onCheckedChange, ...props }, ref) => (
    <div className={`flex items-center gap-3 cursor-pointer ${className}`}>
      <input
        ref={ref}
        type="checkbox"
        role="switch"
        className={`peer sr-only`}
        checked={checked}
        onChange={(e) => onCheckedChange?.(e.target.checked)}
        {...props}
      />
      <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1E3A8A]"></div>
      {label && <label className="text-sm text-[#0F172A]">{label}</label>}
    </div>
  )
);

Switch.displayName = 'Switch';
