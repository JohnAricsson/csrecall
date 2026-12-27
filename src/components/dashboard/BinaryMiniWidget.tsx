"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Shuffle, CheckCircle2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const WEIGHTS = [8, 4, 2, 1];
const EXPONENTS = [3, 2, 1, 0];
const TARGETS = [11, 6, 13, 9, 14, 5, 12, 7];

export function BinaryMiniWidget() {
  const [targetIdx, setTargetIdx] = useState(0);
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0]);

  const target = TARGETS[targetIdx % TARGETS.length]!;
  const currentValue = bits.reduce(
    (acc, bit, idx) => acc + bit * WEIGHTS[idx]!,
    0,
  );
  const solved = currentValue === target;

  function toggleBit(index: number) {
    setBits((prev) => prev.map((b, i) => (i === index ? (b ? 0 : 1) : b)));
  }

  function nextTarget() {
    setTargetIdx((i) => (i + 1) % TARGETS.length);
    setBits([0, 0, 0, 0]);
  }

  function resetBits() {
    setBits([0, 0, 0, 0]);
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 h-full">
      <div className="space-y-4">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFFBEB] dark:bg-[#78350F]/45 text-[#B45309] dark:text-[#FCD34D] border border-[#F59E0B] text-[11px] font-mono font-black uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5" />
            4-Bit Binary Lab
          </span>

          <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 border border-[#BFDBFE] dark:border-[#3B82F6]/40 text-xs font-mono font-black text-[#2563EB] dark:text-[#93C5FD]">
            Target: {target}
          </span>
        </div>

        <p className="text-sm text-[var(--ink-body)] font-medium leading-relaxed">
          নিচের বিট টাইলগুলো টগল করে ডেসিমাল মান{" "}
          <strong className="text-[var(--ink-heading)] font-mono text-base underline decoration-[#F59E0B] decoration-2 underline-offset-2">
            {target}
          </strong>{" "}
          তৈরি করুন:
        </p>

        {/* 4 Clean Bit-Toggle Tiles */}
        <div className="grid grid-cols-4 gap-2.5">
          {bits.map((bit, idx) => {
            const isOn = bit === 1;
            return (
              <motion.button
                key={idx}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleBit(idx)}
                aria-pressed={isOn}
                aria-label={`Toggle bit 2 to the power ${EXPONENTS[idx]} (weight ${WEIGHTS[idx]}), currently ${bit}`}
                className={cn(
                  "flex flex-col items-center justify-between py-3 px-1.5 rounded-xl border transition-all cursor-pointer select-none",
                  isOn
                    ? "bg-[#2563EB] text-white border-[#090D16] dark:border-[#60A5FA] shadow-[0_3px_0_0_#090D16] -translate-y-0.5"
                    : "bg-[var(--surface-subtle)] text-[var(--ink-heading)] border-[var(--border)] hover:border-[#2563EB]",
                )}
              >
                <span
                  className={cn(
                    "text-[11px] font-mono font-bold",
                    isOn ? "text-white/90" : "text-[var(--ink-muted)]",
                  )}
                >
                  2<sup>{EXPONENTS[idx]}</sup>
                </span>

                <span className="text-2xl font-mono font-black leading-none my-1.5">
                  {bit}
                </span>

                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-mono font-black",
                    isOn
                      ? "bg-white/20 text-white"
                      : "bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--border)]",
                  )}
                >
                  +{WEIGHTS[idx]}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Live equation readout */}
        <motion.div
          animate={solved ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 0.25 }}
          className={cn(
            "rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm font-mono transition-colors",
            solved
              ? "bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#10B981]"
              : "bg-[var(--surface-subtle)] border-[var(--border)]",
          )}
        >
          <span className="text-[var(--ink-muted)] truncate">
            {bits.map((b, i) => (b ? WEIGHTS[i] : 0)).join(" + ")} ={" "}
            <strong
              className={cn(
                "text-base font-black",
                solved
                  ? "text-[#047857] dark:text-[#6EE7B7]"
                  : "text-[var(--ink-heading)]",
              )}
            >
              {currentValue}
            </strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[11px] font-bold text-[var(--ink-heading)] shrink-0">
            {bits.join("")}
            <sub>2</sub>
          </span>
        </motion.div>

        {/* Concise helper/hint row */}
        <div className="rounded-xl bg-[#FFFBEB]/85 dark:bg-[#78350F]/25 border border-[#FDE68A] dark:border-[#F59E0B]/40 px-3.5 py-2.5 text-xs text-[var(--ink-body)] leading-relaxed">
          <span className="font-black text-[var(--ink-heading)] mr-1">
            Tip:
          </span>
          প্রতিটি বিট অন (1) করলে তার পাওয়ার-অফ-টু মান (8, 4, 2, 1) যোগ হয়। ৪টি
          বিটে ০ থেকে ১৫ পর্যন্ত যেকোনো সংখ্যা তৈরি করা যায়।
        </div>
      </div>

      {/* Balanced Footer */}
      <div className="pt-3.5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
        {solved ? (
          <span className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/45 border border-[#A7F3D0] dark:border-[#10B981]/40 text-xs sm:text-sm font-black text-[#047857] dark:text-[#6EE7B7]">
            <CheckCircle2 className="w-4 h-4" />
            Matched {target}!
          </span>
        ) : (
          <button
            type="button"
            onClick={resetBits}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--surface-subtle)] hover:border-[#2563EB] border border-[var(--border)] text-xs sm:text-sm font-bold text-[var(--ink-heading)] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}

        <button
          type="button"
          onClick={nextTarget}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] shadow-[0_2px_0_0_#090D16] active:translate-y-[1px] active:shadow-none text-xs sm:text-sm font-black cursor-pointer transition-all"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>New Target</span>
        </button>
      </div>
    </div>
  );
}
