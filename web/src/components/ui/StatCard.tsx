import * as React from 'react';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: React.ReactNode;
  color?: 'blue' | 'green' | 'amber' | 'red';
  skeleton?: boolean;
}

export const StatCard = ({
  title,
  value,
  subtitle,
  trend,
  trendValue,
  icon,
  color = 'blue',
  skeleton = false,
}: StatCardProps) => {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    green: 'bg-green-50 text-green-600 border-green-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    red: 'bg-red-50 text-red-600 border-red-100',
  };

  const trendIcons: Record<string, React.ReactNode> = {
    up: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>,
    down: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17l5-5m0 0l-5-5m5 5H6" /></svg>,
    neutral: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12h18" /></svg>,
  };

  if (skeleton) {
    return (
      <div className="card p-5 animate-pulse">
        <div className="flex items-center justify-between mb-2">
          <div className="w-8 h-8 rounded-xl bg-gray-200" />
          <div className="w-24 h-5 bg-gray-200 rounded" />
        </div>
        <div className="h-4 w-3/4 bg-gray-200 rounded mb-2" />
        <div className="h-8 w-1/2 bg-gray-200 rounded" />
      </div>
    );
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {icon || (
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
              {trendIcons[trend || 'neutral']}
            </div>
          )}
        </div>
        {trend && trendValue && (
          <div className={`flex items-center gap-1 text-sm ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-500'}`}>
            {trendIcons[trend]} <span>{trendValue}</span>
          </div>
        )}
      </div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-2xl font-bold text-[#0F172A]">{value}</span>
      </div>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
};

export default StatCard;
