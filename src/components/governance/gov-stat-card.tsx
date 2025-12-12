"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import { cn } from "@/lib/utils";

const statCardVariants = cva(
    "border-l-4",
    {
        variants: {
            variant: {
                default: "border-transparent",
                active: "border-blue-500",
                passed: "border-green-500",
                rejected: "border-red-500",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

interface GovStatCardProps extends VariantProps<typeof statCardVariants> {
    label: string;
    value: number | string;
    isLoading?: boolean;
}

export function GovStatCard({ label, value, isLoading, variant }: GovStatCardProps) {
    if (isLoading) {
        return <Skeleton className="h-28 rounded-lg" />;
    }
    
    return (
        <Card className={cn(statCardVariants({ variant }))}>
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    );
}
