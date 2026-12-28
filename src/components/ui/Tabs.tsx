"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
  locked?: boolean;
}

interface TabsProps<T extends string> {
  options: TabOption<T>[];
  active: T;
  onChange: (id: T) => void;
  onLockedClick?: (id: T) => void;
  layoutId?: string;
  ariaLabel?: string;
  className?: string;
}

/**
 * Accessible animated tab bar with keyboard arrow navigation
 * and smooth shared-element pill indicator.
 */
export function Tabs<T extends string>({
  options,
  active,
  onChange,
  onLockedClick,
  layoutId = "csrecall-tab-indicator",
  ariaLabel = "View modes",
  className,
}: TabsProps<T>) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const delta = e.key === "ArrowRight" ? 1 : -1;
    const nextIdx = (idx + delta + options.length) % options.length;
    buttonRefs.current[nextIdx]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-[#F0F7FF] dark:bg-[#152C4D] border border-[#BFD7EA] dark:border-[#1E3A5F]",
        className,
      )}
    >
      {options.map((opt, idx) => {
        const isActive = opt.id === active && !opt.locked;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            role="tab"
            type="button"
            aria-selected={isActive}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onClick={() => {
              if (opt.locked) {
                onLockedClick?.(opt.id);
              } else {
                onChange(opt.id);
              }
            }}
            className={cn(
              "relative min-h-[38px] px-2 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] flex-1 sm:flex-initial",
              isActive
                ? "text-white"
                : opt.locked
                  ? "text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
                  : "text-[#1E293B] dark:text-[#CBD5E1] hover:text-[#090D16] dark:hover:text-white",
            )}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-[#2563EB] border border-[#1D4ED8] dark:border-[#60A5FA] shadow-[0_2px_0_0_#1E3A8A]"
              />
            )}
            <span className="relative z-10 flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap">
              {opt.icon}
              <span>{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
