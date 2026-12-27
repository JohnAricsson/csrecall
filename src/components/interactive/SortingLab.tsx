"use client";

import { useState, useEffect, useMemo } from "react";
import { Play, Pause, StepForward, RotateCcw, Shuffle } from "lucide-react";
import {
  generateSortSteps,
  createRandomArray,
  type SortAlgorithmId,
} from "@/lib/sortingEngine";
import { cn } from "@/lib/utils";

const ALGOS: { id: SortAlgorithmId; label: string }[] = [
  { id: "bubble", label: "Bubble" },
  { id: "selection", label: "Selection" },
  { id: "insertion", label: "Insertion" },
];

export function SortingLab({
  defaultAlgo = "bubble",
}: {
  defaultAlgo?: SortAlgorithmId;
}) {
  const [algo, setAlgo] = useState<SortAlgorithmId>(defaultAlgo);
  const [inputArr, setInputArr] = useState<number[]>([42, 18, 65, 27, 9, 51]);
  const [customText, setCustomText] = useState("42, 18, 65, 27, 9, 51");
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps = useMemo(
    () => generateSortSteps(algo, inputArr),
    [algo, inputArr],
  );
  const current = steps[Math.min(stepIdx, steps.length - 1)];
  const isFinished = stepIdx >= steps.length - 1;
  const maxVal = Math.max(...inputArr, 1);

  useEffect(() => {
    if (!playing) return;
    if (isFinished) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((s) => Math.min(s + 1, steps.length - 1));
    }, 360);
    return () => clearTimeout(timer);
  }, [playing, isFinished, stepIdx, steps.length]);

  function handleApplyCustom() {
    const parsed = customText
      .split(/[,\s]+/)
      .map((s) => Number.parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n))
      .map((n) => Math.max(1, Math.min(99, n)))
      .slice(0, 10);
    if (parsed.length >= 2) {
      setPlaying(false);
      setStepIdx(0);
      setInputArr(parsed);
      setCustomText(parsed.join(", "));
    }
  }

  function handleRandomize() {
    const next = createRandomArray(6, 8, 85);
    setPlaying(false);
    setStepIdx(0);
    setInputArr(next);
    setCustomText(next.join(", "));
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-[#2563EB]">
          INTERACTIVE LAB · SORTING STEPPER
        </span>
        <div className="flex items-center gap-1.5">
          {ALGOS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
                setAlgo(a.id);
              }}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer",
                algo === a.id
                  ? "bg-[#2563EB] text-white border-[#090D16]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)]",
              )}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bars */}
      <div className="h-32 rounded-lg bg-[var(--surface)] border border-[var(--border)] px-3 pt-4 pb-2 flex items-end justify-center gap-2">
        {current.array.map((val, idx) => {
          const isSorted = current.sortedIndices.includes(idx);
          const isSwapping = current.swapping?.includes(idx);
          const isComparing = current.comparing?.includes(idx);
          const pct = Math.max(16, Math.round((val / maxVal) * 100));
          return (
            <div
              key={idx}
              className="flex flex-col items-center gap-1 flex-1 max-w-[44px] h-full justify-end"
            >
              <span className="text-[10px] font-mono font-bold text-[var(--ink-body)]">
                {val}
              </span>
              <div
                style={{ height: `${pct}%` }}
                className={cn(
                  "w-full rounded-t-md border border-[#090D16]/20 transition-all duration-150",
                  isSwapping
                    ? "bg-[#EF4444]"
                    : isComparing
                      ? "bg-[#F59E0B]"
                      : isSorted
                        ? "bg-[#10B981]"
                        : "bg-[#2563EB]/80",
                )}
              />
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[var(--ink-muted)]">{current.description}</span>
        <span className="text-[var(--ink-muted)]">
          Cmp: <strong className="text-[#2563EB]">{current.comparisons}</strong>{" "}
          · Swaps: <strong className="text-[#EF4444]">{current.swaps}</strong>
        </span>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (isFinished) setStepIdx(0);
            setPlaying((p) => !p);
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black text-xs border border-[#090D16] shadow-[#0F223D] cursor-pointer"
        >
          {playing ? (
            <Pause className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
          {playing ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          disabled={isFinished}
          onClick={() => {
            setPlaying(false);
            setStepIdx((s) => Math.min(s + 1, steps.length - 1));
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-subtle)] disabled:opacity-40 text-[var(--ink-body)] font-bold text-xs border border-[var(--border)] cursor-pointer"
        >
          <StepForward className="w-3.5 h-3.5" />
          Step
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setStepIdx(0);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] text-[var(--ink-body)] font-bold text-xs border border-[var(--border)] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
        <button
          type="button"
          onClick={handleRandomize}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EFF6FF] text-[#2563EB] font-bold text-xs border border-[#BFDBFE] cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Random
        </button>
      </div>

      {/* Custom safe input */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[var(--border)]">
        <input
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          aria-label="Custom numbers (comma separated, max 10)"
          className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--ink-body)] font-mono text-xs"
        />
        <button
          type="button"
          onClick={handleApplyCustom}
          className="px-3 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[#EFF6FF] text-[#2563EB] font-bold text-xs border border-[var(--border)] cursor-pointer"
        >
          Apply Array
        </button>
      </div>
    </div>
  );
}
