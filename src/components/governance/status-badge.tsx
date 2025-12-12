import type { ProposalStatus } from "@/lib/gov-types";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: ProposalStatus;
  className?: string;
}

const statusStyles: Record<ProposalStatus, string> = {
  active: "text-blue-400",
  passed: "text-green-400",
  rejected: "text-red-400",
  cancelled: "text-gray-400",
  pending: "text-yellow-400",
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "capitalize text-sm font-semibold",
        statusStyles[status],
        className
      )}
    >
      {status}
    </span>
  );
}
