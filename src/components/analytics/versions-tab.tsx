
"use client";
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { Pie, PieChart, ResponsiveContainer } from "recharts";

export function VersionsTab({ data, isLoading }: { data: any[] | null, isLoading: boolean }) {

    const versionDistribution = React.useMemo(() => {
        if (!data) return [];
        
        const counts = data.reduce((acc, node) => {
            const version = node.version || 'Unknown';
            acc[version] = (acc[version] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const chartColors = [
            'hsl(var(--chart-1))',
            'hsl(var(--chart-2))',
            'hsl(var(--chart-3))',
            'hsl(var(--chart-4))',
            'hsl(var(--chart-5))',
        ];

        return Object.entries(counts)
            .map(([name, value], i) => ({ 
                name, 
                value, 
                fill: chartColors[i % chartColors.length] 
            }))
            .sort((a, b) => b.value - a.value);
    }, [data]);

    const chartConfig = React.useMemo(() => {
        return versionDistribution.reduce((acc, version) => {
            acc[version.name] = { label: version.name, color: version.fill };
            return acc;
        }, {} as any);
    }, [versionDistribution]);


    return (
        <Card>
            <CardHeader>
                <CardTitle>Version Distribution</CardTitle>
                <CardDescription>Distribution of pNode software versions across the network.</CardDescription>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <Skeleton className="h-[400px] w-full" />
                ) : (
                    <ChartContainer config={chartConfig} className="h-[400px] w-full">
                        <ResponsiveContainer>
                            <PieChart>
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Pie data={versionDistribution} dataKey="value" nameKey="name" outerRadius={120} innerRadius={80} paddingAngle={2} />
                                <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>
    );
}
