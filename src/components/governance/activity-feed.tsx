"use client";

import { useState, useEffect } from 'react';
import { Activity } from "@/lib/gov-types";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { FileText, MessageSquare, ThumbsUp, GitMerge, CheckCircle, XCircle } from "lucide-react";

const activityIcons = {
    PROPOSAL_CREATED: FileText,
    VOTE_CAST: ThumbsUp,
    PROPOSAL_PASSED: CheckCircle,
    PROPOSAL_REJECTED: XCircle,
    COMMENT_ADDED: MessageSquare,
};

const activityText = (activity: Activity) => {
    switch (activity.type) {
        case 'PROPOSAL_CREATED':
            return <>New proposal: <Link href={`/governance/proposals/${activity.details.proposalId}`} className="font-semibold text-primary hover:underline">{activity.details.proposalTitle}</Link></>;
        case 'VOTE_CAST':
            return <>New <span className="font-semibold">{activity.details.voteType}</span> vote on <Link href={`/governance/proposals/${activity.details.proposalId}`} className="font-semibold text-primary hover:underline">{activity.details.proposalTitle}</Link></>;
        case 'PROPOSAL_PASSED':
            return <>Proposal passed: <Link href={`/governance/proposals/${activity.details.proposalId}`} className="font-semibold text-primary hover:underline">{activity.details.proposalTitle}</Link></>;
        case 'PROPOSAL_REJECTED':
             return <>Proposal rejected: <Link href={`/governance/proposals/${activity.details.proposalId}`} className="font-semibold text-primary hover:underline">{activity.details.proposalTitle}</Link></>;
        case 'COMMENT_ADDED':
            return <>{activity.details.authorName} commented on <Link href={`/governance/proposals/${activity.details.proposalId}`} className="font-semibold text-primary hover:underline">{activity.details.proposalTitle}</Link></>;
        default:
            return 'New activity';
    }
}

const TimeAgo = ({ timestamp }: { timestamp: string }) => {
    const [hasMounted, setHasMounted] = useState(false);
    useEffect(() => {
        setHasMounted(true);
    }, []);

    if (!hasMounted) {
        return <Skeleton className="h-4 w-20" />;
    }

    return (
        <>{formatDistanceToNow(new Date(timestamp), { addSuffix: true })}</>
    );
};


export function ActivityFeed({ activities, isLoading }: { activities?: Activity[], isLoading: boolean }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading && (
                    <div className="space-y-4">
                        {Array.from({ length: 5 }).map((_, i) => (
                             <div key={i} className="flex items-center space-x-4">
                                <Skeleton className="h-10 w-10 rounded-full" />
                                <div className="space-y-2">
                                <Skeleton className="h-4 w-[200px]" />
                                <Skeleton className="h-3 w-[100px]" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                {!isLoading && activities && (
                     <ul className="space-y-4">
                        {activities.slice(0, 7).map(activity => {
                            const Icon = activityIcons[activity.type] || GitMerge;
                             return (
                                <li key={activity.id} className="flex gap-4">
                                    <div className="flex-shrink-0">
                                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                                            <Icon className="h-5 w-5 text-muted-foreground" />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm">{activityText(activity)}</p>
                                        <div className="text-xs text-muted-foreground">
                                            <TimeAgo timestamp={activity.timestamp} />
                                        </div>
                                    </div>
                                </li>
                             )
                        })}
                    </ul>
                )}
                 {!isLoading && (!activities || activities.length === 0) && (
                    <p className="text-sm text-muted-foreground text-center py-4">No recent activity.</p>
                )}
            </CardContent>
        </Card>
    );
}
