import type { PNode, GeoInfo } from '@/lib/types';
import { XandeumClient, type PNodeInfo } from '@/lib/xandeum-client';

// Mock data generation
const MOCK_VERSIONS = ['1.18.2', '1.18.3', '1.19.0', '1.19.1'];
const MOCK_COUNTRIES: Omit<GeoInfo, 'ip'>[] = [
    { country_name: 'United States', country_code: 'US', continent_code: 'NA' },
    { country_name: 'Germany', country_code: 'DE', continent_code: 'EU' },
    { country_name: 'Singapore', country_code: 'SG', continent_code: 'AS' },
    { country_name: 'Brazil', country_code: 'BR', continent_code: 'SA' },
    { country_name: 'Japan', country_code: 'JP', continent_code: 'AS' },
    { country_name: 'United Kingdom', country_code: 'GB', continent_code: 'EU' },
    { country_name: 'Australia', country_code: 'AU', continent_code: 'OC' },
    { country_name: 'Canada', country_code: 'CA', continent_code: 'NA' },
    { country_name: 'France', country_code: 'FR', continent_code: 'EU' },
    { country_name: 'Netherlands', country_code: 'NL', continent_code: 'EU' },
];

let mockNodes: PNode[] = [];

function generateMockNodes() {
    if (mockNodes.length > 0) return mockNodes;
    
    const nodes: PNode[] = [];
    for (let i = 0; i < 50; i++) {
        const id = Math.random().toString(36).substring(2, 10);
        const status = Math.random() > 0.15 ? 'online' : 'offline';
        const geo = MOCK_COUNTRIES[i % MOCK_COUNTRIES.length];
        const ip = `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

        nodes.push({
            id: id,
            name: `pNode ${id.substring(0, 8)}...`,
            status: status,
            version: MOCK_VERSIONS[i % MOCK_VERSIONS.length],
            rpcAddress: status === 'online' ? `${ip}:8899` : null,
            gossipAddress: status === 'online' ? `${ip}:8001` : null,
            tpuAddress: status === 'online' ? `${ip}:8002` : null,
            shredVersion: Math.random() > 0.5 ? 12345 : 54321,
            geo: { ...geo, ip },
        });
    }
    mockNodes = nodes;
    return mockNodes;
}

// Function to simulate real-time status changes
function simulateRealTimeChanges(nodes: PNode[]): PNode[] {
    return nodes.map(node => {
        // 10% chance for a node to change status
        if (Math.random() < 0.1) {
            const newStatus = node.status === 'online' ? 'offline' : 'online';
            return { ...node, status: newStatus };
        }
        return node;
    });
}

// This function maps the raw ContactInfo from getClusterNodes to our internal PNode type.
async function mapPNodeInfoToPNode(pnodeInfo: PNodeInfo): Promise<PNode> {
  const hasRpc = !!pnodeInfo.rpc;
  const status = hasRpc ? 'online' : 'offline';
  
  // Safely extract IP address from gossip or rpc
  const contactAddress = pnodeInfo.gossip || pnodeInfo.rpc;
  const ip = contactAddress ? contactAddress.split(':')[0] : undefined;

  let geo: GeoInfo | undefined = undefined;
  if (ip) {
    try {
      // Direct fetch to the external geo IP service
      const geoRes = await fetch(`https://ipapi.co/${ip}/json/`, {
          headers: {
            'User-Agent': 'pNode-Pulse-Dashboard/1.0',
          },
          next: { revalidate: 3600 * 24 } // Cache for 24 hours
      });

      if (geoRes.ok) {
        const data = await geoRes.json();
        // ipapi.co returns an `error` field for private/invalid IPs
        if (!data.error) {
            geo = data;
        }
      } else {
         console.warn(`GeoIP lookup failed for IP ${ip} with status: ${geoRes.status}`);
      }
    } catch (e) {
      console.warn(`Could not fetch geo info for IP ${ip}`, e);
    }
  }

  return {
    id: pnodeInfo.pubkey,
    name: `pNode ${pnodeInfo.pubkey.substring(0, 8)}...`,
    status: status,
    version: pnodeInfo.version,
    rpcAddress: pnodeInfo.rpc,
    gossipAddress: pnodeInfo.gossip,
    tpuAddress: pnodeInfo.tpu,
    shredVersion: pnodeInfo.shredVersion,
    geo: geo,
  };
}

/**
 * This is the centralized function for fetching pNode data.
 * It can be called directly from server components or from API routes.
 */
export async function fetchPNodes(): Promise<PNode[]> {
  const useRealData = process.env.NEXT_PUBLIC_USE_REAL_DATA === 'true';

  if (useRealData) {
      try {
        const client = new XandeumClient();
        const pnodesInfo = await client.getPNodes();
        
        // Fetch geo info for all nodes in parallel
        const nodesPromises = pnodesInfo.map(mapPNodeInfoToPNode);
        let nodes = await Promise.all(nodesPromises);
        
        return nodes;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        console.error(`Error in fetchPNodes (real data): ${errorMessage}`);
        
        // Fallback to mock data on real data failure.
        // Re-throwing might be an option, but this ensures the app can still show something.
        console.warn("Falling back to mock data due to real data fetch failure.");
        const mockData = simulateRealTimeChanges(generateMockNodes());
        return mockData;
      }
  } else {
    // USE_REAL_DATA is false, so return mock data
    const mockData = simulateRealTimeChanges(generateMockNodes());
    return mockData;
  }
}
