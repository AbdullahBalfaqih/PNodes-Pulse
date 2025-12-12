
import { GovernanceClient } from '@/components/governance/governance-client';
import { getProposals, getActivityLog } from '@/lib/gov-data';
import type { Proposal, Activity } from '@/lib/gov-types';

// This is a server component to fetch initial data
async function getInitialData(): Promise<{ initialProposals: Proposal[], initialActivity: Activity[], hasError: boolean }> {
    try {
        // By calling the data functions directly on the server, we avoid the fragile fetch to our own API.
        const proposals = getProposals();
        const activity = getActivityLog();

        return { initialProposals: proposals, initialActivity: activity, hasError: false };
    } catch (error) {
        console.error("Error fetching initial governance data:", error);
        return { initialProposals: [], initialActivity: [], hasError: true };
    }
}


export default async function GovernancePage() {
    const { initialProposals, initialActivity, hasError } = await getInitialData();

    return (
        <div className="p-4 md:p-6">
            <GovernanceClient
                initialProposals={initialProposals}
                initialActivity={initialActivity}
                hasError={hasError}
            />
        </div>
    );
}
