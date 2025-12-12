
"use client";

import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { MapWrapper } from "@/components/map/MapWrapper";
import { PNode } from "@/lib/types";
import { PNodeMetrics } from "@/lib/pnodeHealth";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function MapPage() {
  const { data: nodes, error: nodesError } = useSWR<PNode[]>('/api/nodes', fetcher, { refreshInterval: 30000 });
  const { data: healthData, error: healthError } = useSWR<PNodeMetrics[]>('/api/health', fetcher, { refreshInterval: 5000 });

  const combinedNodes = React.useMemo(() => {
    if (!nodes || !healthData) return [];
    
    return nodes.map(node => {
      const health = healthData.find(h => h.id === node.id);
      return {
        ...node,
        ...health,
      };
    });
  }, [nodes, healthData]);

  const isLoading = (!nodes && !nodesError) || (!healthData && !healthError);

  return (
    <div className="h-full w-full">
      {isLoading ? <Skeleton className="h-full w-full" /> : <MapWrapper nodes={combinedNodes} />}
    </div>
  );
}
