
"use client";
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

export function HealthTab({ data, isLoading }: { data: any[] | null, isLoading: boolean }) {

    const healthStats = React.useMemo(() => {
        if (!data) return null;
        
        const nodesWithHealth = data.filter(d => d.healthScore != null);
        if (nodesWithHealth.length === 0) return {
            avg: 0, distribution: [], top10Healthiest: [], bottom10Healthiest: []
        };
        
        const avg = nodesWithHealth.reduce((acc, n) => acc + n.healthScore, 0) / nodesWithHealth.length;
        
        const buckets = [
            { name: 'Poor (0-60)', range: [0, 60], fill: 'hsl(var(--destructive))' },
            { name: 'Good (61-85)', range: [61, 85], fill: 'hsl(var(--chart-1))' },
            { name: 'Excellent (86-100)', range: [86, 100], fill: 'hsl(var(--chart-2))' },
        ];
        
        const distribution = buckets.map(bucket => {
            const count = nodesWithHealth.filter(n => n.healthScore >= bucket.range[0] && n.healthScore <= bucket.range[1]).length;
            return { name: bucket.name, count, fill: bucket.fill };
        });

        const sortedByHealth = [...nodesWithHealth].sort((a,b) => b.healthScore - a.healthScore);
        const top10Healthiest = sortedByHealth.slice(0, 10);
        const bottom10Healthiest = sortedByHealth.slice(-10).reverse();

        return { avg, distribution, top10Healthiest, bottom10Healthiest };
    }, [data]);

    const isStatsLoading = isLoading || !healthStats;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Health Score Distribution</CardTitle>
                        <CardDescription>Distribution of pNode health scores across the network.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isStatsLoading ? (
                            <Skeleton className="h-[300px] w-full" />
                        ) : (
                            <ChartContainer config={{}} className="h-[300px] w-full">
                                <ResponsiveContainer>
                                    <BarChart data={healthStats.distribution}>
                                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                                        <Bar dataKey="count" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        )}
                    </CardContent>
                </Card>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <NodeListCard title="Top 10 Healthiest Nodes" nodes={healthStats?.top10Healthiest} metric="healthScore" unit="" isLoading={isStatsLoading}/>
                    <NodeListCard title="Bottom 10 Healthiest Nodes" nodes={healthStats?.bottom10Healthiest} metric="healthScore" unit="" isLoading={isStatsLoading}/>
                </div>
            </div>
            <div className="lg:col-span-1">
                 <Card>
                    <CardHeader>
                        <CardTitle>Health Stats</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <StatItem label="Average Health Score" value={healthStats?.avg.toFixed(1)} isLoading={isStatsLoading} />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

const StatItem = ({ label, value, isLoading }: { label: string, value?: string|number, isLoading: boolean }) => (
    <div className="flex justify-between items-baseline">
        <p className="text-muted-foreground">{label}</p>
        {isLoading ? <Skeleton className="h-6 w-24" /> : <p className="text-lg font-bold">{value}</p>}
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
                    {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}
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
