import { NextResponse } from 'next/server';
import { addVote } from '@/lib/gov-data';
import type { VoteType } from '@/lib/gov-types';

type RouteParams = {
    params: {
        id: string;
    }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id: proposalId } = params;
    const body = await request.json();

    const { decision, voterId } = body as { decision: VoteType, voterId: string };
    
    if (!decision || !voterId) {
      return NextResponse.json({ error: 'Missing decision or voterId' }, { status: 400 });
    }

    if (!['for', 'against', 'abstain'].includes(decision)) {
        return NextResponse.json({ error: 'Invalid vote decision' }, { status: 400 });
    }

    const updatedProposal = addVote(proposalId, {
      decision,
      voterId,
      weight: 1, // Synthetic weight
    });

    if (!updatedProposal) {
      return NextResponse.json({ error: 'Proposal not found or voting is not active' }, { status: 404 });
    }

    return NextResponse.json(updatedProposal);
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json({ error: 'Failed to cast vote', details: message }, { status: 500 });
  }
}
