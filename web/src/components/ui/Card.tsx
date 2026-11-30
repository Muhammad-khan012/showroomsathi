import * as React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export const Card = ({ children, header, footer, className = '', ...props }: CardProps) => (
  <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`} {...props}>
    {header && <div className="px-6 py-4 border-b border-gray-100">{header}</div>}
    <div className="px-6 py-4">{children}</div>
    {footer && <div className="px-6 py-4 border-t border-gray-100">{footer}</div>}
  </div>
);

export default Card;
