"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";
import type {
  FillBlankChallengeQuestion,
  McqChallengeQuestion,
  TrueFalseChallengeQuestion,
} from "@/lib/challengeTypes";
import { shuffleArray } from "@/lib/challengeEngine";
import { cn } from "@/lib/utils";

interface McqQuestionProps {
  question:
    | McqChallengeQuestion
    | TrueFalseChallengeQuestion
    | FillBlankChallengeQuestion;
  answered: boolean;
  selectedAnswer: number | boolean | null;
  shuffleOptions?: boolean;
  onAnswer: (answer: number | boolean, isCorrect: boolean) => void;
}

export function McqQuestion({
  question,
  answered,
  selectedAnswer,
  shuffleOptions = false,
  onAnswer,
}: McqQuestionProps) {
  const reducedMotion = Boolean(useReducedMotion());

  const indexedOptions = useMemo(() => {
    if (question.type === "true-false") return [];
    const base = question.options.map((text, origIdx) => ({ text, origIdx }));
    return shuffleOptions ? shuffleArray(base) : base;
  }, [question, shuffleOptions]);

  if (question.type === "true-false") {
    const choices: { label: string; value: boolean }[] = [
      { label: "সত্য (True)", value: true },
      { label: "মিথ্যা / Trap (False)", value: false },
    ];
    return (
      <div className="space-y-3">
        <div className="rounded-xl bg-[#F0F7FF] dark:bg-[#0F2440] border border-[#BFD7EA] dark:border-[#1E3A5F] px-3.5 py-3 text-sm sm:text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed">
          &ldquo;{question.statement}&rdquo;
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {choices.map((c) => {
            const isPicked = answered && selectedAnswer === c.value;
            const isRightOption = c.value === question.isTrue;
            const showCorrect = answered && isRightOption;
            const showWrong = answered && isPicked && !isRightOption;

            return (
              <motion.button
                key={String(c.value)}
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
                onClick={() => onAnswer(c.value, c.value === question.isTrue)}
                className={cn(
                  "min-h-[46px] px-4 py-2.5 rounded-xl border text-left text-sm font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default",
                  showCorrect
                    ? "bg-[#ECFDF5] dark:bg-[#064E3B]/50 border-[#10B981] text-[#065F46] dark:text-[#6EE7B7]"
                    : showWrong
                      ? "bg-[#FFF1F2] dark:bg-[#7F1D1D]/50 border-[#EF4444] text-[#9F1239] dark:text-[#FCA5A5]"
                      : "bg-[var(--surface)] border-[#CBD5E1] dark:border-[var(--border)] text-[var(--ink-heading)] hover:border-[#2563EB] hover:bg-[#F8FAFC] dark:hover:bg-[var(--surface-subtle)]",
                )}
              >
                <span>{c.label}</span>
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
      </div>
    );
  }

  const pickedIdx = typeof selectedAnswer === "number" ? selectedAnswer : null;
  const wrongReason =
    answered &&
    pickedIdx !== null &&
    pickedIdx !== question.correctIndex &&
    question.wrongReasons?.[pickedIdx];

  return (
    <div className="space-y-3">
      {question.type === "fill-blank" && (
        <div
          className={cn(
            "rounded-xl px-3.5 py-3 border text-sm sm:text-[15px] leading-relaxed break-words",
            question.isCode
              ? "bg-[#0F172A] text-[#F8FAFC] border-[#1E293B] font-mono text-xs sm:text-sm"
              : "bg-[#F0F7FF] dark:bg-[#0F2440] text-[#0F172A] dark:text-[#F8FAFC] border-[#BFD7EA] dark:border-[#1E3A5F] font-semibold",
          )}
        >
          <span>{question.promptBefore} </span>
          <span
            className={cn(
              "inline-block px-2 py-0.5 mx-0.5 rounded-md border font-bold",
              answered
                ? "bg-[#ECFDF5] text-[#065F46] border-[#10B981]"
                : "bg-[#E0F2FE] text-[#0369A1] border-[#7DD3FC]",
            )}
          >
            {answered ? question.options[question.correctIndex] : "______"}
          </span>
          <span> {question.promptAfter}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2">
        {indexedOptions.map(({ text, origIdx }, displayIdx) => {
          const isPicked = answered && pickedIdx === origIdx;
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
                      ? { scale: [1, 1.015, 1] }
                      : undefined
              }
              transition={{ duration: 0.25 }}
              onClick={() =>
                onAnswer(origIdx, origIdx === question.correctIndex)
              }
              className={cn(
                "min-h-[46px] w-full px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-semibold flex items-start gap-2.5 transition-colors cursor-pointer disabled:cursor-default",
                showCorrect
                  ? "bg-[#ECFDF5] dark:bg-[#064E3B]/50 border-[#10B981] text-[#065F46] dark:text-[#6EE7B7]"
                  : showWrong
                    ? "bg-[#FFF1F2] dark:bg-[#7F1D1D]/50 border-[#EF4444] text-[#9F1239] dark:text-[#FCA5A5]"
                    : "bg-[var(--surface)] border-[#CBD5E1] dark:border-[var(--border)] text-[var(--ink-heading)] hover:border-[#2563EB] hover:bg-[#F8FAFC] dark:hover:bg-[var(--surface-subtle)]",
              )}
            >
              <span
                className={cn(
                  "w-6 h-6 rounded-lg border font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5",
                  showCorrect
                    ? "bg-[#10B981] text-white border-[#059669]"
                    : showWrong
                      ? "bg-[#EF4444] text-white border-[#DC2626]"
                      : "bg-[var(--surface-subtle)] text-[var(--ink-muted)] border-[var(--border)]",
                )}
              >
                {letter}
              </span>
              <span className="flex-1 leading-snug break-words">{text}</span>
              {showCorrect && (
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
              )}
              {showWrong && (
                <XCircle className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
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
