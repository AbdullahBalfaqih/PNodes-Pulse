import { NextResponse } from 'next/server';
import { getProposals } from '@/lib/gov-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const proposals = getProposals();
    return NextResponse.json(proposals);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch proposals' }, { status: 500 });
  }
}
