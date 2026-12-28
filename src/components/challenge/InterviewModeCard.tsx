"use client";

import { useState, useMemo, useCallback } from "react";
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  ArrowDown,
  Shuffle,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface OpenEndedInterviewQuestion {
  question: string;
  answer: string;
  stars?: number;
}

interface InterviewModeCardProps {
  openEndedQuestions: OpenEndedInterviewQuestion[];
  sectionId?: string;
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

/**
 * Clean, flat, normal-page-scrolling Interview Questions list.
 * No nested scroll containers, no fixed heights, no heavy height animations,
 * no timers, no XP, no self-rating.
 */
export function InterviewModeCard({
  openEndedQuestions,
  sectionId = "interview-qa",
}: InterviewModeCardProps) {
  const [filterMode, setFilterMode] = useState<"all" | "5star" | "random10">(
    "all",
  );
  const [randomSeed, setRandomSeed] = useState(1);
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  const hasStars = useMemo(
    () => openEndedQuestions.some((q) => typeof q.stars === "number"),
    [openEndedQuestions],
  );

  const visibleItems = useMemo(() => {
    const indexed = openEndedQuestions.map((item, origIdx) => ({
      ...item,
      origIdx,
      key: `${sectionId}-q-${origIdx}`,
    }));

    if (filterMode === "5star" && hasStars) {
      return indexed.filter((item) => item.stars === 5);
    }

    if (filterMode === "random10") {
      return deterministicShuffle(indexed, randomSeed).slice(
        0,
        Math.min(10, indexed.length),
      );
    }

    return indexed;
  }, [openEndedQuestions, sectionId, filterMode, hasStars, randomSeed]);

  const toggleItem = useCallback((key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const scrollToNext = useCallback((nextKey: string) => {
    const el = document.getElementById(nextKey);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const btn = el.querySelector<HTMLButtonElement>("button[data-answer-toggle]");
    btn?.focus({ preventScroll: true });
  }, []);

  if (!openEndedQuestions || openEndedQuestions.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* Compact Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-1">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E0F2FE] dark:bg-[#0C4A6E]/60 border border-[#BAE6FD] dark:border-[#0284C7]/50 text-[#0369A1] dark:text-[#7DD3FC] font-mono text-[11px] font-bold uppercase tracking-wider">
          <Briefcase className="w-3.5 h-3.5" />
          INTERVIEW QUESTIONS ({visibleItems.length}/{openEndedQuestions.length})
        </span>

        <div
          role="group"
          aria-label="Interview question filters"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            aria-pressed={filterMode === "all"}
            onClick={() => setFilterMode("all")}
            className={cn(
              "min-h-[34px] px-3 py-1 rounded-lg border text-xs font-bold cursor-pointer transition-colors",
              filterMode === "all"
                ? "bg-[#2563EB] text-white border-[#1D4ED8]"
                : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)] hover:border-[#2563EB]",
            )}
          >
            All
          </button>

          {hasStars && (
            <button
              type="button"
              aria-pressed={filterMode === "5star"}
              onClick={() => setFilterMode("5star")}
              className={cn(
                "min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-lg border text-xs font-bold cursor-pointer transition-colors",
                filterMode === "5star"
                  ? "bg-[#2563EB] text-white border-[#1D4ED8]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)] hover:border-[#2563EB]",
              )}
            >
              <Star className="w-3 h-3 fill-current" />
              <span>5-star only</span>
            </button>
          )}

          {openEndedQuestions.length > 5 && (
            <button
              type="button"
              aria-pressed={filterMode === "random10"}
              onClick={() => {
                setFilterMode("random10");
                setRandomSeed((s) => s + 1);
              }}
              className={cn(
                "min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded-lg border text-xs font-bold cursor-pointer transition-colors",
                filterMode === "random10"
                  ? "bg-[#2563EB] text-white border-[#1D4ED8]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)] hover:border-[#2563EB]",
              )}
            >
              <Shuffle className="w-3 h-3" />
              <span>Random 10</span>
            </button>
          )}
        </div>
      </div>

      {/* Single Clean Card List — Normal Page Scrolling */}
      <ol className="space-y-3">
        {visibleItems.map((item, idx) => {
          const isOpen = Boolean(expandedKeys[item.key]);
          const nextItem = visibleItems[idx + 1];

          return (
            <li
              key={item.key}
              id={item.key}
              className="rounded-xl border border-[#CBD5E1] dark:border-[var(--border)] bg-[var(--surface)] p-4 space-y-3"
            >
              {/* Card Header */}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F0F7FF] dark:bg-[#0F2440] border border-[#BFD7EA] dark:border-[#1E3A5F] font-mono text-[11px] font-bold text-[#1D4ED8] dark:text-[#93C5FD]">
                  Q{String(idx + 1).padStart(2, "0")}
                </span>

                {typeof item.stars === "number" && (
                  <span
                    aria-label={`${item.stars} stars`}
                    className="inline-flex items-center gap-0.5 text-[#D97706] dark:text-[#FCD34D] text-xs font-mono font-bold"
                  >
                    {"★".repeat(item.stars)}
                  </span>
                )}
              </div>

              {/* Question Text */}
              <p className="text-sm sm:text-[15.5px] font-bold text-[var(--ink-heading)] leading-relaxed break-words">
                {item.question}
              </p>

              {/* Actions Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  data-answer-toggle
                  aria-expanded={isOpen}
                  aria-controls={`${item.key}-answer`}
                  onClick={() => toggleItem(item.key)}
                  className={cn(
                    "min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors",
                    isOpen
                      ? "bg-[#F0F7FF] dark:bg-[#1E3A8A]/40 border-[#93C5FD] text-[#1D4ED8] dark:text-[#93C5FD]"
                      : "bg-[#2563EB] hover:bg-[#1D4ED8] border-[#1D4ED8] text-white",
                  )}
                >
                  {isOpen ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Hide answer</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>Show answer</span>
                    </>
                  )}
                </button>

                {nextItem && (
                  <button
                    type="button"
                    onClick={() => scrollToNext(nextItem.key)}
                    className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[var(--ink-muted)] hover:text-[#2563EB] hover:bg-[var(--surface-subtle)] cursor-pointer transition-colors"
                  >
                    <span>Next</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Expanded Model Answer (unchanged content, zero layout-shift animation) */}
              {isOpen && (
                <div
                  id={`${item.key}-answer`}
                  className="pt-3 border-t border-[var(--border)] text-xs sm:text-sm text-[var(--ink-body)] leading-relaxed break-words"
                >
                  <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#047857] dark:text-[#6EE7B7] mb-1">
                    Model Answer
                  </p>
                  <p>{item.answer}</p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
