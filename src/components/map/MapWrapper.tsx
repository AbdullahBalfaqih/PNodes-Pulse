"use client";

import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import type { PNode } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

// Dynamically import the Map component with SSR disabled.
const Map = dynamic(() => import('./map').then(mod => mod.Map), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

interface MapWrapperProps {
  nodes: PNode[];
}

// Memoize the wrapper to prevent it from re-rendering, which would cause the map to re-initialize.
export const MapWrapper = React.memo(function MapWrapper({ nodes }: MapWrapperProps) {
  if (nodes.length === 0) {
     return (
        <div className="h-full w-full flex items-center justify-center bg-muted">
            <p className="text-muted-foreground">No nodes with location data to display.</p>
        </div>
     );
  }
  return (
      <Suspense fallback={<Skeleton className="h-full w-full" />}>
        <Map nodes={nodes} />
      </Suspense>
  );
});
