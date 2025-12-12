
"use client";

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import type { PNode } from '@/lib/types';
import type { PNodeMetrics } from '@/lib/pnodeHealth';

// Dynamically import the client component and disable SSR
const AnalyticsClient = dynamic(() => import('@/components/analytics/analytics-client').then(mod => mod.AnalyticsClient), {
  ssr: false,
  loading: () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-10 w-48" />
      </div>
      <Skeleton className="h-10 w-full" />
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    </div>
  ),
});

interface AnalyticsLoaderProps {
  initialNodes: PNode[];
  initialHealthData: PNodeMetrics[];
  hasInitialError: boolean;
}

export function AnalyticsLoader({ initialNodes, initialHealthData, hasInitialError }: AnalyticsLoaderProps) {
  return (
     <AnalyticsClient 
      initialNodes={initialNodes}
      initialHealthData={initialHealthData}
      hasInitialError={hasInitialError}
    />
  );
}
