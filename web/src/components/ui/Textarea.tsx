import * as React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  rows?: number;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = '', label, error, rows = 4, ...props }, ref) => (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{label}</label>}
      <textarea
        ref={ref}
        rows={rows}
        className={`block w-full rounded-xl border bg-white px-3.5 py-2.5 text-[#0F172A] placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A] disabled:bg-gray-100 disabled:pointer-events-none ${
          error ? 'border-[#DC2626]' : 'border-gray-300'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-[#DC2626] text-xs mt-1 font-medium">{error}</p>}
    </div>
  )
);

Textarea.displayName = 'Textarea';
