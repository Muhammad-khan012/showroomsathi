import * as React from 'react';

export interface BadgeProps extends React.SpanHTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'danger' | 'warning' | 'primary' | 'gray';
  children: React.ReactNode;
}

export const Badge = ({ variant = 'gray', className = '', children, ...props }: BadgeProps) => {
  const variants: Record<string, string> = {
    success: 'bg-green-100 text-green-700',
    danger: 'bg-red-100 text-red-700',
    warning: 'bg-amber-100 text-amber-700',
    primary: 'bg-blue-100 text-blue-700',
    gray: 'bg-gray-100 text-gray-700',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold leading-none ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

export default Badge;
