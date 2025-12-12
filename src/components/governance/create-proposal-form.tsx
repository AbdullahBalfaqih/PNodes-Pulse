"use client";

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import type { ProposalCategory } from '@/lib/gov-types';

const proposalSchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters long.'),
  description: z.string().min(50, 'Description must be at least 50 characters long.'),
  category: z.enum(['Protocol', 'Node Policy', 'Ecosystem', 'Upgrade', 'Finance', 'UI/UX']),
  durationDays: z.coerce.number().int().min(1, 'Duration must be at least 1 day.').max(30, 'Duration cannot exceed 30 days.'),
});

const CATEGORIES: ProposalCategory[] = ['Protocol', 'Node Policy', 'Ecosystem', 'Upgrade', 'Finance', 'UI/UX'];

export function CreateProposalForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof proposalSchema>>({
    resolver: zodResolver(proposalSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'Protocol',
      durationDays: 7,
    },
  });

  async function onSubmit(values: z.infer<typeof proposalSchema>) {
    setIsSubmitting(true);
    try {
        const res = await fetch('/api/gov/proposals/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...values,
                createdBy: 'user-1' // Mock user ID
            }),
        });

        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || 'Failed to create proposal.');
        }
        
        const newProposal = await res.json();

        toast({
            title: 'Proposal Submitted!',
            description: 'Your proposal is now pending review.',
        });

        router.push(`/governance/proposals/${newProposal.id}`);
        router.refresh(); // Refresh server components
    } catch (error) {
        const message = error instanceof Error ? error.message : "An unknown error occurred";
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: message,
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Proposal Title</FormLabel>
              <FormControl>
                <Input placeholder="E.g., Implement New Staking Rewards" {...field} />
              </FormControl>
              <FormDescription>
                A short, descriptive title for your proposal.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Provide a detailed description of your proposal. You can use Markdown for formatting."
                  className="min-h-[200px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Explain the what, why, and how of your proposal. Be thorough.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Category</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {CATEGORIES.map(cat => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    <FormDescription>
                        Choose the category that best fits your proposal.
                    </FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="durationDays"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Voting Duration (in days)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="7" {...field} />
                    </FormControl>
                    <FormDescription>
                        How long the community has to vote (1-30 days).
                    </FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
       
        <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Proposal'}
        </Button>
      </form>
    </Form>
  );
}
