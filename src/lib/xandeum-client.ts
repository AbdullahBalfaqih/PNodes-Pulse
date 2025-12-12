import { Connection, ContactInfo } from "@solana/web3.js";

// The official RPC endpoint for the Xandeum Devnet, as required.
export const XANDEUM_RPC_ENDPOINT = "https://api.devnet.xandeum.com:8899";

export interface PNodeInfo extends ContactInfo {
    // ContactInfo from @solana/web3.js includes: pubkey, gossip, tpu, rpc, version.
}

export class XandeumClient {
    private connection: Connection;

    constructor(endpoint: string = XANDEUM_RPC_ENDPOINT) {
        this.connection = new Connection(endpoint, "confirmed");
    }

    /**
     * Fetches the list of pNodes via gossip using the official getClusterNodes method.
     */
    async getPNodes(): Promise<PNodeInfo[]> {
        console.log(`Fetching cluster nodes from: ${this.connection.rpcEndpoint}`);
        try {
            const nodes = await this.connection.getClusterNodes();
            if (!nodes || nodes.length === 0) {
                console.warn("getClusterNodes returned an empty or null array.");
            }
            return nodes;
        } catch (error) {
            console.error("Failed to fetch pNodes via getClusterNodes:", error);
            // Re-throw the error to be handled by the API route.
            throw new Error("Failed to retrieve pNodes from Xandeum network via RPC.");
        }
    }
}
