import type { PNode } from "./types";
import { fetchPNodes } from "./node-data";

// This function is guaranteed to return an array, even if the API fails.
// In case of a critical failure, it will return an empty array and set hasError to true.
export async function getPNodes(): Promise<{nodes: PNode[], hasError: boolean}> {
  try {
    // By calling the data-fetching logic directly, we avoid the fragile server-side fetch to our own API.
    const nodes = await fetchPNodes();
    return { nodes, hasError: false };

  } catch (error) {
    // This catch block now handles errors from the direct data-fetching logic (e.g., from the XandeumClient).
    console.error("CRITICAL: Failed to fetch p-node data directly.", error);
    
    // Return an empty array and signal that a severe error occurred.
    return { nodes: [], hasError: true };
  }
}
