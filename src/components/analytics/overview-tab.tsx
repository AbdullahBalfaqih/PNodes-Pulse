
"use client";
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Server, Globe, GitMerge, Zap, Gauge, Heart, CheckCircle, Wifi, HeartPulse } from "lucide-react";
import { StatCardV2 } from '../dashboard/new-stat-card';

const StatCard = ({ icon: Icon, title, value, isLoading }: { icon: React.ElementType, title: string, value: string | number, isLoading: boolean }) => {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <Skeleton className="h-8 w-3/4" />
                ) : (
                    <div className="text-2xl font-bold">{value}</div>
                )}
            </CardContent>
        </Card>
    );
};

export function OverviewTab({ data, isLoading }: { data: any[] | null, isLoading: boolean }) {
    const stats = React.useMemo(() => {
        if (!data) return null;

        const onlineNodes = data.filter(d => d.reachable === true);
        const latencies = onlineNodes.map(n => n.latencyMs || 0).filter(l => l > 0);
        const avgLatency = latencies.length > 0 ? latencies.reduce((acc, n) => acc + n, 0) / latencies.length : 0;

        const versions = data.reduce((acc, n) => {
            if (n.version) acc[n.version] = (acc[n.version] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        const mostCommonVersion = Object.entries(versions).sort(([, a], [, b]) => b - a)[0]?.[0] || 'N/A';

        const regions = new Set(data.map(n => n.geo?.country_name).filter(Boolean));
        
        const nodesWithHealth = data.filter(n => n.healthScore != null);
        const healthiestNode = nodesWithHealth.length > 0
            ? nodesWithHealth.reduce((max, node) => (node.healthScore > (max?.healthScore || 0) ? node : max))
            : null;

        const nodesWithLatency = onlineNodes.filter(n => n.latencyMs != null);
        const lowestLatencyNode = nodesWithLatency.length > 0
            ? nodesWithLatency.reduce((min, node) => (node.latencyMs < (min?.latencyMs || Infinity) ? node : min))
            : null;

        return {
            total: data.length,
            online: onlineNodes.length,
            offline: data.length - onlineNodes.length,
            avgLatency: avgLatency.toFixed(0),
            mostCommonVersion,
            regionsCount: regions.size,
            healthiestNode,
            lowestLatencyNode
        };
    }, [data]);

    const isStatsLoading = isLoading || !stats;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCardV2 type="total" value={stats?.total ?? '...'} label="Total pNodes" />
            <StatCardV2 type="online" value={stats?.online ?? '...'} label="Online Nodes" />
            <StatCardV2 type="latency" value={`${stats?.avgLatency ?? '...'} ms`} label="Avg. Latency" />
            <StatCardV2 type="versions" value={stats?.mostCommonVersion ?? '...'} label="Most Common Version" />
            <StatCardV2 type="regions" value={stats?.regionsCount ?? '...'} label="Unique Regions" />
            
            {isStatsLoading ? (
                <>
                    <Skeleton className="h-[180px] w-full rounded-2xl" />
                    <Skeleton className="h-[180px] w-full rounded-2xl" />
                    <Skeleton className="h-[180px] w-full rounded-2xl" />
                </>
            ): (
            <>
                <StatCardV2 type="health" value={stats?.healthiestNode?.name ? `${stats.healthiestNode.name.substring(0,12)}...` : '...'} label="Highest Health" subValue={stats?.healthiestNode?.healthScore}/>
                <StatCardV2 type="latency" value={stats?.lowestLatencyNode?.name ? `${stats.lowestLatencyNode.name.substring(0,12)}...` : '...'} label="Lowest Latency" subValue={stats?.lowestLatencyNode?.latencyMs ? `${stats.lowestLatencyNode.latencyMs}ms` : '...'} />
                <StatCardV2
                  type="status"
                  value="Operational"
                  label="Network Status"
                  subValue="All systems running smoothly."
                  subValueColor="text-muted-foreground"
                />
            </>
            )}

        </div>
    );
}
