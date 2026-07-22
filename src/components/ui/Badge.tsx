import { cn } from "@/lib/utils/cn";

interface BadgeProps {
  status: "draft" | "approved" | "published" | "archived";
  className?: string;
}

const statusConfig = {
  draft: "bg-warning-bg text-warning",
  approved: "bg-success-bg text-success",
  published: "bg-teal-50 text-teal-600",
  archived: "bg-surface-hover text-text-tertiary",
};

const statusIcons = {
  draft: "○",
  approved: "✓",
  published: "●",
  archived: "×",
};

export function Badge({ status, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
        statusConfig[status],
        className
      )}
    >
      {statusIcons[status]}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
