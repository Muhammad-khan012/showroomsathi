import * as React from 'react';

export interface PageSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const PageSkeleton = ({ className = '', ...props }: PageSkeletonProps) => {
  return (
    <div className={`min-h-screen bg-surface text-text ${className}`} {...props}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="w-48 h-8 animate-pulse rounded-xl bg-gray-200" />
          <div className="flex gap-2">
            <div className="w-20 h-8 animate-pulse rounded-xl bg-gray-200" />
            <div className="w-16 h-8 animate-pulse rounded-xl bg-gray-200" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="h-32 animate-pulse rounded-xl bg-gray-200" />
          <div className="h-32 animate-pulse rounded-xl bg-gray-200" />
          <div className="h-32 animate-pulse rounded-xl bg-gray-200" />
          <div className="h-32 animate-pulse rounded-xl bg-gray-200" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="h-48 animate-pulse rounded-xl bg-gray-200" />
          </div>
          <div>
            <div className="h-24 animate-pulse rounded-xl bg-gray-200 mb-4" />
            <div className="h-24 animate-pulse rounded-xl bg-gray-200" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageSkeleton;
