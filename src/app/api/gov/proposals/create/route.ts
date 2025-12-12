import { NextResponse } from 'next/server';
import { createProposal } from '@/lib/gov-data';
import { add } from 'date-fns';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Basic validation
    if (!body.title || !body.description || !body.category || !body.durationDays) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    const deadline = add(new Date(), { days: parseInt(body.durationDays, 10) });

    const newProposalData = {
      title: body.title,
      description: body.description,
      category: body.category,
      createdBy: body.createdBy || 'user-anonymous', // Default to an anonymous user
      deadline: deadline.toISOString(),
      isFeatured: body.isFeatured || false,
    };

    const proposal = createProposal(newProposalData);
    return NextResponse.json(proposal, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json({ error: 'Failed to create proposal', details: message }, { status: 500 });
  }
}
