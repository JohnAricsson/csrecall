import { cn } from "@/lib/utils";
import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  soft?: boolean;
  borderless?: boolean;
}

/**
 * Layered arcade-study-lab card surface backed by light/dark CSS tokens.
 */
export function Card({
  children,
  className,
  soft = false,
  borderless = false,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-[var(--surface)] text-[var(--ink-body)] transition-colors",
        !borderless && "border border-[var(--border)]",
        soft
          ? "shadow-[0_2px_8px_-2px_rgba(15,23,42,0.08)]"
          : "shadow-[var(--shadow-card)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
