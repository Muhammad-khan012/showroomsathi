import * as React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export const Card = ({ children, header, footer, className = '', ...props }: CardProps) => (
  <div className={`bg-white border border-gray-200 rounded-xl shadow-sm dark:bg-[#1E293B] dark:border-[#334155] ${className}`} {...props}>
    {header && <div className="px-6 py-4 border-b border-gray-100 dark:border-[#334155]">{header}</div>}
    <div className="px-6 py-4">{children}</div>
    {footer && <div className="px-6 py-4 border-t border-gray-100 dark:border-[#334155]">{footer}</div>}
  </div>
);

export default Card;
