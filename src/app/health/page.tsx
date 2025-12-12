"use client";

import * as React from "react";
import useSWR from "swr";
import { PNodeMetrics } from "@/lib/pnodeHealth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Download, ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { Bar as RechartsBar, BarChart as RechartsBarChart, Pie, PieChart as RechartsPieChart, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { HealthStatCard } from "@/components/health/new-health-stat-card";


const fetcher = (url: string) => fetch(url).then(r=>r.json());

function getHealthColor(score:number):string {
  if (score > 85) return "bg-green-500";
  if (score > 60) return "bg-yellow-500";
  return "bg-red-500";
}
function getHealthTextColor(score:number):string {
  if (score > 85) return "text-green-400";
  if (score > 60) return "text-yellow-400";
  return "text-red-400";
}


const generateReportHTML = (nodes: PNodeMetrics[]) => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const nodeReports = nodes.map(node => {
        return `
        <div class="node-card">
            <h3 class="node-title">${node.id}</h3>
            <div class="grid">
                <div class="item"><span class="label">Health Score</span><span class="value">${node.healthScore}</span></div>
                <div class="item"><span class="label">Reachable</span><span class="value ${node.reachable ? 'text-green' : 'text-red'}">${node.reachable ? 'Yes' : 'No'}</span></div>
                <div class="item"><span class="label">Latency</span><span class="value">${node.latencyMs ? `${node.latencyMs} ms` : 'N/A'}</span></div>
                <div class="item"><span class="label">Uptime</span><span class="value">${node.uptimeSeconds ? `${Math.floor(node.uptimeSeconds/3600)}h` : 'N/A'}</span></div>
                <div class="item"><span class="label">Peers</span><span class="value">${node.peers ?? 'N/A'}</span></div>
                <div class="item"><span class="label">Version</span><span class="value">${node.version ?? 'N/A'}</span></div>
                <div class="item"><span class="label">CPU</span><span class="value">${node.cpuPct != null ? `${node.cpuPct}%` : 'N/A'}</span></div>
                <div class="item"><span class="label">RAM</span><span class="value">${node.ramPct != null ? `${node.ramPct}%` : 'N/A'}</span></div>
                <div class="item"><span class="label">Disk</span><span class="value">${node.diskPct != null ? `${node.diskPct}%` : 'N/A'}</span></div>
            </div>
        </div>
        `;
    }).join('');

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>pNode Health Comprehensive Report</title>
        <style>
            body { font-family: 'Inter', sans-serif; margin: 0; padding: 2rem; background-color: #0d0d0d; color: #e5e5e5; }
            .container { max-width: 1200px; margin: auto; background-color: #13120d; padding: 2rem; border-radius: 12px; border: 1px solid #2a2a2a; }
            .report-header { text-align: center; margin-bottom: 2rem; }
            .logo { height: 50px; width: auto; margin-bottom: 0.5rem; }
            h1 { font-size: 24px; color: #ffb700; margin-bottom: 0.25rem; }
            .report-meta { color: #a0a0a0; margin:0; }
            .node-card { background: #161616; border: 1px solid #2a2a2a; border-radius: 10px; padding: 1.5rem; margin-bottom: 1.5rem; page-break-inside: avoid; }
            .node-title { font-size: 18px; color: #ffb700; margin-top: 0; margin-bottom: 1rem; border-bottom: 1px solid #3a3a3a; padding-bottom: 0.5rem; font-family: monospace; }
            .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; }
            .item { background-color: #1c1c1c; padding: 10px; border-radius: 6px; font-size: 14px; }
            .label { font-weight: 600; color: #a0a0a0; display: block; margin-bottom: 5px; font-size: 11px; text-transform: uppercase; }
            .value { color: #e0e0e0; }
            .text-green { color: #28a745; }
            .text-red { color: #dc3545; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="report-header">
                 <svg class="logo" viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg"><g><path d="M 15,70 H 35 L 75,30 Q 80,25 75,20 L 75,20 H 55 L 15,60 Q 10,65 15,70 Z" fill="#FFC107"></path><path d="M 15,20 H 35 L 75,60 Q 80,65 75,70 L 75,70 H 55 L 15,30 Q 10,25 15,20 Z" fill="#00Deb5"></path><path d="M 35,40 L 45,50 L 55,40 L 45,30 Z" fill="#AB47BC"></path></g></svg>
                <h1>pNode Pulse | Health Report</h1>
                <p class="report-meta">Generated On: ${dateStr} at ${timeStr} | Total Nodes: ${nodes.length}</p>
            </div>
            ${nodeReports}
        </div>
    </body>
    </html>
    `;
};


export default function HealthDashboard(){
  const {data, error} = useSWR<PNodeMetrics[]>("/api/health", fetcher, { refreshInterval: 5000 });
  const isLoading = !data && !error;

  const handleExport = () => {
    if (!data) return;
    const htmlContent = generateReportHTML(data);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pnode-health-report-${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const stats = React.useMemo(() => {
    if (!data) return null;
    const onlineNodes = data.filter(n => n.reachable);
    const avgLatency = onlineNodes.reduce((acc, n) => acc + (n.latencyMs || 0), 0) / (onlineNodes.length || 1);
    const avgUptimeHours = (data.reduce((acc, n) => acc + (n.uptimeSeconds || 0), 0) / (data.length || 1)) / 3600;
    
    const healthDistribution = data.reduce((acc, n) => {
        if (n.healthScore > 85) acc.excellent++;
        else if (n.healthScore > 60) acc.good++;
        else acc.poor++;
        return acc;
    }, { excellent: 0, good: 0, poor: 0 });

    const resourceUsage = {
      cpu: data.reduce((acc, n) => acc + (n.cpuPct || 0), 0) / (data.length || 1),
      ram: data.reduce((acc, n) => acc + (n.ramPct || 0), 0) / (data.length || 1),
      disk: data.reduce((acc, n) => acc + (n.diskPct || 0), 0) / (data.length || 1),
    }

    return { avgLatency, avgUptimeHours, healthDistribution, resourceUsage };
  }, [data]);
  
  const healthChartData = stats ? [
    { name: 'Excellent', value: stats.healthDistribution.excellent, fill: 'hsl(var(--chart-2))' },
    { name: 'Good', value: stats.healthDistribution.good, fill: 'hsl(var(--chart-1))' },
    { name: 'Poor', value: stats.healthDistribution.poor, fill: 'hsl(var(--destructive))' },
  ] : [];

  const resourceChartData = stats ? [
      { name: 'Avg. CPU', value: stats.resourceUsage.cpu, fill: 'hsl(var(--chart-1))' },
      { name: 'Avg. RAM', value: stats.resourceUsage.ram, fill: 'hsl(var(--chart-2))' },
      { name: 'Avg. Disk', value: stats.resourceUsage.disk, fill: 'hsl(var(--chart-3))' },
  ] : [];


  return (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
    >
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">pNode Health Dashboard</h1>
              <p className="text-muted-foreground">Live health metrics of all pNodes. Updates every 5s.</p>
          </div>
          <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleExport}>
                  <Download className="mr-2 h-4 w-4" />
                  Export Full Report
              </Button>
              <Button variant="outline">
                  <ListFilter className="mr-2 h-4 w-4" />
                  Filter
              </Button>
          </div>
      </header>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          <>
            <Skeleton className="h-[180px] w-full rounded-2xl" />
            <Skeleton className="h-[180px] w-full rounded-2xl" />
            <Skeleton className="h-[180px] w-full rounded-2xl" />
            <Skeleton className="h-[180px] w-full rounded-2xl" />
          </>
        ) : (
          <>
            <HealthStatCard 
              type="latency"
              value={stats?.avgLatency.toFixed(0) ?? 'N/A'}
              label="Avg. Latency"
              subValue="ms"
            />
            <HealthStatCard 
              type="uptime"
              value={stats?.avgUptimeHours.toFixed(1) ?? 'N/A'}
              label="Avg. Uptime"
              subValue="hrs"
            />
             <HealthStatCard 
              type="sync"
              value="Synced"
              label="Sync Status"
            />
             <HealthStatCard 
              type="total"
              value="2.1"
              label="Total Bandwidth"
              subValue="TB"
              subValueColor="text-muted-foreground"
            />
          </>
        )}
      </div>
      

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Health Distribution</CardTitle>
                <CardDescription>Number of nodes by health status.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={{}} className="h-[250px] w-full">
                    {isLoading ? <Skeleton className="h-full w-full" /> : (
                    <ResponsiveContainer>
                        <RechartsBarChart data={healthChartData} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
                            <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                            <RechartsBar dataKey="value" radius={[5, 5, 0, 0]} />
                        </RechartsBarChart>
                    </ResponsiveContainer>
                    )}
                </ChartContainer>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Avg. Resource Usage</CardTitle>
                <CardDescription>Average CPU/RAM/Disk usage.</CardDescription>
            </CardHeader>
            <CardContent>
                 <ChartContainer config={{}} className="h-[250px] w-full">
                    {isLoading ? <Skeleton className="h-full w-full" /> : (
                     <ResponsiveContainer>
                        <RechartsPieChart>
                            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                            <Pie data={resourceChartData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={80} paddingAngle={5} />
                            <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                        </RechartsPieChart>
                    </ResponsiveContainer>
                    )}
                 </ChartContainer>
            </CardContent>
        </Card>
      </div>


      {/* Main Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-primary hover:bg-primary/90 border-primary/30">
                <TableHead className="text-primary-foreground">Node</TableHead>
                <TableHead className="text-primary-foreground w-[200px]">Health</TableHead>
                <TableHead className="text-primary-foreground">Latency</TableHead>
                <TableHead className="text-primary-foreground">Reachable</TableHead>
                <TableHead className="text-primary-foreground">Uptime</TableHead>
                <TableHead className="text-primary-foreground">Peers</TableHead>
                <TableHead className="text-primary-foreground">Version</TableHead>
                <TableHead className="text-primary-foreground">CPU</TableHead>
                <TableHead className="text-primary-foreground">RAM</TableHead>
                <TableHead className="text-primary-foreground">Disk</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({length:10}).map((_,i)=>(
                <TableRow key={i}>
                  {Array.from({length:10}).map((_,j)=>(
                    <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))}
              {error && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center text-destructive py-8">
                    Failed to load health data. Please try again later.
                  </TableCell>
                </TableRow>
              )}
              {data?.map(n=>(
                <TableRow key={n.id}>
                  <TableCell className="font-mono text-xs">{n.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-full bg-muted rounded-full h-2.5">
                        <div className={cn("h-2.5 rounded-full", getHealthColor(n.healthScore))} style={{width:`${n.healthScore || 0}%`}}/>
                      </div>
                      <span className={cn("font-semibold text-sm w-12 text-right", getHealthTextColor(n.healthScore))}>{n.healthScore ?? "N/A"}</span>
                    </div>
                  </TableCell>
                  <TableCell>{n.latencyMs?`${Math.round(n.latencyMs)} ms`:"—"}</TableCell>
                  <TableCell className={cn(n.reachable ? "text-green-400" : "text-red-400", "font-semibold")}>
                    {n.reachable ? "Yes" : "No"}
                  </TableCell>
                  <TableCell>{n.uptimeSeconds?`${Math.floor(n.uptimeSeconds/3600)}h ${Math.floor((n.uptimeSeconds%3600)/60)}m`:"—"}</TableCell>
                  <TableCell>{n.peers??"—"}</TableCell>
                  <TableCell className="font-mono text-xs">{n.version??"—"}</TableCell>
                  <TableCell>{n.cpuPct!=null?`${n.cpuPct}%`:"—"}</TableCell>
                  <TableCell>{n.ramPct!=null?`${n.ramPct}%`:"—"}</TableCell>
                  <TableCell>{n.diskPct!=null?`${n.diskPct}%`:"—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </motion.div>
  );
}