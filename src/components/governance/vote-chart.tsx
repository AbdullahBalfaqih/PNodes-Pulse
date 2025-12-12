"use client";

import { Proposal } from "@/lib/gov-types";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

interface VoteChartProps {
  votes: Proposal['votes'];
}

export function VoteChart({ votes }: VoteChartProps) {
  const totalVotes = votes.for + votes.against + votes.abstain;
  const chartData = [
    { name: "For", value: votes.for, fill: "hsl(var(--chart-2))" },
    { name: "Against", value: votes.against, fill: "hsl(var(--destructive))" },
    { name: "Abstain", value: votes.abstain, fill: "hsl(var(--muted-foreground))" },
  ];

  if (totalVotes === 0) {
    return <div className="text-center text-sm text-muted-foreground py-8">No votes yet.</div>;
  }

  return (
    <ChartContainer config={{}} className="h-[200px] w-full">
      <ResponsiveContainer>
        <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 10 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            tickLine={false}
            axisLine={false}
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tick={{ fill: "hsl(var(--foreground))" }}
            width={60}
          />
          <ChartTooltip
            cursor={{ fill: 'hsl(var(--muted) / 0.5)' }}
            content={<ChartTooltipContent />}
          />
          <Bar dataKey="value" radius={[5, 5, 5, 5]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
