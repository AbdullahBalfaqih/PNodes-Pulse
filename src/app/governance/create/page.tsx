import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { CreateProposalForm } from '@/components/governance/create-proposal-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function CreateProposalPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex">
            <Link href="/governance">
                <Button variant="ghost">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Governance
                </Button>
            </Link>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Create a New Proposal</CardTitle>
                <CardDescription>
                    Share your idea with the community. Please be clear and concise.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <CreateProposalForm />
            </CardContent>
        </Card>
    </div>
  );
}