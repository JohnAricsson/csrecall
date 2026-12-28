"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, XCircle, Terminal } from "lucide-react";
import type { OutputChallengeQuestion } from "@/lib/challengeTypes";
import { shuffleArray } from "@/lib/challengeEngine";
import { cn } from "@/lib/utils";

interface OutputQuestionProps {
  question: OutputChallengeQuestion;
  answered: boolean;
  selectedAnswer: number | null;
  shuffleOptions?: boolean;
  onAnswer: (answer: number, isCorrect: boolean) => void;
}

export function OutputQuestion({
  question,
  answered,
  selectedAnswer,
  shuffleOptions = false,
  onAnswer,
}: OutputQuestionProps) {
  const reducedMotion = Boolean(useReducedMotion());

  const indexedOptions = useMemo(() => {
    const base = question.options.map((text, origIdx) => ({ text, origIdx }));
    return shuffleOptions ? shuffleArray(base) : base;
  }, [question, shuffleOptions]);

  const wrongReason =
    answered &&
    selectedAnswer !== null &&
    selectedAnswer !== question.correctIndex &&
    question.wrongReasons?.[selectedAnswer];

  return (
    <div className="space-y-3">
      {/* Code Snippet */}
      <div className="rounded-xl overflow-hidden border border-[#1E293B] bg-[#0F172A]">
        <div className="flex items-center justify-between px-3 py-1.5 bg-[#1E293B] border-b border-[#334155]">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#93C5FD]">
            <Terminal className="w-3.5 h-3.5" />
            {question.language}
          </span>
          <span className="text-[10px] font-mono text-[#94A3B8]">
            Predict Output
          </span>
        </div>
        <pre className="p-3.5 text-xs sm:text-[13px] font-mono text-[#F8FAFC] overflow-x-auto leading-relaxed">
          <code>{question.code}</code>
        </pre>
      </div>

      {/* Output Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {indexedOptions.map(({ text, origIdx }, displayIdx) => {
          const isPicked = answered && selectedAnswer === origIdx;
          const isRightOption = origIdx === question.correctIndex;
          const showCorrect = answered && isRightOption;
          const showWrong = answered && isPicked && !isRightOption;
          const letter = String.fromCharCode(65 + displayIdx);

          return (
            <motion.button
              key={origIdx}
              type="button"
              disabled={answered}
              animate={
                reducedMotion
                  ? undefined
                  : showWrong
                    ? { x: [0, -6, 6, -4, 4, 0] }
                    : showCorrect && isPicked
                      ? { scale: [1, 1.02, 1] }
                      : undefined
              }
              transition={{ duration: 0.25 }}
              onClick={() =>
                onAnswer(origIdx, origIdx === question.correctIndex)
              }
              className={cn(
                "min-h-[44px] px-3.5 py-2 rounded-xl border text-left font-mono text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default",
                showCorrect
                  ? "bg-[#ECFDF5] dark:bg-[#064E3B]/50 border-[#10B981] text-[#065F46] dark:text-[#6EE7B7]"
                  : showWrong
                    ? "bg-[#FFF1F2] dark:bg-[#7F1D1D]/50 border-[#EF4444] text-[#9F1239] dark:text-[#FCA5A5]"
                    : "bg-[var(--surface)] border-[#CBD5E1] dark:border-[var(--border)] text-[var(--ink-heading)] hover:border-[#2563EB]",
              )}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] opacity-70">{letter}.</span>
                <span className="truncate">{text}</span>
              </span>
              {showCorrect && (
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
              )}
              {showWrong && (
                <XCircle className="w-4 h-4 text-[#E11D48] shrink-0" />
              )}
            </motion.button>
          );
        })}
      </div>

      {wrongReason && (
        <p className="text-xs font-semibold text-[#9F1239] dark:text-[#FCA5A5] bg-[#FFF1F2] dark:bg-[#7F1D1D]/35 border border-[#FECDD3] dark:border-[#EF4444]/40 rounded-lg px-3 py-2 leading-relaxed">
          কেন তোমার উত্তরটি ভুল: {wrongReason}
        </p>
      )}
    </div>
  );
}
