"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type ProgressBarVariant = "xp" | "readiness" | "topic";
export type ProgressBarSize = "sm" | "md";

interface ProgressBarProps {
  value: number;
  variant?: ProgressBarVariant;
  size?: ProgressBarSize;
  showLabel?: boolean;
  className?: string;
}

const FILL_CLASSES: Record<ProgressBarVariant, string> = {
  xp: "bg-gradient-to-r from-[#F59E0B] to-[#FBBF24]",
  readiness: "bg-gradient-to-r from-[#10B981] to-[#06B6D4]",
  topic: "bg-gradient-to-r from-[#2563EB] to-[#06B6D4]",
};

const SIZE_CLASSES: Record<ProgressBarSize, { track: string; height: string }> =
  {
    sm: {
      track:
        "h-2 bg-[#E2E8F0] dark:bg-[#1E3A5F] border border-[var(--border)]",
      height: "h-full",
    },
    md: {
      track:
        "h-3 bg-[#E2E8F0] dark:bg-[#1E3A5F] border border-[var(--border)]",
      height: "h-full",
    },
  };

export function ProgressBar({
  value,
  variant = "xp",
  size = "md",
  showLabel = false,
  className,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const sizeCfg = SIZE_CLASSES[size];

  return (
    <div className={cn("relative w-full", className)}>
      {showLabel && (
        <div className="flex justify-between mb-1.5 items-center">
          <span className="text-xs font-mono font-bold text-[var(--ink-muted)] uppercase tracking-wider">
            Progress
          </span>
          <span className="text-xs font-mono font-black text-[#2563EB] dark:text-[#93C5FD]">
            {clamped}%
          </span>
        </div>
      )}

      <div
        className={cn(
          "w-full overflow-hidden rounded-full relative",
          sizeCfg.track,
        )}
      >
        <motion.div
          className={cn(sizeCfg.height, "rounded-full", FILL_CLASSES[variant])}
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 22 }}
        />
      </div>
    </div>
  );
}
