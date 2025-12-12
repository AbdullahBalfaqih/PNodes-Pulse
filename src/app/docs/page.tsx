

"use client";

import { Code, GitBranch, Layout, Server, Terminal, Shield, Workflow, ExternalLink, Box, Layers, Target, TestTube2, AlertTriangle, Cloud, Download, Copy } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { XandeumLogo } from "@/components/layout/xandeum-logo";
import { Button } from "@/components/ui/button";
import React from "react";
import { useToast } from "@/hooks/use-toast";

export default function DocsPage() {
    const mainContentRef = React.useRef<HTMLElement>(null);
    const { toast } = useToast();

    const handleExport = () => {
        if (!mainContentRef.current) return;
        const content = mainContentRef.current.innerHTML;
        const title = "pNode Pulse Documentation";

        const html = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <title>${title}</title>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 20px auto; padding: 20px; background-color: #f4f7f9; }
                    .report-header { text-align: center; margin-bottom: 2rem; }
                    .logo { height: 50px; width: auto; margin-bottom: 0.5rem; }
                    .report-title { font-size: 24px; color: #111; margin-bottom: 0.25rem; }
                    .report-subtitle { color: #777; font-size: 14px; margin: 0; }
                    .docs-main { background-color: #fff; padding: 2rem; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
                    h2 { font-size: 1.8rem; color: #111; padding-bottom: 10px; margin-top: 30px; border-bottom: 2px solid #eee; }
                    h3 { font-size: 1.25rem; }
                    pre { background-color: #2d2d2d; color: #f8f8f2; border: 1px solid #ccc; border-radius: 8px; padding: 1rem; margin: 1.5rem 0; overflow-x: auto; font-size: 0.875rem; }
                    code { font-family: "SF Mono", "Fira Code", "Fira Mono", "Roboto Mono", monospace; }
                    table { width: 100%; border-collapse: collapse; margin: 2rem 0; }
                    th, td { padding: 0.75rem 1rem; border: 1px solid #ddd; text-align: left; }
                    th { background-color: #f2f2f2; }
                    .badge { display: inline-block; padding: .25em .6em; font-size: 75%; font-weight: 700; line-height: 1; text-align: center; white-space: nowrap; vertical-align: baseline; border-radius: .25rem; color: #fff; }
                    .badge-destructive { background-color: #dc3545; }
                </style>
            </head>
            <body>
                 <div class="report-header">
                    <svg class="logo" viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg"><g><path d="M 15,70 H 35 L 75,30 Q 80,25 75,20 L 75,20 H 55 L 15,60 Q 10,65 15,70 Z" fill="#FFC107"></path><path d="M 15,20 H 35 L 75,60 Q 80,65 75,70 L 75,70 H 55 L 15,30 Q 10,25 15,20 Z" fill="#00Deb5"></path><path d="M 35,40 L 45,50 L 55,40 L 45,30 Z" fill="#AB47BC"></path></g></svg>
                    <h1 class="report-title">pNode Pulse | ${title}</h1>
                    <p class="report-subtitle">XANDEUM EXPLORER</p>
                </div>
                <div class="docs-main">${content}</div>
            </body>
            </html>
        `;

        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'pnode-pulse-documentation.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleCopy = () => {
        if (mainContentRef.current) {
            navigator.clipboard.writeText(mainContentRef.current.innerText)
                .then(() => {
                    toast({ description: "Documentation content copied to clipboard!" });
                })
                .catch(err => {
                    console.error('Failed to copy text: ', err);
                    toast({ variant: 'destructive', description: "Failed to copy content." });
                });
        }
    };


    return (
        <div className="p-4 md:p-6">
            <header className="docs-header flex items-center justify-between">
                <div className="flex items-start gap-4">
                    <XandeumLogo className="h-12 w-12" />
                    <div>
                        <h1 className="text-4xl font-bold text-primary">pNode Pulse Documentation</h1>
                        <p className="text-muted-foreground text-lg">The complete guide to the Xandeum Network Dashboard</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={handleExport}>
                        <Download className="mr-2 h-4 w-4" />
                        Export as HTML
                    </Button>
                    <Button variant="outline" onClick={handleCopy}>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Content
                    </Button>
                </div>
            </header>

            <div className="docs-content">
                <aside className="docs-toc">
                    <h3>On this page</h3>
                    <ul>
                        <li><a href="#introduction">Introduction</a></li>
                        <li><a href="#architecture">Architecture</a></li>
                        <li><a href="#features">Features Overview</a></li>
                        <li><a href="#api">API Endpoints</a></li>
                        <li><a href="#synthetic-metrics">Synthetic Metrics</a></li>
                        <li><a href="#components">Frontend Components</a></li>
                        <li><a href="#setup">Installation & Setup</a></li>
                        <li><a href="#deployment">Deployment</a></li>
                        <li><a href="#security">Security & Limitations</a></li>
                        <li><a href="#future-work">Future Work</a></li>
                    </ul>
                </aside>

                <main className="docs-main" ref={mainContentRef}>
                    <section id="introduction">
                        <h2><Layout className="inline-block mr-2" />1. Introduction</h2>
                        <p>pNode Pulse is a comprehensive, real-time analytics and monitoring dashboard for the Xandeum pNode network. It provides node operators, network validators, and community explorers with the tools to observe network health, node performance, and geographic distribution.</p>
                        <p>This dashboard is built on the principle of data realism, consuming only publicly available information from the Xandeum gossip protocol and augmenting it with carefully calculated synthetic metrics to provide a holistic view of the network's state.</p>
                    </section>

                    <section id="architecture">
                        <h2><Workflow className="inline-block mr-2" />2. Architecture</h2>
                        <p>The dashboard is a modern web application built with a focus on performance, real-time updates, and a clean user experience.</p>
                        <div className="architecture-diagram">
                            <div className="arch-box frontend"><Cloud size={32} /><br /><strong>Frontend</strong><p>Next.js, React, ShadCN, TailwindCSS</p></div>
                            <div className="arch-arrow">→</div>
                            <div className="arch-box backend"><Server size={32} /><br /><strong>Backend</strong><p>Next.js API Routes</p></div>
                            <div className="arch-arrow">→</div>
                            <div className="arch-box data-sources">
                                <div className="data-source"><strong>Xandeum Network</strong><span>(Gossip Protocol)</span></div>
                                <div className="data-source"><strong>Geolocation API</strong><span>(ipapi.co)</span></div>
                                <div className="data-source"><strong>Polling Service</strong><span>(Synthetic Metrics)</span></div>
                            </div>
                        </div>
                        <ul>
                            <li><strong>Frontend:</strong> A Next.js 14 application using the App Router, React 19, and server components for fast initial loads. UI is built with ShadCN/UI and styled with Tailwind CSS.</li>
                            <li><strong>Backend:</strong> Next.js API Routes serve as the backend, fetching and processing data before sending it to the client.</li>
                            <li><strong>Data Polling Engine:</strong> A server-side module (`pnodeHealth.ts`) periodically polls nodes to generate synthetic metrics like latency and reachability.</li>
                            <li><strong>IP Geolocation:</strong> The backend uses a third-party service (ipapi.co) to resolve IP addresses to geographic locations. This data is cached to minimize API calls.</li>
                        </ul>
                    </section>

                    <section id="features">
                        <h2><Layers className="inline-block mr-2" />3. Features Overview</h2>
                        <div className="feature-grid">
                            <div className="feature-card">
                                <h3>Node Health</h3>
                                <p>A dedicated dashboard showing real-time health metrics, including reachability, latency, and a calculated Health Score. Uses mock data for metrics not available via gossip.</p>
                            </div>
                            <div className="feature-card">
                                <h3>Storage Map</h3>
                                <p>A global, interactive map visualizing the geographic distribution of all pNodes. Markers are color-coded based on online/offline status.</p>
                            </div>
                            <div className="feature-card">
                                <h3>Network Explorer</h3>
                                <p>The main dashboard provides an overview of the network, with statistics on node versions, country distribution, and a searchable/sortable table of all discovered nodes.</p>
                            </div>
                            <div className="feature-card">
                                <h3>Live Price Chart</h3>
                                <p>The pricing page includes a live candlestick chart for the Xandeum token price, pulling data from GeckoTerminal.</p>
                            </div>
                        </div>
                    </section>

                    <section id="api">
                        <h2><GitBranch className="inline-block mr-2" />4. API Endpoints</h2>
                        <p>The dashboard relies on a set of internal API routes to serve data to the frontend.</p>

                        <div className="api-endpoint">
                            <h4><code>GET /api/nodes</code></h4>
                            <p>Returns a list of all discovered pNodes with their gossip and geolocation data.</p>
                            <Badge variant="secondary">Data Source: Xandeum Gossip + Geolocation API</Badge>
                            <details>
                                <summary>Example Response</summary>
                                <pre><code>{`[
  {
    "id": "8K...H5",
    "name": "pNode 8K...H5...",
    "status": "online",
    "version": "1.19.0",
    "rpcAddress": "192.190.136.35:8899",
    "gossipAddress": "192.190.136.35:8001",
    "tpuAddress": "192.190.136.35:8002",
    "shredVersion": 54321,
    "geo": {
      "ip": "192.190.136.35",
      "country_name": "United States",
      "country_code": "US",
      "city": "Ashburn",
      // ... other geo fields
    }
  }
]`}</code></pre>
                            </details>
                        </div>

                        <div className="api-endpoint">
                            <h4><code>GET /api/health</code></h4>
                            <p>Returns an array of health metrics for each pNode. <strong>Note:</strong> This endpoint currently serves mock data.</p>
                            <Badge variant="destructive">Data Source: Synthetic / Mock</Badge>
                            <details>
                                <summary>Example Response</summary>
                                <pre><code>{`[
  {
    "id": "G5QXt6hy",
    "timestamp": 1721234567890,
    "reachable": true,
    "latencyMs": 55,
    "uptimeSeconds": 86400,
    "peers": 88,
    "version": "1.19.0",
    "cpuPct": 25,
    "ramPct": 60,
    "diskPct": 45,
    "healthScore": 92
  }
]`}</code></pre>
                            </details>
                        </div>
                    </section>

                    <section id="synthetic-metrics">
                        <h2><TestTube2 className="inline-block mr-2" />5. Synthetic Metrics</h2>
                        <p>To provide a more complete picture of network health, pNode Pulse generates several "synthetic" metrics. These are not sourced from the Xandeum network directly but are calculated by our backend. It is crucial to understand their origin.</p>

                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Metric</th>
                                        <th>How it's measured</th>
                                        <th>Real or Synthetic?</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td><strong>Node Status</strong></td>
                                        <td>Inferred from the presence of an RPC port in gossip data.</td>
                                        <td><Badge>Real (Inferred)</Badge></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Health Score</strong></td>
                                        <td>A weighted formula based on reachability, latency, and (mock) resource usage.</td>
                                        <td><Badge variant="destructive">Synthetic</Badge></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Latency</strong></td>
                                        <td>(Simulated) A random value is generated to simulate network latency.</td>
                                        <td><Badge variant="destructive">Synthetic</Badge></td>
                                    </tr>
                                    <tr>
                                        <td><strong>CPU/RAM/Disk %</strong></td>
                                        <td>(Simulated) Random percentages are generated.</td>
                                        <td><Badge variant="destructive">Synthetic</Badge></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <h4>Health Score Formula</h4>
                        <p>The health score is a number between 0 and 100, calculated as a weighted average of several factors:</p>
                        <pre><code>Health Score = (
                            Reachable * 25 +
                            Uptime * 20 +
                            (1 - Latency) * 15 +
                            (1 - CPU) * 10 +
                            (1 - RAM) * 10 +
                            (1 - Disk) * 10
                            ) / Total_Weights</code></pre>
                        <p className="text-sm text-muted-foreground">Note: All values are normalized to a 0-1 scale before being weighted. The system currently uses mock data for uptime and resource usage.</p>
                    </section>

                    <section id="components">
                        <h2><Code className="inline-block mr-2" />6. Frontend Components</h2>
                        <p>The UI is composed of several key React components:</p>
                        <ul>
                            <li><code>DashboardClient</code>: The main component for the network explorer, including stat cards and the node table.</li>
                            <li><code>HealthDashboard</code>: Manages the UI for the pNode Health page.</li>
                            <li><code>StorageMapClient</code>: Manages the state and UI for the global map page.</li>
                            <li><code>NodeDetails</code>: A side sheet that displays detailed information about a selected node.</li>
                            <li><code>StatCardV2</code> & <code>HealthStatCard</code>: Reusable components for displaying key metrics.</li>
                        </ul>
                    </section>

                    <section id="setup">
                        <h2><Terminal className="inline-block mr-2" />7. Installation & Setup</h2>
                        <ol>
                            <li><strong>Clone the repository:</strong><br /><pre><code>git clone &lt;repository-url&gt;</code></pre></li>
                            <li><strong>Install dependencies:</strong><br /><pre><code>npm install</code></pre></li>
                            <li>
                                <strong>Environment Variables:</strong><br />
                                <p>This project uses a <code>.env</code> file for configuration. The key variable is <code>NEXT_PUBLIC_USE_REAL_DATA</code>, which toggles between fetching live Xandeum network data and using local mock data.</p>
                                <pre><code># Set to 'true' to hit the live Xandeum devnet RPC and ipapi.co
                                    # Set to 'false' to use generated mock data for faster development
                                    NEXT_PUBLIC_USE_REAL_DATA='false'</code></pre>
                            </li>
                            <li><strong>Run the development server:</strong><br /><pre><code>npm run dev</code></pre></li>
                        </ol>
                        <p>The application will be available at <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer">http://localhost:3000</a>.</p>
                    </section>

                    <section id="deployment">
                        <h2><Cloud className="inline-block mr-2" />8. Deployment</h2>
                        <p>The application is a standard Next.js project and can be deployed to any platform that supports Node.js.</p>
                        <ul>
                            <li><strong>Vercel/Netlify:</strong> Connect your Git repository for seamless, automated deployments.</li>
                            <li><strong>Firebase App Hosting:</strong> An <code>apphosting.yaml</code> file is included for easy deployment to Firebase App Hosting.</li>
                            <li><strong>Docker:</strong> A <code>Dockerfile</code> can be created to containerize the application for deployment on any cloud provider.</li>
                        </ul>
                    </section>

                    <section id="security">
                        <h2><Shield className="inline-block mr-2" />9. Security & Limitations</h2>
                        <h4>Security Notes</h4>
                        <ul>
                            <li>The dashboard only consumes public gossip data and makes no authenticated or private RPC calls.</li>
                            <li>No private keys or sensitive credentials are required or stored.</li>
                        </ul>
                        <h4><AlertTriangle className="inline-block mr-2" />Limitations</h4>
                        <ul>
                            <li><strong>No Real Storage Metrics:</strong> This is the most significant limitation. The dashboard CANNOT display storage capacity, usage, or file information, as Xandeum does not expose this data publicly.</li>
                            <li><strong>Resource Metrics are Synthetic:</strong> CPU, RAM, and Disk utilization metrics are currently simulated. For real metrics, a dedicated agent would need to be installed on each pNode.</li>
                            <li><strong>Latency is Approximate:</strong> The latency metric is simulated. Real-world latency would require a distributed polling infrastructure.</li>
                        </ul>
                    </section>

                    <section id="future-work">
                        <h2><Target className="inline-block mr-2" />10. Future Work</h2>
                        <ul>
                            <li><strong>Node Agent:</strong> Develop a lightweight, optional agent that node operators can install to report real CPU, RAM, and disk metrics to the dashboard.</li>
                            <li><strong>Historical Data & Uptime:</strong> Implement a database (e.g., Postgres or TimescaleDB) to store historical node status, allowing for accurate uptime tracking and historical performance analysis.</li>
                            <li><strong>Advanced Alerts:</strong> Integrate with notification services (like PagerDuty, Slack, or email) to send real-time alerts to node operators.</li>
                            <li><strong>Real Storage API:</strong> If Xandeum exposes a public storage metrics API in the future, integrate it to provide real storage analytics.</li>
                        </ul>
                    </section>
                </main>
            </div>
        </div>
    );
}
