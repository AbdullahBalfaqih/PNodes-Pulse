import { NextResponse } from 'next/server';
import { addComment } from '@/lib/gov-data';

type RouteParams = {
    params: {
        id: string;
    }
}

export async function POST(request: Request, { params }: RouteParams) {
    try {
        const { id: proposalId } = params;
        const body = await request.json();
        const { authorId, authorName, authorAvatar, content } = body;

        if (!authorId || !authorName || !content) {
            return NextResponse.json({ error: 'Missing required comment fields' }, { status: 400 });
        }
        
        const newComment = addComment(proposalId, {
            authorId,
            authorName,
            authorAvatar: authorAvatar || `https://i.pravatar.cc/150?u=${authorId}`,
            content
        });

        if (!newComment) {
            return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
        }

        return NextResponse.json(newComment, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "An unknown error occurred";
        return NextResponse.json({ error: 'Failed to add comment', details: message }, { status: 500 });
    }
}
