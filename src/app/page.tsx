import { DashboardClient } from '@/components/dashboard/dashboard-client';
import { getPNodes } from '@/lib/data';

// We fetch initial data on the server to provide a fast initial load.
// The client will then take over fetching updated data.
async function getInitialData() {
  try {
    // The getPNodes function now handles fetching and returns an object
    // It will return mock data because NEXT_PUBLIC_USE_REAL_DATA is 'false'
    const { nodes, hasError } = await getPNodes();
    return { initialNodes: nodes, hasInitialError: hasError };
  } catch (error) {
    console.error(`Error in getInitialData:`, error);
    return { initialNodes: [], hasInitialError: true };
  }
}


export default async function Home() {
  const { initialNodes, hasInitialError } = await getInitialData();

  return (
    <div className="p-4 md:p-6">
      <DashboardClient initialNodes={initialNodes} hasInitialError={hasInitialError} />
    </div>
  );
}
