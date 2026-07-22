import { cn } from "@/lib/utils/cn";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-surface-elevated border border-border-light rounded-xl",
        className
      )}
      {...props}
    />
  );
}

export function StatCard({
  label,
  value,
  change,
  changeDirection = "up",
  onClick,
}: {
  label: string;
  value: string | number;
  change?: string;
  changeDirection?: "up" | "down";
  onClick?: () => void;
}) {
  return (
    <div
      className={cn(
        "bg-surface-elevated border border-border-light rounded-xl p-5 flex flex-col gap-1 transition-shadow hover:shadow-sm",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter") onClick(); } : undefined}
    >
      <span className="text-xs font-medium text-text-secondary uppercase tracking-wider">
        {label}
      </span>
      <span className="text-[1.75rem] font-semibold tracking-tight leading-tight text-text-primary">
        {value}
      </span>
      {change && (
        <span className={cn(
          "text-xs font-medium flex items-center gap-1",
          changeDirection === "up" ? "text-success" : "text-error"
        )}>
          <svg
            width="12" height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            {changeDirection === "up" ? (
              <path d="M6 3v6M3 6l3-3 3 3" />
            ) : (
              <path d="M6 9V3M3 6l3 3 3-3" />
            )}
          </svg>
          {change}
        </span>
      )}
    </div>
  );
}
