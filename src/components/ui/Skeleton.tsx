'use client';

import { cn } from '@/lib/utils';

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/60',
        className
      )}
      {...props}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Header Skeleton */}
      <div className="bg-[var(--card-bg)] rounded-2xl border-2 border-[var(--ink-border)] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5 w-full">
          <Skeleton className="w-14 h-16 rounded-2xl shrink-0" />
          <div className="space-y-2.5 w-full max-w-md">
            <Skeleton className="h-4 w-32 rounded-full" />
            <Skeleton className="h-8 w-64 rounded-xl" />
            <Skeleton className="h-4 w-48 rounded-lg" />
          </div>
        </div>
      </div>

      {/* Countdown & Analytics Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Skeleton className="md:col-span-2 h-56 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>

      {/* Section Analytics Skeleton */}
      <Skeleton className="h-64 rounded-2xl" />

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    </div>
  );
}
