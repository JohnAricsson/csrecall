"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "accent"
  | "success"
  | "danger"
  | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] shadow-[0_3px_0_0_#090D16] dark:shadow-[0_3px_0_0_#020617]",
  accent:
    "bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] shadow-[0_3px_0_0_#090D16] dark:shadow-[0_3px_0_0_#020617]",
  success:
    "bg-[#10B981] hover:bg-[#059669] text-[#090D16] border border-[#090D16] shadow-[0_3px_0_0_#090D16]",
  danger:
    "bg-[#EF4444] hover:bg-[#DC2626] text-white border border-[#090D16] shadow-[0_3px_0_0_#090D16]",
  ghost:
    "bg-[var(--surface)] hover:bg-[var(--surface-subtle)] text-[var(--ink-heading)] border border-[var(--border-strong)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm rounded-xl gap-1.5 font-bold",
  md: "min-h-[44px] px-5 py-2.5 text-sm sm:text-base rounded-xl gap-2 font-black",
  lg: "min-h-[48px] px-6 py-3 text-sm sm:text-base rounded-xl gap-2 font-black",
};

/**
 * Tactile pressed-bottom-edge button matching the CSRecall arcade-study-lab identity.
 * GPU-friendly transform-only press animation; 44px-friendly tap targets.
 */
export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      disabled={disabled}
      className={cn(
        "relative inline-flex items-center justify-center tracking-wide select-none cursor-pointer",
        "outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2",
        "disabled:opacity-50 disabled:cursor-not-allowed transition-colors",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { y: 2 }}
      transition={{ type: "spring", stiffness: 500, damping: 28 }}
      {...props}
    >
      {children}
    </motion.button>
  );
}
