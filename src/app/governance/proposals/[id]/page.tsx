import { ProposalClient } from '@/components/governance/proposal-client';
import { notFound } from 'next/navigation';
import { getProposalById } from '@/lib/gov-data';
import type { Proposal } from '@/lib/gov-types';

type PageProps = {
    params: { id: string };
}

async function getInitialProposal(id: string): Promise<{ proposal: Proposal | null, hasError: boolean }> {
    try {
        // Fetch data directly on the server instead of via API route
        const proposal = getProposalById(id);

        if (!proposal) {
            // Let the client component handle the notFound() call
            return { proposal: null, hasError: false };
        }

        return { proposal, hasError: false };
    } catch (error) {
        console.error(`Error fetching proposal ${id}:`, error);
        return { proposal: null, hasError: true };
    }
}

export default async function ProposalDetailsPage({ params }: PageProps) {
    const { proposal, hasError } = await getInitialProposal(params.id);

    // If the proposal is null and there was no fetch error, it's a 404.
    if (!proposal && !hasError) {
        notFound();
    }

    return (
        <div className="p-4 md:p-6">
            <ProposalClient initialProposal={proposal} hasError={hasError} />
        </div>
    );
}
