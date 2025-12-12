

"use client";

import * as React from 'react';
import useSWR from 'swr';
import { motion } from 'framer-motion';
import { Proposal, Activity } from '@/lib/gov-types';
import { NewGovStatCard } from './new-gov-stat-card';
import { ActivityFeed } from './activity-feed';
import { ProposalList } from './proposal-list';
import { Skeleton } from '../ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { AlertTriangle, Download, PlusCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '../ui/button';
import Link from 'next/link';

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface GovernanceClientProps {
  initialProposals: Proposal[];
  initialActivity: Activity[];
  hasError: boolean;
}

const generateGovernanceReportHTML = (proposals: Proposal[]) => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const proposalReports = proposals.map(p => {
        const commentsHTML = p.comments.map(c => `
            <div class="comment">
                <p><strong>${c.authorName}</strong> (${new Date(c.timestamp).toLocaleString()}):</p>
                <p>${c.content}</p>
            </div>
        `).join('') || '<p>No comments.</p>';

        return `
            <div class="proposal-card">
                <h2>${p.title} <span class="status status-${p.status}">${p.status}</span></h2>
                <div class="details-grid">
                    <div><span>ID:</span> ${p.id}</div>
                    <div><span>Category:</span> ${p.category}</div>
                    <div><span>Created By:</span> ${p.createdBy}</div>
                    <div><span>Deadline:</span> ${new Date(p.deadline).toLocaleString()}</div>
                </div>
                <div class="description">${p.description.replace(/\n/g, '<br/>')}</div>
                <div class="votes">
                    <h3>Votes</h3>
                    <p class="vote-for">For: ${p.votes.for}</p>
                    <p class="vote-against">Against: ${p.votes.against}</p>
                    <p class="vote-abstain">Abstain: ${p.votes.abstain}</p>
                </div>
                <div class="comments">
                    <h3>Comments</h3>
                    ${commentsHTML}
                </div>
            </div>
        `;
    }).join('');

    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Xandeum Governance Report</title>
            <style>
                body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 2rem; background-color: #f8f9fa; color: #343a40; }
                .container { max-width: 1000px; margin: auto; background: #fff; padding: 2rem; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.05); }
                .report-header { text-align: center; margin-bottom: 2rem; }
                .logo { height: 50px; width: auto; margin-bottom: 0.5rem; }
                h1 { font-size: 24px; color: #111; margin-bottom: 0.25rem; }
                .report-meta { color: #6c757d; margin:0; }
                .proposal-card { border: 1px solid #dee2e6; border-radius: 8px; padding: 1.5rem; margin-bottom: 2rem; }
                .proposal-card h2 { font-size: 1.5rem; margin-top: 0; display: flex; justify-content: space-between; align-items: center; }
                .status { font-size: 0.9rem; padding: 0.3rem 0.7rem; border-radius: 1rem; color: #fff; text-transform: capitalize; }
                .status-active { background-color: #0d6efd; }
                .status-passed { background-color: #198754; }
                .status-rejected { background-color: #dc3545; }
                .status-pending { background-color: #ffc107; color: #000; }
                .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.9rem; color: #495057; margin: 1rem 0; }
                .description { margin: 1.5rem 0; line-height: 1.6; }
                .votes, .comments { margin-top: 1.5rem; }
                h3 { font-size: 1.2rem; border-bottom: 1px solid #e9ecef; padding-bottom: 0.5rem; margin-bottom: 1rem; }
                .vote-for { color: #198754; }
                .vote-against { color: #dc3545; }
                .vote-abstain { color: #6c757d; }
                .comment { border-left: 3px solid #ffb700; padding-left: 1rem; margin-bottom: 1rem; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="report-header">
                     <svg class="logo" viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg"><g><path d="M 15,70 H 35 L 75,30 Q 80,25 75,20 L 75,20 H 55 L 15,60 Q 10,65 15,70 Z" fill="#FFC107"></path><path d="M 15,20 H 35 L 75,60 Q 80,65 75,70 L 75,70 H 55 L 15,30 Q 10,25 15,20 Z" fill="#00Deb5"></path><path d="M 35,40 L 45,50 L 55,40 L 45,30 Z" fill="#AB47BC"></path></g></svg>
                    <h1>pNode Pulse | Governance Report</h1>
                    <p class="report-meta">Generated on ${dateStr} at ${timeStr}</p>
                </div>
                ${proposalReports}
            </div>
        </body>
        </html>
    `;
};


export function GovernanceClient({ initialProposals, initialActivity, hasError }: GovernanceClientProps) {
  const { data: proposals, error: proposalsError } = useSWR<Proposal[]>('/api/gov/proposals', fetcher, {
    fallbackData: initialProposals,
    refreshInterval: 15000, // 15 seconds
  });

  const { data: activity, error: activityError } = useSWR<Activity[]>('/api/gov/activity', fetcher, {
    fallbackData: initialActivity,
    refreshInterval: 20000, // 20 seconds
  });

  const isError = hasError || proposalsError || activityError;
  const isLoading = !proposals && !proposalsError;

  const stats = React.useMemo(() => {
    if (!proposals) return { total: 0, active: 0, passed: 0, rejected: 0 };
    return {
      total: proposals.length,
      active: proposals.filter(p => p.status === 'active').length,
      passed: proposals.filter(p => p.status === 'passed').length,
      rejected: proposals.filter(p => p.status === 'rejected').length,
    };
  }, [proposals]);

  const handleGenerateReport = () => {
        if (!proposals) return;
        const htmlContent = generateGovernanceReportHTML(proposals);
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'governance-report.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load governance data. Please try refreshing the page.
        </AlertDescription>
      </Alert>
    );
  }

  const featuredProposal = proposals?.find(p => p.isFeatured && p.status === 'active');

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Governance</h1>
              <p className="text-muted-foreground">Participate in the future of the Xandeum network.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/governance/create">
              <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  New Proposal
              </Button>
            </Link>
            <Button variant="outline" onClick={handleGenerateReport}>
              <Download className="mr-2 h-4 w-4" />
              Generate Report
            </Button>
          </div>
      </header>
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[180px] rounded-2xl" />)
        ) : (
          <>
            <NewGovStatCard type="total" value={stats.total} label="Total Proposals" />
            <NewGovStatCard type="active" value={stats.active} label="Active" />
            <NewGovStatCard type="passed" value={stats.passed} label="Passed" />
            <NewGovStatCard type="rejected" value={stats.rejected} label="Rejected" />
          </>
        )}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <Tabs defaultValue="all">
                <div className="flex justify-between items-center mb-4">
                    <TabsList className="grid w-full max-w-md grid-cols-5">
                        <TabsTrigger value="all">All</TabsTrigger>
                        <TabsTrigger value="active">Active</TabsTrigger>
                        <TabsTrigger value="passed">Passed</TabsTrigger>
                        <TabsTrigger value="rejected">Rejected</TabsTrigger>
                        <TabsTrigger value="pending">Pending</TabsTrigger>
                    </TabsList>
                </div>
                 {isLoading ? (
                    <Skeleton className="h-[400px] w-full" />
                 ) : (
                    <>
                        <TabsContent value="all"><ProposalList proposals={proposals} /></TabsContent>
                        <TabsContent value="active"><ProposalList proposals={proposals?.filter(p => p.status === 'active')} /></TabsContent>
                        <TabsContent value="passed"><ProposalList proposals={proposals?.filter(p => p.status === 'passed')} /></TabsContent>
                        <TabsContent value="rejected"><ProposalList proposals={proposals?.filter(p => p.status === 'rejected')} /></TabsContent>
                        <TabsContent value="pending"><ProposalList proposals={proposals?.filter(p => p.status === 'pending')} /></TabsContent>
                    </>
                 )}
            </Tabs>
        </div>
        <div className="space-y-6">
          <ActivityFeed activities={activity} isLoading={!activity && !activityError} />
        </div>
      </div>
    </motion.div>
  );
}
