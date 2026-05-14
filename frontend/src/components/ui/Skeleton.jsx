import React from 'react';

export function Skeleton({ className = '' }) {
  return (
    <div className={`skeleton-shimmer rounded ${className}`} />
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card-premium p-6">
      <div className="flex items-center gap-4">
        <Skeleton className="w-12 h-12 rounded-xl" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-3 w-20 rounded" />
          <Skeleton className="h-7 w-16 rounded" />
        </div>
      </div>
    </div>
  );
}

export default Skeleton;