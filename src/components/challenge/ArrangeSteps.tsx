"use client";

import { useState, useMemo } from "react";
import { ArrowUp, ArrowDown, GripVertical, CheckCircle2, XCircle } from "lucide-react";
import type { ArrangeStepsChallengeQuestion } from "@/lib/challengeTypes";
import { shuffleArray } from "@/lib/challengeEngine";
import { cn } from "@/lib/utils";

interface ArrangeStepsProps {
  question: ArrangeStepsChallengeQuestion;
  answered: boolean;
  onAnswer: (orderedSteps: string[], isCorrect: boolean) => void;
}

function getInitialShuffled(steps: string[]): string[] {
  if (steps.length <= 1) return [...steps];
  let shuffled = shuffleArray(steps);
  if (shuffled.every((s, i) => s === steps[i])) {
    shuffled = [...shuffled.slice(1), shuffled[0]!];
  }
  return shuffled;
}

export function ArrangeSteps({
  question,
  answered,
  onAnswer,
}: ArrangeStepsProps) {
  const initial = useMemo(() => getInitialShuffled(question.steps), [question]);
  const [items, setItems] = useState<string[]>(initial);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  function move(from: number, to: number) {
    if (answered || to < 0 || to >= items.length || from === to) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved!);
      return next;
    });
  }

  function handleCheck() {
    if (answered) return;
    const isCorrect = question.steps.every((s, i) => items[i] === s);
    onAnswer(items, isCorrect);
  }

  return (
    <div className="space-y-3">
      <p className="text-[11px] font-mono font-semibold text-[var(--ink-muted)]">
        Drag অথবা ↑ / ↓ বাটন ব্যবহার করে সঠিক ক্রমে সাজাও
      </p>

      <div className="space-y-2">
        {items.map((step, idx) => {
          const isRightSpot = answered && question.steps[idx] === step;
          const isWrongSpot = answered && question.steps[idx] !== step;

          return (
            <div
              key={step}
              draggable={!answered}
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null) move(dragIdx, idx);
                setDragIdx(null);
              }}
              className={cn(
                "min-h-[46px] px-3 py-2 rounded-xl border flex items-center gap-2.5 text-xs sm:text-sm font-semibold transition-colors",
                isRightSpot
                  ? "bg-[#ECFDF5] dark:bg-[#064E3B]/50 border-[#10B981] text-[#065F46] dark:text-[#6EE7B7]"
                  : isWrongSpot
                    ? "bg-[#FFF1F2] dark:bg-[#7F1D1D]/50 border-[#EF4444] text-[#9F1239] dark:text-[#FCA5A5]"
                    : "bg-[var(--surface)] border-[#CBD5E1] dark:border-[var(--border)] text-[var(--ink-heading)]",
              )}
            >
              <GripVertical className="w-4 h-4 text-[var(--ink-muted)] shrink-0 hidden sm:block" />
              <span className="w-6 h-6 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span className="flex-1 leading-snug break-words">{step}</span>

              {!answered ? (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => move(idx, idx - 1)}
                    disabled={idx === 0}
                    aria-label={`Move step ${idx + 1} up`}
                    className="w-8 h-8 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[#2563EB] disabled:opacity-35 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, idx + 1)}
                    disabled={idx === items.length - 1}
                    aria-label={`Move step ${idx + 1} down`}
                    className="w-8 h-8 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[#2563EB] disabled:opacity-35 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : isRightSpot ? (
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-[#E11D48] shrink-0" />
              )}
            </div>
          );
        })}
      </div>

      {!answered && (
        <button
          type="button"
          onClick={handleCheck}
          className="min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
        >
          Check Order →
        </button>
      )}

      {answered && !question.steps.every((s, i) => items[i] === s) && (
        <div className="rounded-xl bg-[#F0F7FF] dark:bg-[#0F2440] border border-[#BFD7EA] dark:border-[#1E3A5F] p-3 space-y-1">
          <p className="text-[11px] font-mono font-bold uppercase text-[#1D4ED8] dark:text-[#93C5FD]">
            সঠিক ক্রম (Correct Order):
          </p>
          <ol className="list-decimal list-inside text-xs text-[var(--ink-body)] space-y-0.5">
            {question.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
