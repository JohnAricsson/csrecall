"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { getDailyWarmup } from "@/lib/dailyWarmup";
import { useGameStore } from "@/stores/gameStore";
import { cn } from "@/lib/utils";

const OPTION_LETTERS = ["A", "B", "C", "D"];

export function DailyWarmupWidget() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";
  const completeDailyWarmup = useGameStore((s) => s.completeDailyWarmup);
  const completedTopics = useGameStore((s) => s.completedTopics);

  const { dateKey, item } = useMemo(() => getDailyWarmup(), []);
  const dailyKey = `daily::${dateKey}`;
  const alreadyRewarded = completedTopics.includes(dailyKey);

  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [xpPop, setXpPop] = useState(false);

  const isCorrect = submitted && selected === item.correctIndex;

  function handleSubmit() {
    if (selected === null) return;
    setSubmitted(true);
    if (selected === item.correctIndex) {
      void import("canvas-confetti").then(({ default: confetti }) => {
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.72 },
          colors: ["#2563EB", "#10B981", "#F59E0B", "#06B6D4"],
          disableForReducedMotion: true,
        });
      });
      if (isAuthenticated && !alreadyRewarded) {
        completeDailyWarmup(dateKey);
        setXpPop(true);
        setTimeout(() => setXpPop(false), 1800);
      }
    }
  }

  function handleRetry() {
    setSelected(null);
    setSubmitted(false);
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 h-full">
      <div className="space-y-4">
        {/* Top meta bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 text-[#2563EB] dark:text-[#93C5FD] border border-[#BFDBFE] dark:border-[#3B82F6]/40 text-[11px] font-mono font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Daily CSE Warmup
          </span>
          <div className="flex items-center gap-2">
            <AnimatePresence>
              {xpPop && (
                <motion.span
                  initial={{ opacity: 0, y: 8, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="px-2 py-0.5 rounded-full bg-[#F59E0B] text-[#090D16] border border-[#090D16] text-[11px] font-mono font-black"
                >
                  +10 XP!
                </motion.span>
              )}
            </AnimatePresence>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] text-[11px] font-mono font-bold text-[var(--ink-muted)]">
              {dateKey} · Ch {item.chapterNumber}
            </span>
          </div>
        </div>

        {/* Question prompt */}
        <h3 className="text-base sm:text-lg font-black text-[var(--ink-heading)] leading-snug">
          {item.prompt}
        </h3>

        {item.code && (
          <pre className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-3.5 font-mono text-xs sm:text-[13px] text-[#F1F5F9] overflow-x-auto leading-relaxed">
            <code>{item.code}</code>
          </pre>
        )}

        {/* Crisp Radio-Pill Options */}
        <div
          role="radiogroup"
          aria-label="Daily warmup choices"
          className="space-y-2.5"
        >
          {item.options.map((opt, idx) => {
            const isPicked = selected === idx;
            const showRight = submitted && idx === item.correctIndex;
            const showWrong = submitted && isPicked && idx !== item.correctIndex;
            const letter = OPTION_LETTERS[idx] ?? String(idx + 1);

            return (
              <motion.button
                key={idx}
                type="button"
                role="radio"
                aria-checked={isPicked}
                disabled={submitted}
                onClick={() => setSelected(idx)}
                animate={
                  showRight
                    ? { scale: [1, 1.015, 1] }
                    : showWrong
                      ? { x: [0, -5, 5, -3, 3, 0] }
                      : {}
                }
                transition={{ duration: 0.3 }}
                className={cn(
                  "w-full min-h-[44px] text-left px-3.5 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer flex items-center justify-between gap-3",
                  showRight
                    ? "bg-[#ECFDF5] dark:bg-[#064E3B]/45 border-[#10B981] text-[var(--ink-heading)] ring-1 ring-[#10B981]"
                    : showWrong
                      ? "bg-[#FEF2F2] dark:bg-[#7F1D1D]/45 border-[#EF4444] text-[var(--ink-heading)] ring-1 ring-[#EF4444]"
                      : isPicked
                        ? "bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 border-[#2563EB] text-[var(--ink-heading)] ring-1 ring-[#2563EB]"
                        : "bg-[var(--surface-subtle)] border-[var(--border)] hover:border-[#2563EB] text-[var(--ink-body)]",
                )}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      "w-6 h-6 rounded-full border text-xs font-mono font-black flex items-center justify-center shrink-0 transition-colors",
                      showRight
                        ? "bg-[#10B981] text-white border-[#047857]"
                        : showWrong
                          ? "bg-[#EF4444] text-white border-[#B91C1C]"
                          : isPicked
                            ? "bg-[#2563EB] text-white border-[#1D4ED8]"
                            : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border-strong)]",
                    )}
                  >
                    {letter}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </span>

                {showRight && (
                  <CheckCircle2 className="w-4.5 h-4.5 text-[#047857] dark:text-[#6EE7B7] shrink-0" />
                )}
                {showWrong && (
                  <XCircle className="w-4.5 h-4.5 text-[#EF4444] shrink-0" />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Feedback & Balanced Footer */}
      <div className="space-y-3.5 pt-3 border-t border-[var(--border)]">
        {submitted && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "rounded-xl p-3.5 border text-sm leading-relaxed",
              isCorrect
                ? "bg-[#ECFDF5] dark:bg-[#064E3B]/35 border-[#A7F3D0] dark:border-[#10B981]/40 text-[var(--ink-body)]"
                : "bg-[#FEF2F2] dark:bg-[#7F1D1D]/30 border-[#FECACA] dark:border-[#EF4444]/40 text-[var(--ink-body)]",
            )}
          >
            <p className="font-black mb-1 text-[var(--ink-heading)]">
              {isCorrect
                ? isAuthenticated
                  ? alreadyRewarded
                    ? "✓ সঠিক উত্তর! (আজকের +10 XP সংরক্ষিত)"
                    : "✓ সঠিক উত্তর! (+10 XP যোগ হয়েছে)"
                  : "✓ সঠিক উত্তর! (XP সেভ করতে ফ্রি সাইন ইন করুন)"
                : "✕ সঠিক হয়নি — ব্যাখ্যাটি দেখে আবার চেষ্টা করুন"}
            </p>
            <p>{item.explanation}</p>
          </motion.div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {!submitted ? (
            <button
              type="button"
              disabled={selected === null}
              onClick={handleSubmit}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white border border-[#090D16] dark:border-[#60A5FA] font-black text-xs sm:text-sm shadow-[0_2px_0_0_#090D16] active:translate-y-[1px] active:shadow-none cursor-pointer transition-all"
            >
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRetry}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--surface-subtle)] hover:border-[#2563EB] text-[var(--ink-heading)] border border-[var(--border)] font-bold text-xs sm:text-sm cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          )}

          <Link
            href={`/chapter/${item.chapterId}?mode=learn`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] hover:underline transition-colors"
          >
            <span>Read Ch {item.chapterNumber}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
