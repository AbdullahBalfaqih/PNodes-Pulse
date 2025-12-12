

"use client";

import * as React from "react";
import { useState, useMemo, useEffect } from "react";
import type { PNode } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Copy, Search, Wifi, WifiOff, ChevronDown, ArrowUp, ArrowDown, ListFilter, DollarSign, Bell, Download, GitMerge } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "../ui/skeleton";
import { Button } from "../ui/button";
import useSWR from 'swr';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { NodeDetails } from "./node-details";
import Image from "next/image";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { Bar, BarChart as RechartsBarChart, Pie, PieChart as RechartsPieChart, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { useToast } from "@/hooks/use-toast";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuCheckboxItem, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Command, CommandInput, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { StatCardV2 } from "./new-stat-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { XandeumLogo } from "../layout/xandeum-logo";


const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    const error = new Error('An error occurred while fetching the data.');
    error.message = `Failed to fetch from API: ${res.status} ${res.statusText}`;
    throw error;
  }
  if (res.headers.get('X-Data-Source-Error') === 'true') {
     const error = new Error('The backend API failed to fetch data from the Xandeum network.');
     throw error;
  }
  return res.json();
};

interface DashboardClientProps {
  initialNodes: PNode[];
  hasInitialError: boolean;
}

type SortKey = keyof PNode | 'country_name';
interface SortConfig {
  key: SortKey;
  direction: 'ascending' | 'descending';
}

const generateDashboardReportHTML = (nodes: PNode[]) => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const nodeReports = nodes.map(node => {
        const geo = node.geo;
        const statusClass = node.status === 'online' ? 'online' : 'offline';

        const geoDetails = geo ? [
            { label: "IP Address", value: geo.ip },
            { label: "Network", value: geo.network },
            { label: "City", value: geo.city },
            { label: "Region", value: `${geo.region} (${geo.region_code})` },
            { label: "Country", value: `${geo.country_name} (${geo.country_code})` },
            { label: "Postal Code", value: geo.postal },
            { label: "Coordinates", value: geo.latitude && geo.longitude ? `${geo.latitude}, ${geo.longitude}`: 'N/A' },
            { label: "Timezone", value: geo.timezone ? `${geo.timezone} (${geo.utc_offset})` : 'N/A' },
            { label: "ASN", value: geo.asn },
            { label: "Organization", value: geo.org },
            { label: "Currency", value: geo.currency_name ? `${geo.currency_name} (${geo.currency})` : 'N/A' },
            { label: "Calling Code", value: geo.country_calling_code },
        ] : [];
        
        const renderSection = (title: string, details: {label: string, value: any}[]) => {
            if (!details.length) return '';
            let detailsHTML = '';
            details.forEach(item => {
                if (item.value) {
                    detailsHTML += `<div class="item"><span class="label">${item.label}</span> <span class="value">${item.value}</span></div>`;
                }
            });
            return `
                <h3>${title}</h3>
                <div class="grid">${detailsHTML}</div>
            `;
        }

        return `
        <div class="node-card">
            <h2>Node: ${node.name}</h2>
            ${renderSection('Node Information', [
                { label: 'ID', value: node.id },
                { label: 'Status', value: `<span class="status ${statusClass}">${node.status}</span>`},
                { label: 'Version', value: node.version || 'N/A' },
                { label: 'Shred Version', value: node.shredVersion || 'N/A' },
            ])}
             ${renderSection('Network Addresses', [
                { label: 'Gossip', value: node.gossipAddress || 'N/A' },
                { label: 'RPC', value: node.rpcAddress || 'N/A' },
                { label: 'TPU', value: node.tpuAddress || 'N/A' },
            ])}
            ${geo ? renderSection('Geolocation Details', geoDetails) : '<p class="no-geo">No geolocation data available for this node.</p>'}
        </div>
        `;
    }).join('');

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>pNodes Full Network Report</title>
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            body { 
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
                margin: 0; 
                padding: 2rem; 
                background-color: #0d0d0d; 
                color: #e5e5e5;
            }
            .container { 
                max-width: 1200px; 
                margin: auto; 
                background-color: #13120d; 
                padding: 2rem; 
                border-radius: 12px; 
                border: 1px solid #2a2a2a;
            }
            .report-header {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 1rem;
                padding-bottom: 1.5rem;
                border-bottom: 1px solid #3a3a3a;
                margin-bottom: 1.5rem;
            }
            .logo { width: 60px; height: 60px; }
            h1 { font-size: 28px; font-weight: 700; color: #ffb700; margin: 0; text-align: center; }
            .report-meta { color: #a0a0a0; text-align: center; }
            
            .summary {
                background-color: #1a1a1a;
                border: 1px solid #2a2a2a;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                margin-bottom: 2rem;
            }
            .summary p { margin: 0.5rem 0; color: #c0c0c0; }
            .summary strong { color: #ffb700; }

            .node-card {
                background: #161616;
                border: 1px solid #2a2a2a;
                border-radius: 10px;
                padding: 1.5rem;
                margin-bottom: 1.5rem;
                page-break-inside: avoid;
            }
            .node-card h2 {
                font-size: 22px;
                color: #ffb700;
                margin-top: 0;
                margin-bottom: 1.5rem;
                border-bottom: 1px solid #3a3a3a;
                padding-bottom: 1rem;
            }
            .node-card h3 {
                font-size: 16px;
                font-weight: 600;
                color: #e5e5e5;
                margin-top: 1.5rem;
                margin-bottom: 1rem;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }

            .grid { 
                display: grid; 
                grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); 
                gap: 1rem;
            }
            .item { 
                background-color: #1c1c1c;
                padding: 12px; 
                border-radius: 6px; 
                border-left: 3px solid #ffb700; 
                font-size: 14px;
            }
            .label { font-weight: 600; color: #a0a0a0; display: block; margin-bottom: 5px; font-size: 12px; text-transform: uppercase; }
            .value { font-family: "Menlo", "Fira Code", monospace; color: #e0e0e0; word-wrap: break-word; }
            .no-geo { color: #777; font-style: italic; }
            
            .status { font-weight: bold; padding: 4px 10px; border-radius: 12px; color: #000; display: inline-block; font-size: 12px; }
            .status.online { background-color: #28a745; color: #fff; }
            .status.offline { background-color: #dc3545; color: #fff; }

            .report-footer {
                margin-top: 3rem;
                padding-top: 1.5rem;
                border-top: 1px solid #3a3a3a;
                text-align: center;
                color: #777;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="report-header">
                <svg class="logo" viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg"><g><path d="M 15,70 H 35 L 75,30 Q 80,25 75,20 L 75,20 H 55 L 15,60 Q 10,65 15,70 Z" fill="#FFC107"></path><path d="M 15,20 H 35 L 75,60 Q 80,65 75,70 L 75,70 H 55 L 15,30 Q 10,25 15,20 Z" fill="#00Deb5"></path><path d="M 35,40 L 45,50 L 55,40 L 45,30 Z" fill="#AB47BC"></path></g></svg>
                <div>
                    <h1>pNode Pulse | Full Network Report</h1>
                    <p class="report-meta">XANDEUM EXPLORER</p>
                </div>
            </div>
            
            <div class="summary">
                <p><strong>Report Generated On:</strong> ${dateStr} at ${timeStr}</p>
                <p><strong>Total Nodes in Report:</strong> ${nodes.length}</p>
            </div>

            ${nodeReports}
            
            <div class="report-footer">
                <p>-- End of Report --</p>
            </div>
        </div>
    </body>
    </html>
    `;
};

interface PageHeaderProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  isClient: boolean;
}

const PageHeader = ({ searchTerm, setSearchTerm, isClient }: PageHeaderProps) => (
    <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Real-time analytics for Xandeum pNodes.
        </p>
      </div>
       <div className="flex items-center gap-4">
           <div className="relative w-full sm:max-w-xs">
              <Input
                type="search"
                placeholder="Search nodes..."
                className="pl-10 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            {isClient && (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <Bell className="h-5 w-5" />
                      <span className="absolute top-1 right-1 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                        <Wifi className="mr-2 h-4 w-4" />
                        <span>Network is fully operational.</span>
                    </DropdownMenuItem>
                     <DropdownMenuItem>
                        <GitMerge className="mr-2 h-4 w-4" />
                        <span>New version 1.19.1 detected.</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                     <Avatar className="cursor-pointer">
                        <AvatarImage src="https://picsum.photos/seed/avatar/40/40" data-ai-hint="profile avatar" />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Profile</DropdownMenuItem>
                    <DropdownMenuItem>Settings</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Logout</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
        </div>
    </header>
  );


export function DashboardClient({ initialNodes, hasInitialError }: DashboardClientProps) {
  const { data: nodes, error: swrError, isLoading: isLoadingNodes } = useSWR<PNode[]>('/api/nodes', fetcher, {
    fallbackData: initialNodes,
    refreshInterval: 5000, // Refresh every 5 seconds for a more "live" feel
    shouldRetryOnError: false, 
  });
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedNode, setSelectedNode] = useState<PNode | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'status', direction: 'ascending' });
  const [priceData, setPriceData] = useState<{price: number | null, change: number | null}>({ price: null, change: null });
  
  // Filtering State
  const [statusFilter, setStatusFilter] = useState<string>('all'); // 'all', 'online', 'offline'
  const [countryFilter, setCountryFilter] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
    
    const fetchPrice = async () => {
      try {
        const res = await fetch("/api/price");
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.price) {
          setPriceData({
            price: data.price,
            change: data.change
          });
        }
      } catch (err) {
        console.error("Price fetch error:", err);
        // Keep existing data on error
      }
    };
    
    fetchPrice(); // initial
    const interval = setInterval(fetchPrice, 30000); // update every 30s
    return () => clearInterval(interval);

  }, []);

  const isDataEmpty = !Array.isArray(nodes) || nodes.length === 0;
  const hasFetchError = !!swrError || (isDataEmpty && hasInitialError);

  const safeNodes = useMemo(() => Array.isArray(nodes) ? nodes : [], [nodes]);

  const uniqueCountries = useMemo(() => {
    const countries = new Set(safeNodes.map(node => node.geo?.country_name).filter(Boolean) as string[]);
    return Array.from(countries).sort();
  }, [safeNodes]);


  const filteredNodes = useMemo(() => {
    return safeNodes.filter(node => {
      // Status filter
      if (statusFilter !== 'all' && node.status !== statusFilter) {
        return false;
      }
      
      // Country filter
      if (countryFilter && (node.geo?.country_name !== countryFilter)) {
        return false;
      }

      // Search term filter
      if (searchTerm) {
        const lowerCaseSearch = searchTerm.toLowerCase();
        return (
          node.name.toLowerCase().includes(lowerCaseSearch) ||
          node.id.toLowerCase().includes(lowerCaseSearch) ||
          node.gossipAddress?.toLowerCase().includes(lowerCaseSearch) ||
          node.rpcAddress?.toLowerCase().includes(lowerCaseSearch) ||
          node.version?.toLowerCase().includes(lowerCaseSearch) ||
          node.geo?.country_name?.toLowerCase().includes(lowerCaseSearch)
        );
      }
      return true;
    });
  }, [safeNodes, searchTerm, statusFilter, countryFilter]);
  
  const sortedAndFilteredNodes = useMemo(() => {
    const sortableItems = [...filteredNodes];
    sortableItems.sort((a, b) => {
        const key = sortConfig.key;
        let aValue: any;
        let bValue: any;

        if (key === 'country_name') {
            aValue = a.geo?.country_name || '';
            bValue = b.geo?.country_name || '';
        } else {
            aValue = a[key as keyof PNode];
            bValue = b[key as keyof PNode];
        }

        if (aValue === undefined || aValue === null) aValue = '';
        if (bValue === undefined || bValue === null) bValue = '';
        
        if (aValue < bValue) {
            return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
            return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
    });
    return sortableItems;
}, [filteredNodes, sortConfig]);


 const requestSort = (key: SortKey) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
        direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIcon = (key: SortKey) => {
    if (!sortConfig || sortConfig.key !== key) {
        return <div className="h-4 w-4" />; // Placeholder for alignment
    }
    if (sortConfig.direction === 'ascending') {
        return <ArrowUp className="h-4 w-4" />;
    }
    return <ArrowDown className="h-4 w-4" />;
  };

  const stats = useMemo(() => {
    if (!safeNodes) return { total: 0, online: 0, offline: 0, versions: 0 };
    const onlineCount = safeNodes.filter(n => n.status === 'online').length;
    const offlineCount = safeNodes.length - onlineCount;
    return {
      total: safeNodes.length,
      online: onlineCount,
      offline: offlineCount,
      versions: new Set(safeNodes.map(n => n.version).filter(Boolean)).size,
    };
  }, [safeNodes]);
  
  const statusChartData = useMemo(() => ([
    { name: 'Online', value: stats.online, fill: 'hsl(var(--primary))' },
    { name: 'Offline', value: stats.offline, fill: 'hsl(var(--destructive))' },
  ]), [stats]);

  const countryDistribution = useMemo(() => {
    const counts = safeNodes.reduce((acc, node) => {
      const country = node.geo?.country_name || 'Unknown';
      acc[country] = (acc[country] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [safeNodes]);


  const handleNodeClick = (node: PNode) => {
    setSelectedNode(node);
  };
  
  const handleSheetChange = (open: boolean) => {
    if (!open) {
      setSelectedNode(null);
    }
  };

  const handleExportAll = () => {
    const htmlContent = generateDashboardReportHTML(sortedAndFilteredNodes);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pnodes-full-report-${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

  const FilterDropdown = () => {
    const [open, setOpen] = React.useState(false);
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-10 gap-1.5">
                    <ListFilter className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only">Filter</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[220px] p-0" align="end">
                <Command>
                    <CommandInput placeholder="Filter by country..." />
                    <CommandList>
                        <CommandEmpty>No results found.</CommandEmpty>
                        <CommandGroup heading="Status">
                            <CommandItem onSelect={() => { setStatusFilter('all'); setOpen(false); }}>All</CommandItem>
                            <CommandItem onSelect={() => { setStatusFilter('online'); setOpen(false); }}>Online</CommandItem>
                            <CommandItem onSelect={() => { setStatusFilter('offline'); setOpen(false); }}>Offline</CommandItem>
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading="Country">
                          {countryFilter && (
                             <CommandItem onSelect={() => { setCountryFilter(null); setOpen(false); }}>
                                All Countries
                             </CommandItem>
                          )}
                          {uniqueCountries.map(country => (
                            <CommandItem key={country} onSelect={() => { setCountryFilter(country); setOpen(false); }}>
                                {country}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
};
  
  const TransactionItem = ({ node }: { node: PNode }) => {
    const isOnline = node.status === 'online';
    const StatusIcon = isOnline ? Wifi : WifiOff;
    return (
        <button onClick={() => handleNodeClick(node)} className="w-full text-left grid grid-cols-5 sm:grid-cols-12 items-center gap-4 py-3 px-4 rounded-md hover:bg-muted/50 transition-colors">
            <div className="col-span-4 sm:col-span-3 flex items-center gap-4 min-w-0">
                <StatusIcon className={`h-5 w-5 shrink-0 ${isOnline ? 'text-green-500' : 'text-red-500'}`} />
                <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate text-foreground">{node.name}</p>
                    <p className="text-sm text-muted-foreground truncate font-mono hidden sm:block">{node.id}</p>
                </div>
            </div>
            
            <div className="hidden sm:col-span-2 md:flex items-center gap-2 text-sm text-muted-foreground">
                {node.geo?.country_code && (
                    <Image
                        src={`https://flagcdn.com/w40/${node.geo.country_code.toLowerCase()}.png`}
                        alt={`${node.geo.country_name} flag`}
                        width={24}
                        height={16}
                        className="rounded-none"
                    />
                )}
                <span className="truncate">{node.geo?.country_name || 'Unknown'}</span>
            </div>

            <div className="hidden lg:col-span-2 lg:block text-sm text-muted-foreground font-mono truncate" title={node.version}>
                {node.version || 'N/A'}
            </div>
             <div className="hidden lg:col-span-1 lg:block text-sm text-muted-foreground font-mono truncate">
                {node.shredVersion || 'N/A'}
            </div>
            <div className="col-span-1 sm:col-span-4 justify-self-end sm:justify-self-start overflow-hidden">
                <p className="text-sm text-muted-foreground font-mono truncate hidden md:block" title={node.gossipAddress || ''}>
                    {node.gossipAddress || 'N/A'}
                </p>
            </div>
        </button>
    );
  };
  
  const ListHeader = () => (
    <div className="grid grid-cols-5 sm:grid-cols-12 items-center gap-4 py-2 px-4 text-xs font-semibold text-primary-foreground bg-primary hover:bg-primary/90 border-b border-primary/30">
        <button onClick={() => requestSort('id')} className="col-span-4 sm:col-span-3 text-left flex items-center gap-1 text-primary-foreground transition-colors">Node ID {getSortIcon('id')}</button>
        <button onClick={() => requestSort('country_name')} className="hidden sm:col-span-2 md:flex items-center gap-1 text-primary-foreground transition-colors">Location {getSortIcon('country_name')}</button>
        <button onClick={() => requestSort('version')} className="hidden lg:col-span-2 lg:flex items-center gap-1 text-primary-foreground transition-colors">Version {getSortIcon('version')}</button>
        <button onClick={() => requestSort('shredVersion')} className="hidden lg:col-span-1 lg:flex items-center gap-1 text-primary-foreground transition-colors">Shred {getSortIcon('shredVersion')}</button>
        <button onClick={() => requestSort('gossipAddress')} className="col-span-1 sm:col-span-4 text-right sm:text-left flex items-center gap-1 text-primary-foreground transition-colors justify-end sm:justify-start">Gossip Address {getSortIcon('gossipAddress')}</button>
    </div>
  );

  const isLoading = isLoadingNodes && !initialNodes.length;

  return (
    <>
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
      className="flex flex-col gap-6"
    >
      <PageHeader searchTerm={searchTerm} setSearchTerm={setSearchTerm} isClient={isClient} />

      {isLoading ? (
         <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-[400px] w-full" />
          </div>
      ) : hasFetchError ? (
        <ErrorDisplay 
          message={swrError?.message || "Failed to connect to the Xandeum network."}
          details={`The dashboard couldn't retrieve live data. The pRPC endpoint might be down.`}
        />
      ) : (
        <>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            <StatCardV2 type="total" value={stats.total} label="Total Nodes" />
            <StatCardV2 type="online" value={stats.online} label="Online Nodes" />
            <StatCardV2 type="offline" value={stats.offline} label="Offline Nodes" />
            <StatCardV2 type="versions" value={stats.versions} label="Active Versions" />
            <StatCardV2 
              type="price" 
              value={priceData.price === null ? '...' : `$${priceData.price.toFixed(5)}`}
              label="XAN PRICE"
              subValue={priceData.change === null ? '...' : `${priceData.change >= 0 ? '+' : ''}${priceData.change.toFixed(2)}%`}
              subValueColor={priceData.change === null ? '' : (priceData.change >= 0 ? 'text-green-400' : 'text-red-500')}
            />
        </div>
        
        {isClient && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Country Distribution</CardTitle>
                        <CardDescription>Top 10 countries by node count.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={{}} className="h-[300px] w-full">
                           <ResponsiveContainer>
                            <RechartsBarChart data={countryDistribution}>
                                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false}/>
                                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false}/>
                                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </RechartsBarChart>
                             </ResponsiveContainer>
                        </ChartContainer>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Node Status</CardTitle>
                        <CardDescription>Online vs. Offline nodes.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={{
                            online: { label: 'Online', color: 'hsl(var(--primary))' },
                            offline: { label: 'Offline', color: 'hsl(var(--destructive))' },
                        }} className="h-[300px] w-full">
                         <ResponsiveContainer>
                        <RechartsPieChart>
                            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                            <Pie data={statusChartData} dataKey="value" nameKey="name" outerRadius={80} paddingAngle={5} />
                            <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                        </RechartsPieChart>
                        </ResponsiveContainer>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>
        )}

        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>pNodes</CardTitle>
                    <CardDescription>List of discovered nodes on the network. Showing {sortedAndFilteredNodes.length} of {safeNodes.length}.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <FilterDropdown />
                    <Button variant="outline" size="sm" className="h-10 gap-1.5" onClick={handleExportAll}>
                        <Download className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only">Export</span>
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="p-0">
             <ListHeader />
            <div className="max-h-[500px] overflow-y-auto divide-y divide-border">
            {sortedAndFilteredNodes.length > 0 ? (
                <>
                {sortedAndFilteredNodes.map(node => <TransactionItem key={node.id} node={node} />)}
                </>
            ) : (
                <div className="flex items-center justify-center h-48 text-muted-foreground">
                No nodes found matching your criteria.
                </div>
            )}
            </div>
            </CardContent>
        </Card>
        </>
      )}
    </motion.div>
    <Sheet open={!!selectedNode} onOpenChange={handleSheetChange}>
        <SheetContent className="w-full sm:max-w-lg p-0">
           {selectedNode && (
            <NodeDetails node={selectedNode} />
           )}
        </SheetContent>
    </Sheet>
    </>
  );
}

function ErrorDisplay({ message, details }: { message: string, details?: string }) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-6 p-8 border rounded-lg bg-card text-card-foreground">
        <WifiOff className="h-16 w-16 text-destructive" />
        <div className="space-y-2">
            <h2 className="text-2xl font-semibold">Connection Error</h2>
            <p className="text-muted-foreground">{message}</p>
            {details && <p className="text-xs text-muted-foreground/80 pt-4">{details}</p>}
        </div>
        <Button onClick={() => window.location.reload()}>
            Try Again
        </Button>
    </div>
  );
}

// A new component because Radix's Popover and Command don't play well together directly.
// This requires a custom Separator.
const CommandSeparator = React.forwardRef<
  React.ElementRef<typeof Separator>,
  React.ComponentPropsWithoutRef<typeof Separator>
>(({ className, ...props }, ref) => (
  <Separator ref={ref} className={cn("my-1 h-px bg-border", className)} {...props} />
));
CommandSeparator.displayName = "CommandSeparator";

    

    

    




    

    











