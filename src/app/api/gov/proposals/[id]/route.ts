import { NextResponse } from 'next/server';
import { getProposalById } from '@/lib/gov-data';

export const dynamic = 'force-dynamic';

type RouteParams = {
    params: {
        id: string;
    }
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = params;
    const proposal = getProposalById(id);

    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
    }

    return NextResponse.json(proposal);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch proposal' }, { status: 500 });
  }
}
