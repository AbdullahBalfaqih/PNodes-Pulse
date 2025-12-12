import { NextResponse } from 'next/server';
import { fetchPNodes } from '@/lib/node-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const nodes = await fetchPNodes();
    return NextResponse.json(nodes);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error(`Critical Error in /api/nodes route: ${errorMessage}`);
    // Even on error, return an empty array with a status 500. 
    // The client-side can decide how to handle an empty list vs. a failed request.
    return NextResponse.json({ error: 'Failed to fetch pNode data', details: errorMessage }, { status: 500 });
  }
}
