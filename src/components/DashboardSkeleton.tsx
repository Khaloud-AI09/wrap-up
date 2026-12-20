import React from 'react';

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 animate-pulse">
      {/* Hero Weather Skeleton */}
      <div className="glass-card rounded-3xl p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <div className="h-6 w-36 rounded-full bg-slate-900/10" />
          <div className="h-6 w-28 rounded-full bg-slate-900/10" />
        </div>
        <div className="mt-6 h-16 w-40 rounded-2xl bg-slate-900/10" />
        <div className="mt-3 h-4 w-52 rounded-lg bg-slate-900/10" />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 rounded-2xl bg-white/50" />
          ))}
        </div>
      </div>

      {/* Layer-O-Meter Skeleton */}
      <div className="glass-card rounded-3xl p-6 lg:col-span-7">
        <div className="flex items-center justify-between">
          <div className="h-6 w-48 rounded-full bg-slate-900/10" />
          <div className="h-6 w-32 rounded-full bg-slate-900/10" />
        </div>
        <div className="mt-5 h-4 w-full rounded-full bg-slate-900/10" />
        <div className="mt-5 h-16 w-full rounded-2xl bg-white/50" />
        <div className="mt-4 space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-2xl bg-white/50" />
          ))}
        </div>
      </div>

      {/* 24-Hour Curve Skeleton */}
      <div className="glass-card rounded-3xl p-6 lg:col-span-7">
        <div className="h-6 w-56 rounded-full bg-slate-900/10" />
        <div className="mt-5 h-56 w-full rounded-2xl bg-white/50" />
      </div>

      {/* Alerts Skeleton */}
      <div className="glass-card rounded-3xl p-6 lg:col-span-5">
        <div className="h-6 w-44 rounded-full bg-slate-900/10" />
        <div className="mt-5 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-white/50" />
          ))}
        </div>
      </div>
    </div>
  );
};
