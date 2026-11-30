import * as React from 'react';
import { AlertCircle, Bell, LayoutDashboard, ShoppingCart, Users, CreditCard, BarChart3, TrendingUp, CheckCircle2, ShieldAlert } from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  AlertCircle, Bell, LayoutDashboard, ShoppingCart, Users, CreditCard, BarChart3, TrendingUp, CheckCircle2, ShieldAlert,
};

export interface EmptyStateProps {
  title: string;
  subtitle?: string;
  icon?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}

export const EmptyState = ({ title, subtitle, icon: iconName, action, children }: EmptyStateProps) => {
  const Icon = iconMap[iconName] || AlertCircle;

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-6 text-gray-400">
        <Icon className="w-10 h-10" />
      </div>
      <h3 className="text-lg font-semibold text-[#0F172A] mb-2">{title}</h3>
      {subtitle && <p className="text-gray-500 mb-8 max-w-sm mx-auto">{subtitle}</p>}
      {children}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};

export default EmptyState;
