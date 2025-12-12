import { getPNodes } from '@/lib/data';
import { HEALTH_CACHE } from '@/lib/pnodeHealth';
import type { PNode, GeoInfo } from '@/lib/types';
import type { PNodeMetrics } from '@/lib/pnodeHealth';
import { AnalyticsLoader } from './analytics-loader';


type CombinedData = PNode & Partial<PNodeMetrics>;

async function getInitialData() {
    try {
        const { nodes, hasError: nodesError } = await getPNodes();

        // The health data is from an in-memory cache on the server
        const healthData: PNodeMetrics[] = Object.values(HEALTH_CACHE);

        // The initial error state should only depend on the more critical p-node data fetch.
        // The health cache might be empty on the very first server start, which is not a critical error.
        return {
            initialNodes: nodes,
            initialHealthData: healthData,
            hasInitialError: nodesError,
        };
    } catch (error) {
        console.error(`Error in getInitialData for analytics:`, error);
        return { initialNodes: [], initialHealthData: [], hasInitialError: true };
    }
}

export default async function AnalyticsPage() {
    const { initialNodes, initialHealthData, hasInitialError } = await getInitialData();

    return (
        <div className="p-4 md:p-6">
            <AnalyticsLoader
                initialNodes={initialNodes}
                initialHealthData={initialHealthData}
                hasInitialError={hasInitialError}
            />
        </div>
    );
}
