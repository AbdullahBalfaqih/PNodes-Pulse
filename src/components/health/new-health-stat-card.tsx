"use client";

import { cn } from "@/lib/utils";
import { Server, Wifi, Clock, BarChart, LucideProps, CheckCircle } from "lucide-react";
import React from "react";

interface HealthStatCardProps {
    type: 'latency' | 'uptime' | 'sync' | 'total';
    value: string | number;
    label: string;
    subValue?: string;
    subValueColor?: string;
}

const cardConfig = {
    latency: {
        icon: Wifi,
        path: "M0,40 Q50,10 100,40 T200,30",
        fillPath: "M0,40 Q50,10 100,40 T200,30 V60 H0 Z",
        className: "card-latency"
    },
    uptime: {
        icon: Clock,
        path: "M0,50 L40,50 L40,40 L80,40 L80,30 L120,30 L120,20 L160,20 L160,10 L200,10",
        fillPath: "M0,50 L40,50 L40,40 L80,40 L80,30 L120,30 L120,20 L160,20 L160,10 L200,10 V60 H0 Z",
        className: "card-uptime"
    },
    sync: {
        icon: CheckCircle,
        path: "M0,45 L50,45 L100,45 L150,45 L200,45",
        fillPath: "M0,45 L50,45 L100,45 L150,45 L200,45 V60 H0 Z",
        className: "card-sync"
    },
    total: {
        icon: BarChart,
        path: "M0,30 Q50,50 100,20 T200,40",
        fillPath: "M0,30 Q50,50 100,20 T200,40 V60 H0 Z",
        className: "card-total"
    }
};

export function HealthStatCard({ type, value, label, subValue, subValueColor }: HealthStatCardProps) {
    const config = cardConfig[type];
    const Icon = config.icon as React.FC<LucideProps>;
    const isActive = type === 'latency' || type === 'uptime' || type === 'sync' || type === 'total';

    return (
        <>
            {/* SVG Defs should be in the global layout or just above the grid */}
            <svg style={{ width: 0, height: 0, position: 'absolute' }} aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="yellowGradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#ffb700" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="#ffb700" stopOpacity="0" />
                    </linearGradient>
                    <marker id="arrowhead" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto">
                        <polygon points="0 0, 5 2.5, 0 5" fill="#ffb700" />
                    </marker>
                </defs>
            </svg>
            <div className={cn("health-stat-card", config.className, isActive && 'active')}>
                <div className="card-top">
                    <div className="icon-wrapper">
                        <Icon />
                    </div>
                    <div className="status-dot"></div>
                </div>
                <div className="card-info">
                    <p className="card-label">{label}</p>
                     <div className="flex items-end gap-2">
                        <h3 className={cn("card-value", subValueColor)}>{value}</h3>
                        {subValue && <p className={cn("font-semibold text-sm mb-1", !subValueColor && 'text-muted-foreground')}>{subValue}</p>}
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
