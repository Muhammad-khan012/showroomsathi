import * as React from 'react';

export interface InputProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement> & React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  helper?: string;
  icon?: React.ReactNode;
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'tel' | 'textarea';
}

export const Input = React.forwardRef<HTMLInputElement | HTMLTextAreaElement, InputProps>(
  ({ className = '', label, error, helper, icon, type = 'text', ...props }, ref) => {
    const isTextarea = type === 'textarea';
    const generatedId = React.useId();
    const inputId = props.id || `ss-input-${generatedId.replace(/:/g, '-')}`;

    return (
      <div className="w-full">
        {label && <label htmlFor={inputId} className="block text-sm font-medium text-[#0F172A] mb-1.5 dark:text-[#F8FAFC]">{label}</label>}
        <div className="relative">
          {icon && !isTextarea && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
              {icon}
            </div>
          )}
          {isTextarea ? (
            <textarea
              id={inputId}
              ref={ref as React.ForwardedRef<HTMLTextAreaElement>}
              className={`block w-full rounded-xl border bg-white px-3.5 py-2.5 text-[#0F172A] placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A] disabled:bg-gray-100 disabled:pointer-events-none resize-none dark:bg-[#1E293B] dark:border-[#334155] dark:text-[#F8FAFC] dark:placeholder-gray-500 dark:disabled:bg-gray-800 ${
                error ? 'border-[#DC2626]' : 'border-gray-300'
              } ${className}`}
              {...props}
            />
          ) : (
            <input
              id={inputId}
              ref={ref as React.ForwardedRef<HTMLInputElement>}
              type={type}
              className={`block w-full rounded-xl border bg-white px-3.5 py-2.5 text-[#0F172A] placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A] disabled:bg-gray-100 disabled:pointer-events-none dark:bg-[#1E293B] dark:border-[#334155] dark:text-[#F8FAFC] dark:placeholder-gray-500 dark:disabled:bg-gray-800 ${
                icon ? 'pl-10' : ''
              } ${error ? 'border-[#DC2626]' : 'border-gray-300'} ${className}`}
              {...props}
            />
          )}
          {error && <p className="text-[#DC2626] text-xs mt-1 font-medium">{error}</p>}
          {helper && !error && <p className="text-gray-500 text-xs mt-1 dark:text-gray-400">{helper}</p>}
        </div>
      </div>
    );
  }
);

Input.displayName = 'Input';
