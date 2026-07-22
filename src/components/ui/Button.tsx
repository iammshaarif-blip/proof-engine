import { forwardRef } from "react";
import { cn } from "@/lib/utils/cn";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-md font-medium transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:opacity-50 disabled:cursor-not-allowed",
          variant === "primary" && "bg-amber-500 text-white hover:bg-amber-600 active:bg-amber-700 border border-amber-500",
          variant === "secondary" && "bg-surface-elevated text-text-primary border border-border-default hover:bg-surface-hover hover:border-border-strong active:bg-surface-active",
          variant === "ghost" && "bg-transparent text-text-secondary border border-transparent hover:bg-surface-hover hover:text-text-primary",
          size === "sm" && "px-3 py-1.5 text-xs",
          size === "md" && "px-4 py-2 text-sm",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
