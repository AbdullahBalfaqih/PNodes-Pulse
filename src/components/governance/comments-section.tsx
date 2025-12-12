"use client";
import { useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { Comment as CommentType } from '@/lib/gov-types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';

interface CommentsSectionProps {
    proposalId: string;
    initialComments: CommentType[];
    mockUser: { id: string, name: string, avatar: string };
}

export function CommentsSection({ proposalId, initialComments, mockUser }: CommentsSectionProps) {
    const { toast } = useToast();
    const { mutate } = useSWRConfig();
    const [newComment, setNewComment] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // We use the proposal SWR key to get automatic updates when the proposal data is refetched.
    const proposalSWRKey = `/api/gov/proposals/${proposalId}`;
    const { data } = useSWR<{ comments: CommentType[] }>(proposalSWRKey);
    const comments = data?.comments || initialComments;

    const handleAddComment = async () => {
        if (!newComment.trim()) return;

        setIsSubmitting(true);
        try {
            const res = await fetch(`/api/gov/proposals/${proposalId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    content: newComment,
                    authorId: mockUser.id,
                    authorName: mockUser.name,
                    authorAvatar: mockUser.avatar,
                }),
            });
            if (!res.ok) throw new Error('Failed to post comment');

            const savedComment = await res.json();
            
            // Optimistically update the UI and revalidate.
            mutate(proposalSWRKey, (currentData: any) => ({
                ...currentData,
                comments: [...(currentData.comments || []), savedComment],
            }), false);
            
            setNewComment("");
             toast({ title: "Comment posted!" });

        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "Could not post your comment." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Discussion</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                    {comments.map(comment => (
                        <div key={comment.id} className="flex items-start gap-4">
                            <Avatar>
                                <AvatarImage src={comment.authorAvatar} alt={comment.authorName} />
                                <AvatarFallback>{comment.authorName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <p className="font-semibold text-sm">{comment.authorName}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true })}
                                    </p>
                                </div>
                                <p className="text-sm text-muted-foreground">{comment.content}</p>
                            </div>
                        </div>
                    ))}
                    {comments.length === 0 && (
                        <p className="text-sm text-center text-muted-foreground py-4">No comments yet. Start the discussion!</p>
                    )}
                </div>
                <div className="space-y-2">
                    <Textarea 
                        placeholder="Add your comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        disabled={isSubmitting}
                    />
                    <div className="flex justify-end">
                        <Button onClick={handleAddComment} disabled={isSubmitting || !newComment.trim()}>
                            {isSubmitting ? 'Posting...' : 'Post Comment'}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
