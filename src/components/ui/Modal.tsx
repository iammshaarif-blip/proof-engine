"use client";

import { useEffect, useCallback } from "react";
import { cn } from "@/lib/utils/cn";

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, handleKeyDown]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity",
        open ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
      )}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className={cn(
          "relative bg-surface-elevated rounded-xl shadow-xl w-full max-w-lg max-h-[85vh] overflow-y-auto",
          "transform transition-transform",
          open ? "scale-100 translate-y-0" : "scale-95 translate-y-3"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-6 pb-4 border-b border-border-light">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-md bg-surface-hover hover:bg-surface-active text-text-tertiary hover:text-text-primary transition shrink-0"
            aria-label="Close"
          >
            &times;
          </button>
        </div>
        <div className="p-6 flex flex-col gap-5">{children}</div>
        {footer && (
          <div className="flex items-center justify-between gap-4 px-6 pb-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
