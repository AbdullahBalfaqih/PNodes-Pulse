"use client";

import { cn } from "@/lib/utils";
import { Server, Wifi, WifiOff, GitMerge, LucideProps, DollarSign, Globe, HeartPulse, Zap, CheckCircle } from "lucide-react";
import React from "react";

interface StatCardV2Props {
    type: 'total' | 'online' | 'offline' | 'versions' | 'price' | 'regions' | 'health' | 'latency' | 'status';
    value: string | number;
    label: string;
    subValue?: string | number;
    subValueColor?: string;
}

const cardConfig = {
    total: {
        icon: Server,
        path: "M0,50 Q40,40 60,30 T120,20 T200,5",
        fillPath: "M0,50 Q40,40 60,30 T120,20 T200,5 V60 H0 Z",
        className: "card-nodes"
    },
    online: {
        icon: Wifi,
        path: "M0,40 Q50,10 100,40 T200,30",
        fillPath: "M0,40 Q50,10 100,40 T200,30 V60 H0 Z",
        className: "card-online"
    },
    offline: {
        icon: WifiOff,
        path: "M0,45 L50,45 L100,45 L150,45 L200,45",
        fillPath: "M0,45 L50,45 L100,45 L150,45 L200,45 V60 H0 Z",
        className: "card-offline"
    },
    versions: {
        icon: GitMerge,
        path: "M0,50 L40,50 L40,40 L80,40 L80,30 L120,30 L120,20 L160,20 L160,10 L200,10",
        fillPath: "M0,50 L40,50 L40,40 L80,40 L80,30 L120,30 L120,20 L160,20 L160,10 L200,10 V60 H0 Z",
        className: "card-versions"
    },
    price: {
        icon: DollarSign,
        path: "M0,30 Q50,50 100,20 T200,40",
        fillPath: "M0,30 Q50,50 100,20 T200,40 V60 H0 Z",
        className: "card-price"
    },
    regions: {
        icon: Globe,
        path: "M0,20 Q50,50 100,30 T200,25",
        fillPath: "M0,20 Q50,50 100,30 T200,25 V60 H0 Z",
        className: "card-regions",
    },
    health: {
        icon: HeartPulse,
        path: "M0,40 L40,40 L50,20 L70,50 L90,30 L110,45 L200,45",
        fillPath: "M0,40 L40,40 L50,20 L70,50 L90,30 L110,45 L200,45 V60 H0 Z",
        className: "card-health",
    },
    latency: {
        icon: Zap,
        path: "M0,50 L50,50 L55,20 L60,50 L100,50 L105,30 L110,50 L200,50",
        fillPath: "M0,50 L50,50 L55,20 L60,50 L100,50 L105,30 L110,50 L200,50 V60 H0 Z",
        className: "card-latency-zap",
    },
    status: {
        icon: CheckCircle,
        path: "M0,45 L50,45 L60,20 L100,50 L150,30 L200,45",
        fillPath: "M0,45 L50,45 L60,20 L100,50 L150,30 L200,45 V60 H0 Z",
        className: "card-status-ok",
    }
};

export function StatCardV2({ type, value, label, subValue, subValueColor }: StatCardV2Props) {
    const config = cardConfig[type];
    const Icon = config.icon as React.FC<LucideProps>;
    const isActive = type !== 'offline';
    const isOffline = type === 'offline';
    const isPriceCard = type === 'price';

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
            <div className={cn("stat-card", config.className, isActive && 'active')}>
                <div className="card-top">
                    <div className="icon-wrapper">
                        <Icon />
                    </div>
                    <div className="status-dot" style={isOffline ? {background: '#333', boxShadow: 'none'} : {}}></div>
                </div>
                <div className="card-info">
                    <p className="card-label">{label}</p>
                    {isPriceCard ? (
                        <div className="flex flex-col">
                            {subValue && <p className={cn("font-semibold text-base mb-0", subValueColor)}>{subValue}</p>}
                            <h3 className="card-value !mt-0">{value}</h3>
                        </div>
                    ) : (
                         <div className="flex items-end gap-2">
                            <h3 className={cn("card-value", type === 'status' && 'text-green-400')}>{value}</h3>
                            {subValue && <p className={cn("font-semibold text-sm mb-1 truncate", subValueColor)}>{subValue}</p>}
                        </div>
                    )}
                </div>
                <div className="chart-container">
                    <svg viewBox="0 0 200 60" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
                        {!isOffline && <path className="chart-fill" d={config.fillPath} />}
                        <path className="chart-line" d={config.path} markerEnd={!isOffline ? "url(#arrowhead)" : ""} />
                    </svg>
                </div>
            </div>
        </>
    )
}
