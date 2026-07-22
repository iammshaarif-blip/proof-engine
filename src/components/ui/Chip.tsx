import { cn } from "@/lib/utils/cn";

interface ChipProps {
  label: string;
  count?: number;
  active?: boolean;
  onClick: () => void;
}

export function Chip({ label, count, active, onClick }: ChipProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer",
        active
          ? "bg-amber-50 border-amber-300 text-amber-700"
          : "bg-surface-base border-border-light text-text-secondary hover:border-border-strong hover:text-text-primary"
      )}
    >
      {label}
      {count !== undefined && (
        <span className={cn(
          "px-1.5 py-0 rounded-full text-[0.6875rem]",
          active ? "bg-amber-500/15" : "bg-black/5"
        )}>
          {count}
        </span>
      )}
    </button>
  );
}
