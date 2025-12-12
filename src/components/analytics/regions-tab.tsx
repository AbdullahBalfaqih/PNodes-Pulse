
"use client";
import * as React from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

const Map = dynamic(() => import('@/components/map/map').then(mod => mod.Map), {
  ssr: false,
  loading: () => <Skeleton className="h-[400px] w-full" />,
});

export function RegionsTab({ data, isLoading }: { data: any[] | null, isLoading: boolean }) {

    const regionDistribution = React.useMemo(() => {
        if (!data) return [];
        
        const counts = data.reduce((acc, node) => {
            const country = node.geo?.country_name || 'Unknown';
            acc[country] = (acc[country] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(counts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 15); // Top 15 countries
    }, [data]);

    const geoNodes = React.useMemo(() => {
        if (!data) return [];
        return data.filter(node => node.geo?.latitude && node.geo?.longitude);
    }, [data]);
    
    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card className="xl:col-span-2">
                <CardHeader>
                    <CardTitle>Geographic Distribution Map</CardTitle>
                    <CardDescription>Live map of all discovered pNodes across the globe.</CardDescription>
                </CardHeader>
                <CardContent className="h-[450px] p-0">
                    {isLoading ? <Skeleton className="h-full w-full" /> : <Map nodes={geoNodes} />}
                </CardContent>
            </Card>
            <Card className="xl:col-span-2">
                <CardHeader>
                    <CardTitle>Distribution by Country</CardTitle>
                    <CardDescription>Top 15 countries with the most pNodes.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <Skeleton className="h-[400px] w-full" />
                    ) : (
                        <ChartContainer config={{}} className="h-[400px] w-full">
                            <ResponsiveContainer>
                                <BarChart data={regionDistribution} layout="vertical" margin={{ left: 20 }}>
                                    <XAxis type="number" hide />
                                    <YAxis 
                                        dataKey="name" 
                                        type="category" 
                                        stroke="hsl(var(--muted-foreground))" 
                                        fontSize={12} 
                                        tickLine={false} 
                                        axisLine={false} 
                                        width={100}
                                    />
                                    <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                                    <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
