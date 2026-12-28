"use client";

import { useState, useMemo } from "react";
import { CheckCircle2, XCircle, Link2 } from "lucide-react";
import type { MatchPairsChallengeQuestion } from "@/lib/challengeTypes";
import { shuffleArray } from "@/lib/challengeEngine";
import { cn } from "@/lib/utils";

interface MatchPairsProps {
  question: MatchPairsChallengeQuestion;
  answered: boolean;
  onAnswer: (mapping: Record<string, string>, isCorrect: boolean) => void;
}

export function MatchPairs({
  question,
  answered,
  onAnswer,
}: MatchPairsProps) {
  const rightChoices = useMemo(
    () => shuffleArray(question.pairs.map((p) => p.right)),
    [question],
  );

  const [selectedLeft, setSelectedLeft] = useState<string | null>(
    question.pairs[0]?.left ?? null,
  );
  const [mapping, setMapping] = useState<Record<string, string>>({});

  const allPaired = question.pairs.every((p) => Boolean(mapping[p.left]));

  function handlePickRight(rightVal: string) {
    if (answered || !selectedLeft) return;
    setMapping((prev) => {
      const next = { ...prev };
      // Remove rightVal from any previous left key so 1-to-1 matching stays clean
      for (const k of Object.keys(next)) {
        if (next[k] === rightVal) delete next[k];
      }
      next[selectedLeft] = rightVal;
      return next;
    });

    // Auto-advance selection to next unpaired left item
    const nextUnpaired = question.pairs.find(
      (p) => p.left !== selectedLeft && !mapping[p.left],
    );
    if (nextUnpaired) setSelectedLeft(nextUnpaired.left);
  }

  function handleCheck() {
    if (answered || !allPaired) return;
    const isCorrect = question.pairs.every((p) => mapping[p.left] === p.right);
    onAnswer(mapping, isCorrect);
  }

  return (
    <div className="space-y-3">
      <p className="text-[11px] font-mono font-semibold text-[var(--ink-muted)]">
        প্রথমে বাম দিকের Term tap করো, তারপর ডান দিকের সঠিক Meaning tap করো
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Left: Terms */}
        <div className="space-y-2">
          {question.pairs.map((pair, idx) => {
            const matchedRight = mapping[pair.left];
            const isSelected = !answered && selectedLeft === pair.left;
            const isCorrectPair = answered && matchedRight === pair.right;
            const isWrongPair = answered && matchedRight !== pair.right;

            return (
              <button
                key={pair.left}
                type="button"
                disabled={answered}
                onClick={() => setSelectedLeft(pair.left)}
                className={cn(
                  "w-full min-h-[46px] px-3 py-2 rounded-xl border text-left text-xs sm:text-sm font-bold flex flex-col gap-1 transition-colors cursor-pointer disabled:cursor-default",
                  isCorrectPair
                    ? "bg-[#ECFDF5] dark:bg-[#064E3B]/50 border-[#10B981] text-[#065F46] dark:text-[#6EE7B7]"
                    : isWrongPair
                      ? "bg-[#FFF1F2] dark:bg-[#7F1D1D]/50 border-[#EF4444] text-[#9F1239] dark:text-[#FCA5A5]"
                      : isSelected
                        ? "bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 border-[#2563EB] text-[#1D4ED8] dark:text-[#93C5FD] ring-2 ring-[#2563EB]/25"
                        : "bg-[var(--surface)] border-[#CBD5E1] dark:border-[var(--border)] text-[var(--ink-heading)] hover:border-[#2563EB]",
                )}
              >
                <span className="flex items-center justify-between gap-2 w-full">
                  <span>
                    {idx + 1}. {pair.left}
                  </span>
                  {isCorrectPair && (
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                  )}
                  {isWrongPair && (
                    <XCircle className="w-4 h-4 text-[#E11D48] shrink-0" />
                  )}
                </span>
                {matchedRight && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium opacity-85 truncate">
                    <Link2 className="w-3 h-3 shrink-0" />
                    <span className="truncate">{matchedRight}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Meanings */}
        <div className="space-y-2">
          {rightChoices.map((rightText) => {
            const pairedLeft = Object.keys(mapping).find(
              (k) => mapping[k] === rightText,
            );
            return (
              <button
                key={rightText}
                type="button"
                disabled={answered || !selectedLeft}
                onClick={() => handlePickRight(rightText)}
                className={cn(
                  "w-full min-h-[46px] px-3 py-2 rounded-xl border text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:cursor-default",
                  pairedLeft
                    ? "bg-[#F0F7FF] dark:bg-[#0F2440] border-[#60A5FA] text-[#0F172A] dark:text-[#E2E8F0]"
                    : "bg-[var(--surface)] border-[#CBD5E1] dark:border-[var(--border)] text-[var(--ink-body)] hover:border-[#2563EB]",
                )}
              >
                <span className="block leading-snug break-words">
                  {rightText}
                </span>
                {pairedLeft && (
                  <span className="mt-1 inline-block text-[10px] font-mono font-bold text-[#1D4ED8] dark:text-[#93C5FD]">
                    ← {pairedLeft}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {!answered && (
        <button
          type="button"
          disabled={!allPaired}
          onClick={handleCheck}
          className="min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer disabled:cursor-not-allowed"
        >
          Check Matches →
        </button>
      )}
    </div>
  );
}
