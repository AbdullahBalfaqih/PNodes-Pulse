"use client";
import type { PNode } from "@/lib/types";
import { Separator } from "../ui/separator";
import { Badge } from "../ui/badge";
import { Server, Globe, GitCommit, Network, Key, Wifi, WifiOff, Download, Clipboard, ClipboardCheck } from "lucide-react";
import Image from "next/image";
import { ScrollArea } from "../ui/scroll-area";
import { SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "../ui/sheet";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import React, { useState } from "react";
import { useToast } from "@/hooks/use-toast";


const generateReportHTML = (node: PNode) => {
    const geo = node.geo;
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const renderGeoSection = (geo: PNode['geo']) => {
        if (!geo) return '';

        const geoDetails = [
            { label: "IP Address", value: geo.ip },
            { label: "Country", value: `${geo.country_name} (${geo.country_code})` },
            { label: "City", value: geo.city },
            { label: "Region", value: `${geo.region} (${geo.region_code})` },
            { label: "Postal Code", value: geo.postal },
            { label: "Coordinates", value: `${geo.latitude}, ${geo.longitude}` },
            { label: "Timezone", value: `${geo.timezone} (${geo.utc_offset})` },
            { label: "ASN", value: geo.asn },
            { label: "Organization", value: geo.org },
            { label: "Currency", value: `${geo.currency_name} (${geo.currency})` },
            { label: "Calling Code", value: geo.country_calling_code },
            { label: "Languages", value: geo.languages },
        ];
        
        let detailsHTML = '';
        geoDetails.forEach(item => {
            if (item.value) {
                detailsHTML += `<div class="item"><span class="label">${item.label}</span> <span class="value">${item.value}</span></div>`;
            }
        });

        return `
            <h2>Geolocation Details</h2>
            <div class="grid">${detailsHTML}</div>
        `;
    };

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>pNode Report: ${node.name}</title>
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 20px auto; padding: 0; background-color: #f4f7f9; }
            .container { background-color: #fff; padding: 2rem; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
            h1, h2 { color: #111; padding-bottom: 10px; margin-top: 0;}
            .report-header { text-align: center; margin-bottom: 2rem; }
            .logo { height: 50px; width: auto; margin-bottom: 0.5rem; }
            h1 { font-size: 24px; color: #111; margin-bottom: 0.25rem; }
            .report-meta { color: #777; font-size: 14px; margin: 0;}
            h2 { font-size: 20px; margin-top: 30px; border-bottom: 2px solid #eee; }
            .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 15px; }
            .item { padding: 12px; background-color: #fcfcfc; border-radius: 6px; border-left: 4px solid #ffb700; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
            .label { font-weight: 600; color: #555; display: block; margin-bottom: 4px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;}
            .value { font-family: "SF Mono", "Fira Code", "Fira Mono", "Roboto Mono", monospace; color: #000; word-wrap: break-word; }
            .status { font-weight: bold; padding: 4px 10px; border-radius: 12px; color: white; display: inline-block; font-size: 14px; }
            .online { background-color: #28a745; }
            .offline { background-color: #dc3545; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="report-header">
                <svg class="logo" style="height: 50px; width: auto; margin-bottom: 0.5rem;" viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg"><g><path d="M 15,70 H 35 L 75,30 Q 80,25 75,20 L 75,20 H 55 L 15,60 Q 10,65 15,70 Z" fill="#FFC107"></path><path d="M 15,20 H 35 L 75,60 Q 80,65 75,70 L 75,70 H 55 L 15,30 Q 10,25 15,20 Z" fill="#00Deb5"></path><path d="M 35,40 L 45,50 L 55,40 L 45,30 Z" fill="#AB47BC"></path></g></svg>
                <h1>pNode Pulse | Node Report</h1>
                <p class="report-meta">Generated on: ${dateStr} at ${timeStr}</p>
            </div>
            
            <h2>Node Information</h2>
            <div class="grid">
                <div class="item"><span class="label">Name</span> <span class="value">${node.name}</span></div>
                <div class="item"><span class="label">ID</span> <span class="value">${node.id}</span></div>
                <div class="item"><span class="label">Status</span> <span class="status ${node.status}">${node.status}</span></div>
                <div class="item"><span class="label">Version</span> <span class="value">${node.version || 'N/A'}</span></div>
                <div class="item"><span class="label">Shred</span> <span class="value">${node.shredVersion || 'N/A'}</span></div>
            </div>

            <h2>Network Addresses</h2>
            <div class="grid">
                <div class="item"><span class="label">Gossip</span> <span class="value">${node.gossipAddress || 'N/A'}</span></div>
                <div class="item"><span class="label">RPC</span> <span class="value">${node.rpcAddress || 'N/A'}</span></div>
                <div class="item"><span class="label">TPU</span> <span class="value">${node.tpuAddress || 'N/A'}</span></div>
            </div>
            
            ${renderGeoSection(geo)}

        </div>
    </body>
    </html>
    `;
};


export function NodeDetails({ node }: { node: PNode }) {
    
    const statusConfig = {
      online: { color: "bg-green-500", label: "Online", icon: Wifi },
      offline: { color: "bg-red-500", label: "Offline", icon: WifiOff },
    };
    const status = statusConfig[node.status];
    const StatusIcon = status.icon;

    const handleExport = () => {
        const htmlContent = generateReportHTML(node);
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pnode-report-${node.id.substring(0, 10)}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="flex flex-col h-full bg-card text-card-foreground">
            <ScrollArea className="flex-1">
                 <SheetHeader className="p-6 text-left border-b sticky top-0 bg-card z-10">
                    <div className="flex items-start justify-between">
                         <div>
                            <SheetTitle className="flex items-center gap-3 text-lg">
                                <div className={`w-3 h-3 rounded-full ${status.color} animate-pulse`} />
                                <span>{node.name}</span>
                            </SheetTitle>
                            <SheetDescription className="font-mono text-xs break-all pt-1 text-muted-foreground/80 flex items-center gap-2">
                               {node.id}
                               <CopyButton value={node.id} />
                            </SheetDescription>
                         </div>
                    </div>
                </SheetHeader>
                
                <div className="p-6">
                    <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
                        <InfoItem icon={StatusIcon} label="Status">
                            <Badge variant={node.status === 'online' ? 'success' : 'destructive'} className="capitalize">{node.status}</Badge>
                        </InfoItem>

                        <InfoItem icon={Server} label="Version" value={node.version} canCopy />
                        <InfoItem icon={GitCommit} label="Shred" value={node.shredVersion} />

                        <div className="col-span-2 pt-2">
                           <Separator />
                        </div>

                        <div className="col-span-2 pt-2">
                            <InfoItem icon={Network} label="Gossip Address" value={node.gossipAddress} mono canCopy />
                        </div>
                        <div className="col-span-2">
                            <InfoItem icon={Key} label="RPC Address" value={node.rpcAddress} mono canCopy />
                        </div>
                         <div className="col-span-2">
                            <InfoItem icon={Network} label="TPU Address" value={node.tpuAddress} mono canCopy />
                        </div>
                    </div>

                    {node.geo && (
                        <>
                            <Separator className="my-6" />
                            <div>
                                <h4 className="text-base font-semibold mb-4 flex items-center gap-2">
                                    <Globe className="w-4 h-4 text-muted-foreground" />
                                    Geolocation
                                </h4>
                                <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
                                   <InfoItem label="Country">
                                        <div className="flex items-center gap-2">
                                        {node.geo.country_code && (
                                            <Image
                                                src={`https://flagcdn.com/w40/${node.geo.country_code.toLowerCase()}.png`}
                                                alt={node.geo.country_name || 'country flag'}
                                                width={24}
                                                height={16}
                                                className="rounded-none"
                                            />
                                        )}
                                        <span>{node.geo.country_name || 'N/A'}</span>
                                        </div>
                                    </InfoItem>
                                   <InfoItem label="City" value={node.geo.city} />
                                   <InfoItem label="Region" value={node.geo.region} />
                                   <InfoItem label="Timezone" value={node.geo.timezone} />
                                   <InfoItem label="ASN" value={node.geo.asn} />
                                   <InfoItem label="Organization" value={node.geo.org} colSpan={2}/>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </ScrollArea>
             <SheetFooter className="p-4 border-t bg-card">
                <Button onClick={handleExport} className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Export as HTML
                </Button>
            </SheetFooter>
        </div>
    );
}

function InfoItem({ icon: Icon, label, value, children, mono = false, colSpan = 1, canCopy = false }: { icon?: React.ElementType, label: string, value?: string | number | null, children?: React.ReactNode, mono?: boolean, colSpan?: number, canCopy?: boolean }) {
  const finalValue = value === null || value === undefined ? 'N/A' : String(value);
  
  return (
    <div className={cn("flex flex-col gap-1", colSpan === 2 && 'col-span-2')}>
      <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
        {Icon && <Icon className="w-3.5 h-3.5" />}
        {label}
      </p>
      {children ? (
        <div className="text-card-foreground font-medium">{children}</div>
      ) : (
        <div className="flex items-center gap-2">
           <p className={cn("text-card-foreground font-medium break-words", mono ? 'font-mono text-xs' : '')}>
            {finalValue}
           </p>
           {canCopy && value && <CopyButton value={finalValue} />}
        </div>
      )}
    </div>
  )
}


function CopyButton({ value }: { value: string }) {
    const [hasCopied, setHasCopied] = useState(false);
    const { toast } = useToast();

    const handleCopy = () => {
        navigator.clipboard.writeText(value);
        setHasCopied(true);
        toast({
            description: "Copied to clipboard!",
            duration: 2000,
        });
        setTimeout(() => setHasCopied(false), 2000);
    };

    const Icon = hasCopied ? ClipboardCheck : Clipboard;
    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="h-6 w-6 text-muted-foreground hover:bg-transparent hover:text-foreground"
        >
            <Icon className="h-4 w-4" />
        </Button>
    );
}

    
