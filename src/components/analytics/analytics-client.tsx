
"use client";

import * as React from 'react';
import useSWR from 'swr';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { AlertTriangle, Download } from 'lucide-react';
import { Button } from '../ui/button';
import { OverviewTab } from './overview-tab';
import { VersionsTab } from './versions-tab';
import { RegionsTab } from './regions-tab';
import { LatencyTab } from './latency-tab';
import { HealthTab } from './health-tab';

import type { PNode } from '@/lib/types';
import type { PNodeMetrics } from '@/lib/pnodeHealth';

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface AnalyticsClientProps {
  initialNodes: PNode[];
  initialHealthData: PNodeMetrics[];
  hasInitialError: boolean;
}

export function AnalyticsClient({ initialNodes, initialHealthData, hasInitialError }: AnalyticsClientProps) {
  const { data: nodes, error: nodesError } = useSWR<PNode[]>('/api/nodes', fetcher, {
    fallbackData: initialNodes,
    refreshInterval: 30000, // 30 seconds
  });

  const { data: healthData, error: healthError } = useSWR<PNodeMetrics[]>('/api/health', fetcher, {
    fallbackData: initialHealthData,
    refreshInterval: 5000, // 5 seconds
  });
  
  const isError = hasInitialError || nodesError || healthError;
  const isLoading = (!nodes && !nodesError) || (!healthData && !healthError);

  const analyticsData = React.useMemo(() => {
    if (!nodes || !healthData) return null;

    const combinedData = nodes.map(node => {
      const health = healthData.find(h => h.id === node.id);
      return {
        ...node,
        ...health,
      };
    });

    return combinedData;
  }, [nodes, healthData]);

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load analytics data. Please try refreshing the page.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Network Analytics</h1>
          <p className="text-muted-foreground">Deep dive into the performance and distribution of pNodes.</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Analytics Report
        </Button>
      </header>
      
      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="versions">Versions</TabsTrigger>
          <TabsTrigger value="regions">Regions</TabsTrigger>
          <TabsTrigger value="latency">Latency</TabsTrigger>
          <TabsTrigger value="health">Health</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="mt-6">
          <OverviewTab data={analyticsData} isLoading={isLoading} />
        </TabsContent>
        <TabsContent value="versions" className="mt-6">
          <VersionsTab data={analyticsData} isLoading={isLoading} />
        </TabsContent>
        <TabsContent value="regions" className="mt-6">
          <RegionsTab data={analyticsData} isLoading={isLoading} />
        </TabsContent>
        <TabsContent value="latency" className="mt-6">
          <LatencyTab data={analyticsData} isLoading={isLoading} />
        </TabsContent>
        <TabsContent value="health" className="mt-6">
          <HealthTab data={analyticsData} isLoading={isLoading} />
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
