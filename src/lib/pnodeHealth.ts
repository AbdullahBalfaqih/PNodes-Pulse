// Server-side logic for pNode health monitoring
import net from 'net';

export type PNode = {
  id: string;
  rpc: string; // ip:port
};

export type PNodeMetrics = {
  id: string;
  timestamp: number;
  reachable: boolean;
  latencyMs?: number;
  version?: string;
  uptimeSeconds?: number;
  peers?: number;
  syncStatus?: 'synced' | 'syncing' | 'stalled' | 'unknown';
  cpuPct?: number;
  ramPct?: number;
  diskPct?: number;
  healthScore: number;
};

// ----------- Configure your nodes here -----------
export const PNODES: PNode[] = [
  { id: "G5QXt6hy", rpc: "192.190.136.35:8899" },
  { id: "CVRUtNJR", rpc: "86.123.186.61:8899" },
  { id: "2BHSDVqA", rpc: "185.8.104.241:8899" },
  { id: "96wn2RrH", rpc: "209.192.206.52:8899" },
  { id: "A1ET8vUi", rpc: "162.0.210.243:8899" },
  { id: "59sDZCat", rpc: "212.56.43.38:8899" },
  { id: "5PW1SsXf", rpc: "209.192.207.236:8899" },
  { id: "F43ymZsQ", rpc: "86.123.186.184:8899" },
  { id: "T4CLSWRB", rpc: "188.214.128.152:8899" },
  { id: "9LfpRyL9", rpc: "70.29.128.140:8899" },
  { id: "K72McH6m", rpc: "86.15.187.1:8899" },
  { id: "G6x4w89T", rpc: "209.192.219.188:8899" },
  { id: "7QKGDsvY", rpc: "74.208.201.137:8899" },
  { id: "2bKWgNbm", rpc: "206.255.240.178:8899" },
  { id: "7BQzyZWi", rpc: "75.67.131.238:8899" },
  { id: "JrMz3vvN", rpc: "83.104.68.114:8899" },
  { id: "BEpxGujR", rpc: "203.184.40.164:8899" },
  { id: "3UHKVUNd", rpc: "83.177.188.75:8899" },
  { id: "9HKXdh8V", rpc: "67.223.119.41:8899" },
  { id: "DiEyTNni", rpc: "186.233.187.211:8899" },
  { id: "4jukF893", rpc: "23.83.67.172:8899" },
];

// ----------- In-memory cache for mock data -----------
export let HEALTH_CACHE: Record<string, PNodeMetrics> = {};

// ----------- Health score calculation -----------
export function calcHealth(m: Partial<PNodeMetrics>): number {
  const reachW = 25, uptimeW = 20, latencyW = 15;
  const cpuW = 10, ramW = 10, diskW = 10;

  const reachable = m.reachable ? 1 : 0;
  const uptimePct = m.uptimeSeconds ? Math.min(m.uptimeSeconds / (24*3600), 1) : 0;
  const latencyNorm = m.latencyMs ? Math.min(m.latencyMs/500,1) : 1;
  const cpuScore = m.cpuPct != null ? Math.max(0,1-m.cpuPct/100):1;
  const ramScore = m.ramPct != null ? Math.max(0,1-m.ramPct/100):1;
  const diskScore = m.diskPct != null ? Math.max(0,1-m.diskPct/100):1;

  const raw = reachW*reachable + uptimeW*uptimePct + latencyW*(1-latencyNorm) + cpuW*cpuScore + ramW*ramScore + diskW*diskScore;
  let totalW = reachW+uptimeW+latencyW;
  if(m.cpuPct!=null) totalW+=cpuW;
  if(m.ramPct!=null) totalW+=ramW;
  if(m.diskPct!=null) totalW+=diskW;

  return Math.round(Math.max(0, Math.min(100, (raw/totalW)*100)));
}


// ----------- Generate Mock Data -----------
const VERSIONS = ["1.18.2", "1.18.3", "1.19.0"];
function generateMockMetrics(node: PNode): PNodeMetrics {
    const isReachable = Math.random() > 0.1;
    const base: Partial<PNodeMetrics> = {
        id: node.id,
        timestamp: Date.now(),
        reachable: isReachable,
        latencyMs: isReachable ? Math.floor(20 + Math.random() * 280) : undefined,
    };

    if (isReachable) {
        base.version = VERSIONS[Math.floor(Math.random() * VERSIONS.length)];
        base.uptimeSeconds = Math.floor(Math.random() * 3600 * 48); // up to 48 hours
        base.peers = Math.floor(30 + Math.random() * 70);
        base.syncStatus = Math.random() > 0.05 ? 'synced' : 'syncing';
        
        // 70% chance to have resource metrics
        if (Math.random() > 0.3) {
            base.cpuPct = Math.floor(5 + Math.random() * 85);
            base.ramPct = Math.floor(20 + Math.random() * 70);
            base.diskPct = Math.floor(10 + Math.random() * 80);
        }
    }
    
    const metrics: PNodeMetrics = {
        ...base,
        healthScore: calcHealth(base),
    } as PNodeMetrics;
    
    return metrics;
}


// ----------- Poll all nodes (with mock data) -----------
export function pollAll(){
  const newCache: Record<string,PNodeMetrics> = {};
  PNODES.forEach(node => {
      const existing = HEALTH_CACHE[node.id];
      // Simulate some statefulness
      if (existing && Math.random() > 0.2) {
          // Update existing mock data slightly
          const updatedMetrics = { ...existing };
          updatedMetrics.timestamp = Date.now();
          if (updatedMetrics.reachable) {
             updatedMetrics.latencyMs = Math.max(20, (updatedMetrics.latencyMs || 100) + (Math.random() - 0.5) * 20);
             if (updatedMetrics.cpuPct) updatedMetrics.cpuPct = Math.max(5, Math.min(98, updatedMetrics.cpuPct + (Math.random() - 0.5) * 5));
             if (updatedMetrics.ramPct) updatedMetrics.ramPct = Math.max(20, Math.min(95, updatedMetrics.ramPct + (Math.random() - 0.5) * 3));
             updatedMetrics.peers = Math.max(10, (updatedMetrics.peers || 50) + Math.floor((Math.random() - 0.5) * 5));
             updatedMetrics.healthScore = calcHealth(updatedMetrics);
          }
          newCache[node.id] = updatedMetrics;
      } else {
          newCache[node.id] = generateMockMetrics(node);
      }
  });
  HEALTH_CACHE = newCache;
}

// ----------- Start polling loop -----------
if (typeof window === 'undefined') { // Ensure this runs only on the server
  setInterval(pollAll, 5000); // Poll every 5 seconds for more "live" feel
}
