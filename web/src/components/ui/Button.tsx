import * as React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'success' | 'danger' | 'link';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', isLoading, fullWidth, disabled, children, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';

    const variants: Record<string, string> = {
      primary: 'bg-[#1E3A8A] text-white hover:bg-[#1E40AF] focus:ring-[#1E3A8A]/30 dark:bg-[#1E3A8A] dark:hover:bg-[#1E40AF]',
      outline: 'border border-gray-300 text-[#0F172A] hover:bg-gray-100 focus:ring-[#1E3A8A]/30 dark:border-[#334155] dark:text-[#F8FAFC] dark:hover:bg-[#334155]',
      ghost: 'text-gray-600 hover:bg-gray-100 hover:text-[#0F172A] focus:ring-[#1E3A8A]/30 dark:text-[#F8FAFC] dark:hover:bg-[#334155] dark:hover:text-[#F8FAFC]',
      success: 'bg-[#16A34A] text-white hover:bg-[#159A43] focus:ring-[#16A34A]/30',
      danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] focus:ring-[#DC2626]/30',
      link: 'text-[#1E3A8A] hover:underline focus:ring-none dark:text-[#60A5FA]',
    };

    const sizes: Record<string, string> = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2.5 text-sm',
      lg: 'px-6 py-3 text-base',
    };

    return (
      <button
        ref={ref}
        className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
