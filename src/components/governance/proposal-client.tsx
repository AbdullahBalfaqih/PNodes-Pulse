"use client";

import { useState, useEffect } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { Proposal, Comment as CommentType, VoteType } from '@/lib/gov-types';
import { notFound, useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, ArrowLeft, User, Clock, Check, X, Minus } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatusBadge } from './status-badge';
import { CountdownTimer } from './countdown-timer';
import { VoteChart } from './vote-chart';
import { CommentsSection } from './comments-section';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

const fetcher = (url: string) => fetch(url).then(res => {
    if (res.status === 404) {
        return null; // Let SWR handle this as empty data
    }
    if (!res.ok) {
        throw new Error('Failed to fetch data');
    }
    return res.json();
});

interface ProposalClientProps {
  initialProposal: Proposal | null;
  hasError: boolean;
}

export function ProposalClient({ initialProposal, hasError }: ProposalClientProps) {
    const router = useRouter();
    const { toast } = useToast();
    const { mutate } = useSWRConfig();
    const [isVoting, setIsVoting] = useState(false);
    
    // Assume a mock user is logged in
    const mockUserId = 'user-1';

    const { data: proposal, error: swrError } = useSWR<Proposal | null>(
        initialProposal ? `/api/gov/proposals/${initialProposal.id}` : null,
        fetcher,
        {
            fallbackData: initialProposal,
            refreshInterval: 10000,
        }
    );

    useEffect(() => {
        // If fetch returns 404, SWR data will be null.
        if (proposal === null && !hasError) {
          notFound();
        }
    }, [proposal, hasError]);
    
    const isError = hasError || swrError;
    const isLoading = !proposal && !isError;
    
    const handleVote = async (decision: VoteType) => {
        if (!proposal || proposal.status !== 'active') return;

        setIsVoting(true);
        try {
            const res = await fetch(`/api/gov/proposals/${proposal.id}/vote`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ decision, voterId: mockUserId }),
            });
            
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to cast vote.');
            }

            const updatedProposal = await res.json();
            mutate(`/api/gov/proposals/${proposal.id}`, updatedProposal, false); // Update local SWR cache

            toast({
                title: 'Vote Cast!',
                description: `Your vote "${decision}" has been recorded.`,
            });

        } catch (error) {
            const message = error instanceof Error ? error.message : "An unknown error occurred";
            toast({
                variant: 'destructive',
                title: 'Vote Failed',
                description: message,
            });
        } finally {
            setIsVoting(false);
        }
    };


    if (isLoading) {
        return <ProposalSkeleton />;
    }

    if (isError || !proposal) {
        return (
            <div className="max-w-4xl mx-auto">
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                        { hasError ? "Could not connect to the server." : "Failed to load proposal data." }
                    </AlertDescription>
                     <Button variant="outline" size="sm" className="mt-4" onClick={() => router.push('/governance')}>
                        Back to Governance
                    </Button>
                </Alert>
            </div>
        );
    }
    
    // Once we have a proposal, we can safely assume it's not null.
    const safeProposal = proposal!;

    return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
            <div className="flex">
                <Link href="/governance">
                    <Button variant="ghost">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Proposals
                    </Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-primary">{safeProposal.category}</p>
                                    <CardTitle className="text-2xl lg:text-3xl !mt-1">{safeProposal.title}</CardTitle>
                                </div>
                                <StatusBadge status={safeProposal.status} />
                            </div>
                             <CardDescription className="flex items-center gap-4 text-xs pt-3">
                                <span className="flex items-center gap-1.5"><User className="h-3 w-3" /> By {safeProposal.createdBy}</span>
                                <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> Ends in <CountdownTimer deadline={safeProposal.deadline} /></span>
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div
                                className="prose prose-sm dark:prose-invert max-w-none"
                                dangerouslySetInnerHTML={{ __html: safeProposal.description.replace(/\n/g, '<br/>') }} // Basic markdown
                            />
                        </CardContent>
                    </Card>

                    <CommentsSection 
                        proposalId={safeProposal.id} 
                        initialComments={safeProposal.comments} 
                        mockUser={{ id: mockUserId, name: 'Alice', avatar: 'https://i.pravatar.cc/150?u=alice' }}
                    />
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Cast Your Vote</CardTitle>
                            <CardDescription>Your vote is final and cannot be changed.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 gap-2">
                             <Button size="lg" onClick={() => handleVote('for')} disabled={isVoting || safeProposal.status !== 'active'}>
                                <Check className="mr-2 h-4 w-4" /> Vote For
                            </Button>
                            <Button size="lg" variant="destructive" onClick={() => handleVote('against')} disabled={isVoting || safeProposal.status !== 'active'}>
                                <X className="mr-2 h-4 w-4" /> Vote Against
                            </Button>
                            <Button size="lg" variant="secondary" onClick={() => handleVote('abstain')} disabled={isVoting || safeProposal.status !== 'active'}>
                                <Minus className="mr-2 h-4 w-4" /> Abstain
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Current Results</CardTitle>
                        </CardHeader>
                        <CardContent>
                           <VoteChart votes={safeProposal.votes} />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </motion.div>
    );
}

function ProposalSkeleton() {
    return (
        <div>
            <div className="mb-6">
                <Skeleton className="h-10 w-48" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-6 w-1/4 mb-2" />
                            <Skeleton className="h-10 w-full mb-4" />
                            <Skeleton className="h-4 w-3/4" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Skeleton className="h-5 w-full" />
                            <Skeleton className="h-5 w-full" />
                            <Skeleton className="h-5 w-5/6" />
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><Skeleton className="h-8 w-1/3" /></CardHeader>
                        <CardContent><Skeleton className="h-40 w-full" /></CardContent>
                    </Card>
                </div>
                <div className="space-y-6">
                    <Card>
                         <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
                         <CardContent className="space-y-2">
                             <Skeleton className="h-12 w-full" />
                             <Skeleton className="h-12 w-full" />
                             <Skeleton className="h-12 w-full" />
                         </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
                        <CardContent><Skeleton className="h-48 w-full" /></CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
