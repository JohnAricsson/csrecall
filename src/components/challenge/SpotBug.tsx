"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Bug, CheckCircle2, XCircle } from "lucide-react";
import type { SpotBugChallengeQuestion } from "@/lib/challengeTypes";
import { cn } from "@/lib/utils";

interface SpotBugProps {
  question: SpotBugChallengeQuestion;
  answered: boolean;
  selectedLine: number | null;
  onAnswer: (lineIndex: number, isCorrect: boolean) => void;
}

export function SpotBug({
  question,
  answered,
  selectedLine,
  onAnswer,
}: SpotBugProps) {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <div className="rounded-xl overflow-hidden border border-[#1E293B] bg-[#0F172A]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#1E293B] border-b border-[#334155]">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#FCD34D]">
          <Bug className="w-3.5 h-3.5" />
          Spot the Bug · {question.language}
        </span>
        <span className="text-[10px] font-mono text-[#94A3B8]">
          Tap a line
        </span>
      </div>

      <div role="radiogroup" aria-label="Code lines" className="divide-y divide-[#1E293B]/80">
        {question.codeLines.map((line, idx) => {
          const isBugLine = idx === question.bugLineIndex;
          const isPicked = answered && selectedLine === idx;
          const showCorrect = answered && isBugLine;
          const showWrong = answered && isPicked && !isBugLine;

          return (
            <motion.button
              key={idx}
              type="button"
              disabled={answered}
              aria-label={`Line ${idx + 1}: ${line}`}
              animate={
                reducedMotion
                  ? undefined
                  : showWrong
                    ? { x: [0, -5, 5, -3, 3, 0] }
                    : undefined
              }
              transition={{ duration: 0.25 }}
              onClick={() => onAnswer(idx, isBugLine)}
              className={cn(
                "w-full min-h-[42px] px-3 py-2 text-left font-mono text-xs sm:text-[13px] flex items-center gap-3 transition-colors cursor-pointer disabled:cursor-default",
                showCorrect
                  ? "bg-[#064E3B]/75 text-[#A7F3D0]"
                  : showWrong
                    ? "bg-[#7F1D1D]/75 text-[#FECACA]"
                    : "text-[#F8FAFC] hover:bg-[#1E293B]",
              )}
            >
              <span className="w-5 text-right text-[11px] text-[#64748B] select-none shrink-0">
                {idx + 1}
              </span>
              <code className="flex-1 whitespace-pre-wrap break-all leading-relaxed">
                {line}
              </code>
              {showCorrect && (
                <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
              )}
              {showWrong && (
                <XCircle className="w-4 h-4 text-[#F87171] shrink-0" />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
