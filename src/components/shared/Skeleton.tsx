import React from 'react';

export const SkeletonLine: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div className={`skeleton-shimmer rounded-lg ${className}`} />
);

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6 animate-fade-in">
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="card-surface p-5 space-y-3">
          <SkeletonLine className="h-3 w-24" />
          <SkeletonLine className="h-7 w-16" />
          <SkeletonLine className="h-2.5 w-20" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="card-surface p-6 space-y-4 lg:col-span-8">
        <div className="flex justify-between">
          <SkeletonLine className="h-8 w-56" />
          <SkeletonLine className="h-8 w-44" />
        </div>
        {[1, 2, 3, 4].map((row) => (
          <SkeletonLine key={row} className="h-14 w-full rounded-xl" />
        ))}
      </div>
      <div className="card-surface p-6 space-y-4 lg:col-span-4">
        <SkeletonLine className="h-5 w-40" />
        <SkeletonLine className="h-24 w-full rounded-xl" />
        <SkeletonLine className="h-24 w-full rounded-xl" />
      </div>
    </div>
  </div>
);

export const ChartSkeleton: React.FC = () => (
  <div className="h-64 w-full rounded-xl border border-slate-100 bg-slate-50/50 p-4 flex flex-col justify-between">
    <div className="flex justify-between">
      <SkeletonLine className="h-3 w-28" />
      <SkeletonLine className="h-3 w-20" />
    </div>
    <div className="flex items-end gap-3 h-40 pt-4">
      {[45, 70, 55, 85, 65, 90, 78, 95].map((h, idx) => (
        <div
          key={idx}
          className="skeleton-shimmer flex-1 rounded-t-md"
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
    <SkeletonLine className="h-2.5 w-full" />
  </div>
);
