"use client";

import { Proposal } from "@/lib/gov-types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from './status-badge';
import Link from 'next/link';
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from 'date-fns';
import { Card } from "../ui/card";
import { CountdownTimer } from "./countdown-timer";

interface ProposalListProps {
    proposals?: Proposal[];
}

export function ProposalList({ proposals }: ProposalListProps) {
    const router = useRouter();

    if (!proposals || proposals.length === 0) {
        return (
            <Card className="flex items-center justify-center h-60">
                <p className="text-muted-foreground">No proposals match the current filter.</p>
            </Card>
        );
    }
    
    return (
        <Card>
            <Table>
                <TableHeader>
                    <TableRow className="bg-primary hover:bg-primary/90 border-primary/30">
                        <TableHead className="text-primary-foreground">Title</TableHead>
                        <TableHead className="hidden sm:table-cell text-primary-foreground">Category</TableHead>
                        <TableHead className="text-primary-foreground">Status</TableHead>
                        <TableHead className="hidden md:table-cell text-primary-foreground">Ends</TableHead>
                        <TableHead className="text-right text-primary-foreground">Votes</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {proposals.map(p => (
                        <TableRow key={p.id} onClick={() => router.push(`/governance/proposals/${p.id}`)} className="cursor-pointer">
                            <TableCell>
                                <p className="font-semibold">{p.title}</p>
                                <p className="text-xs text-muted-foreground">by {p.createdBy}</p>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">{p.category}</TableCell>
                            <TableCell><StatusBadge status={p.status} /></TableCell>
                            <TableCell className="hidden md:table-cell">
                                { p.status === 'active' 
                                    ? <CountdownTimer deadline={p.deadline} />
                                    : formatDistanceToNow(new Date(p.deadline), { addSuffix: true })
                                }
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">
                                <div className="flex flex-col items-end">
                                    <span className="text-green-500">For: {p.votes.for}</span>
                                    <span className="text-red-500">Against: {p.votes.against}</span>
                                    <span className="text-gray-500">Abstain: {p.votes.abstain}</span>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Card>
    );
}
