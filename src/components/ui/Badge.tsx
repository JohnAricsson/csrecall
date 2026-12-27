import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export type BadgeVariant =
  | "violet"
  | "amber"
  | "emerald"
  | "rose"
  | "pink"
  | "stone"
  | "sky"
  | "indigo"
  | "cyan"
  | "orange"
  | "mint";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  violet:
    "bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#93C5FD] border-[#BFDBFE] dark:border-[#3B82F6]/40",
  indigo:
    "bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#93C5FD] border-[#BFDBFE] dark:border-[#3B82F6]/40",
  amber:
    "bg-[#FFFBEB] dark:bg-[#78350F]/40 text-[#B45309] dark:text-[#FCD34D] border-[#F59E0B]/60 dark:border-[#F59E0B]/40",
  orange:
    "bg-[#FFFBEB] dark:bg-[#78350F]/40 text-[#B45309] dark:text-[#FCD34D] border-[#F59E0B]/60 dark:border-[#F59E0B]/40",
  emerald:
    "bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/40",
  mint:
    "bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/40",
  rose:
    "bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 text-[#B91C1C] dark:text-[#FCA5A5] border-[#FECACA] dark:border-[#EF4444]/40",
  pink:
    "bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 text-[#B91C1C] dark:text-[#FCA5A5] border-[#FECACA] dark:border-[#EF4444]/40",
  sky:
    "bg-[#F0F9FF] dark:bg-[#0C4A6E]/40 text-[#0369A1] dark:text-[#7DD3FC] border-[#BAE6FD] dark:border-[#0EA5E9]/40",
  cyan:
    "bg-[#ECFEFF] dark:bg-[#164E63]/40 text-[#0E7490] dark:text-[#67E8F9] border-[#A5F3FC] dark:border-[#06B6D4]/40",
  stone:
    "bg-[var(--surface-subtle)] text-[var(--ink-muted)] border-[var(--border)]",
};

export function Badge({ variant = "stone", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-bold uppercase tracking-wider",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
