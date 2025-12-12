"use client";

import { cn } from "@/lib/utils";
import { LucideProps, Package, Hourglass, CheckCircle2, XCircle } from "lucide-react";
import React from "react";

interface NewGovStatCardProps {
    type: 'total' | 'active' | 'passed' | 'rejected';
    value: string | number;
    label: string;
}

const cardConfig = {
    total: {
        icon: Package,
        path: "M0,50 Q40,40 60,30 T120,20 T200,5",
        fillPath: "M0,50 Q40,40 60,30 T120,20 T200,5 V60 H0 Z",
        className: "card-total",
    },
    active: {
        icon: Hourglass,
        path: "M0,40 Q50,10 100,40 T200,30",
        fillPath: "M0,40 Q50,10 100,40 T200,30 V60 H0 Z",
        className: "card-active",
    },
    passed: {
        icon: CheckCircle2,
        path: "M0,45 L50,45 L60,20 L100,50 L150,30 L200,45",
        fillPath: "M0,45 L50,45 L60,20 L100,50 L150,30 L200,45 V60 H0 Z",
        className: "card-passed"
    },
    rejected: {
        icon: XCircle,
        path: "M0,20 L50,50 L100,20 L150,50 L200,20",
        fillPath: "M0,20 L50,50 L100,20 L150,50 L200,20 V60 H0 Z",
        className: "card-rejected"
    },
};

export function NewGovStatCard({ type, value, label }: NewGovStatCardProps) {
    const config = cardConfig[type];
    const Icon = config.icon as React.FC<LucideProps>;

    return (
        <>
            {/* SVG Defs should be in the global layout or just above the grid */}
            <svg style={{ width: 0, height: 0, position: 'absolute' }} aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="yellowGradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#ffb700" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="#ffb700" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="greenGradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--chart-2))" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="hsl(var(--chart-2))" stopOpacity="0" />
                    </linearGradient>
                     <linearGradient id="redGradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--destructive))" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="hsl(var(--destructive))" stopOpacity="0" />
                    </linearGradient>
                    <marker id="arrowhead" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto">
                        <polygon points="0 0, 5 2.5, 0 5" fill="currentColor" />
                    </marker>
                </defs>
            </svg>
            <div className={cn("gov-stat-card", config.className)}>
                <div className="card-top">
                    <div className="icon-wrapper">
                        <Icon />
                    </div>
                </div>
                <div className="card-info">
                    <p className="card-label">{label}</p>
                    <div className="flex items-end gap-2">
                        <h3 className="card-value">{value}</h3>
                    </div>
                </div>
                <div className="chart-container">
                    <svg viewBox="0 0 200 60" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
                        <path className="chart-fill" d={config.fillPath} />
                        <path className="chart-line" d={config.path} markerEnd={"url(#arrowhead)"} />
                    </svg>
                </div>
            </div>
        </>
    )
}
