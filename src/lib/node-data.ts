import type { PNode, GeoInfo } from '@/lib/types';
import { XandeumClient, type PNodeInfo } from '@/lib/xandeum-client';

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
    
    // In case of a catastrophic failure to fetch real data, return an empty array.
    // This ensures the build doesn't fail and the app can still render, albeit with a "connection error" message.
    return [];
  }
}
