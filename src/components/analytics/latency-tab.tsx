
"use client";
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

export function LatencyTab({ data, isLoading }: { data: any[] | null, isLoading: boolean }) {

    const latencyStats = React.useMemo(() => {
        if (!data) return null;
        
        const onlineNodes = data.filter(d => d.reachable && d.latencyMs != null);
        if (onlineNodes.length === 0) return {
            avg: 0, min: 0, max: 0, distribution: [], top5Slowest: [], top5Fastest: []
        };
        
        const latencies = onlineNodes.map(n => n.latencyMs);
        const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length;
        const min = Math.min(...latencies);
        const max = Math.max(...latencies);
        
        // Latency distribution for histogram
        const buckets = [50, 100, 150, 200, 300, 500, Infinity];
        const distribution = buckets.map((bucket, i) => {
            const lowerBound = i === 0 ? 0 : buckets[i-1];
            const count = onlineNodes.filter(n => n.latencyMs > lowerBound && n.latencyMs <= bucket).length;
            const name = i === buckets.length - 1 ? `> ${lowerBound}ms` : `${lowerBound}-${bucket}ms`;
            return { name, count };
        });

        const sortedByLatency = [...onlineNodes].sort((a,b) => a.latencyMs - b.latencyMs);
        const top5Fastest = sortedByLatency.slice(0, 5);
        const top5Slowest = sortedByLatency.slice(-5).reverse();

        return { avg, min, max, distribution, top5Slowest, top5Fastest };
    }, [data]);

    const isStatsLoading = isLoading || !latencyStats;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Latency Distribution</CardTitle>
                        <CardDescription>Distribution of pNode latencies from our health poller.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isStatsLoading ? (
                            <Skeleton className="h-[300px] w-full" />
                        ) : (
                            <ChartContainer config={{}} className="h-[300px] w-full">
                                <ResponsiveContainer>
                                    <BarChart data={latencyStats.distribution}>
                                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                                        <Bar dataKey="count" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        )}
                    </CardContent>
                </Card>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <NodeListCard title="Top 5 Slowest Nodes" nodes={latencyStats?.top5Slowest} metric="latencyMs" unit="ms" isLoading={isStatsLoading}/>
                    <NodeListCard title="Top 5 Fastest Nodes" nodes={latencyStats?.top5Fastest} metric="latencyMs" unit="ms" isLoading={isStatsLoading}/>
                </div>
            </div>
            <div className="lg:col-span-1 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Latency Stats</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <StatItem label="Average Latency" value={latencyStats?.avg.toFixed(0)} unit="ms" isLoading={isStatsLoading} />
                        <StatItem label="Minimum Latency" value={latencyStats?.min} unit="ms" isLoading={isStatsLoading} />
                        <StatItem label="Maximum Latency" value={latencyStats?.max} unit="ms" isLoading={isStatsLoading} />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

const StatItem = ({ label, value, unit, isLoading }: { label: string, value?: string|number, unit: string, isLoading: boolean }) => (
    <div className="flex justify-between items-baseline">
        <p className="text-muted-foreground">{label}</p>
        {isLoading ? <Skeleton className="h-6 w-24" /> : <p className="text-lg font-bold">{value} <span className="text-sm font-normal text-muted-foreground">{unit}</span></p>}
    </div>
);

const NodeListCard = ({ title, nodes, metric, unit, isLoading }: { title: string, nodes?: any[], metric: string, unit: string, isLoading: boolean }) => (
    <Card>
        <CardHeader>
            <CardTitle className="text-base">{title}</CardTitle>
        </CardHeader>
        <CardContent>
            {isLoading ? (
                <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}
                </div>
            ) : (
                <ul className="space-y-2 text-sm">
                    {nodes?.map(node => (
                        <li key={node.id} className="flex justify-between">
                            <span className="font-mono text-xs truncate pr-4">{node.name}</span>
                            <span className="font-semibold">{node[metric]} {unit}</span>
                        </li>
                    ))}
                </ul>
            )}
        </CardContent>
    </Card>
);

