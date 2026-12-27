"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, RotateCcw, Eye, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConceptCheckQuizProps {
  questions: { question: string; answer: string }[];
}

export function ConceptCheckQuiz({ questions }: ConceptCheckQuizProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [attemptText, setAttemptText] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [verdict, setVerdict] = useState<"got-it" | "review" | null>(null);

  if (!questions || questions.length === 0) return null;

  const current = questions[activeIdx];

  function handleSelectQuestion(idx: number) {
    setActiveIdx(idx);
    setAttemptText("");
    setRevealed(false);
    setVerdict(null);
  }

  function handleRetry() {
    setAttemptText("");
    setRevealed(false);
    setVerdict(null);
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
          <span className="text-xs font-mono font-black uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
            Test This Concept ({activeIdx + 1}/{questions.length})
          </span>
        </div>

        {questions.length > 1 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {questions.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectQuestion(i)}
                className={cn(
                  "px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold border cursor-pointer transition-colors",
                  i === activeIdx
                    ? "bg-[#2563EB] text-white border-[#090D16]"
                    : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)] hover:border-[#2563EB]",
                )}
              >
                Q{i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm sm:text-[15.5px] font-bold text-[var(--ink-heading)] leading-snug">
        {current.question}
      </p>

      {!revealed ? (
        <div className="space-y-2.5">
          <textarea
            value={attemptText}
            onChange={(e) => setAttemptText(e.target.value)}
            rows={2}
            placeholder="মনে মনে বা এখানে আপনার উত্তর লিখুন, তারপর যাচাই করুন..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs sm:text-sm text-[var(--ink-body)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black text-xs border border-[#090D16] shadow-[0_2px_0_0_#090D16] active:translate-y-[1px] active:shadow-none cursor-pointer transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Check Answer</span>
          </button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {attemptText.trim() && (
            <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] px-3 py-2 text-xs text-[var(--ink-muted)]">
              <span className="font-bold text-[#2563EB] dark:text-[#60A5FA] mr-1.5">
                Your attempt:
              </span>
              {attemptText.trim()}
            </div>
          )}

          <motion.div
            animate={
              verdict === "got-it"
                ? { scale: [1, 1.015, 1] }
                : verdict === "review"
                  ? { x: [0, -4, 4, -2, 2, 0] }
                  : {}
            }
            transition={{ duration: 0.28 }}
            className="rounded-lg bg-[#ECFDF5] dark:bg-[#064E3B]/35 border border-[#A7F3D0] dark:border-[#10B981]/40 px-3.5 py-2.5"
          >
            <p className="text-[11px] font-mono font-black uppercase tracking-wider text-[#047857] dark:text-[#6EE7B7] mb-1">
              Expected Explanation
            </p>
            <p className="text-xs sm:text-sm text-[var(--ink-body)] leading-relaxed">
              {current.answer}
            </p>
          </motion.div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVerdict("got-it")}
                className={cn(
                  "min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors",
                  verdict === "got-it"
                    ? "bg-[#10B981] text-[#090D16] border-[#090D16]"
                    : "bg-[var(--surface)] text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/40",
                )}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>বুঝেছি ✓</span>
              </button>
              <button
                type="button"
                onClick={() => setVerdict("review")}
                className={cn(
                  "min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors",
                  verdict === "review"
                    ? "bg-[#F59E0B] text-[#090D16] border-[#090D16]"
                    : "bg-[var(--surface)] text-[#B45309] dark:text-[#FCD34D] border-[#FCD34D] dark:border-[#F59E0B]/40",
                )}
              >
                <span>আবার পড়ব</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink-heading)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
