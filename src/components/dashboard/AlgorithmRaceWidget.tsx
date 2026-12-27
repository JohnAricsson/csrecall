"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  RotateCcw,
  Shuffle,
  StepForward,
  ArrowRight,
  Gauge,
} from "lucide-react";
import {
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  createRandomArray,
  type SortStep,
} from "@/lib/sortingEngine";
import { cn } from "@/lib/utils";

const INITIAL_ARRAY = [64, 25, 82, 18, 49, 33, 71];

function SortBars({
  title,
  accentClass,
  step,
  maxVal,
}: {
  title: string;
  accentClass: string;
  step: SortStep;
  maxVal: number;
}) {
  return (
    <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-3.5 sm:p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "px-2.5 py-0.5 rounded-md border text-[11px] font-mono font-black uppercase tracking-wider",
              accentClass,
            )}
          >
            {title}
          </span>
          {step.done && (
            <span className="text-[11px] font-bold text-[#047857] dark:text-[#6EE7B7]">
              ✓ Sorted
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono text-[var(--ink-muted)]">
          <span>
            Cmp:{" "}
            <strong className="text-[#2563EB] dark:text-[#60A5FA]">
              {step.comparisons}
            </strong>
          </span>
          <span>
            Swp:{" "}
            <strong className="text-[#EF4444] dark:text-[#FCA5A5]">
              {step.swaps}
            </strong>
          </span>
        </div>
      </div>

      {/* Bar chart */}
      <div
        className="h-40 sm:h-44 flex items-end justify-between gap-2 px-2.5 pt-4 pb-2 bg-[var(--surface)] rounded-xl border border-[var(--border)]"
        aria-label={`${title} array state: ${step.array.join(", ")}`}
      >
        {step.array.map((val, idx) => {
          const isSwapping =
            step.swapping !== null &&
            (step.swapping[0] === idx || step.swapping[1] === idx);
          const isComparing =
            step.comparing !== null &&
            (step.comparing[0] === idx || step.comparing[1] === idx);
          const isSorted = step.sortedIndices.includes(idx);
          const heightPct = Math.max(18, Math.round((val / maxVal) * 100));

          return (
            <div
              key={idx}
              className="flex-1 flex flex-col items-center justify-end h-full gap-1"
            >
              <span className="text-[10px] font-mono font-bold text-[var(--ink-heading)]">
                {val}
              </span>
              <div
                style={{ height: `${heightPct}%` }}
                className={cn(
                  "w-full rounded-t-md border border-[#090D16]/20 transition-all duration-200",
                  isSwapping
                    ? "bg-[#EF4444] scale-[1.03]"
                    : isComparing
                      ? "bg-[#F59E0B]"
                      : isSorted
                        ? "bg-[#10B981]"
                        : "bg-[#2563EB]/85",
                )}
              />
            </div>
          );
        })}
      </div>

      <p className="text-xs text-[var(--ink-muted)] font-medium min-h-[2rem] leading-snug">
        {step.description}
      </p>
    </div>
  );
}

export function AlgorithmRaceWidget() {
  const [baseArray, setBaseArray] = useState<number[]>(INITIAL_ARRAY);
  const [tick, setTick] = useState(0);
  const [running, setRunning] = useState(false);
  // Speed multiplier: 1 = 420ms, 2 = 260ms, 3 = 120ms
  const [speedLevel, setSpeedLevel] = useState(2);

  const delayMs = speedLevel === 1 ? 520 : speedLevel === 2 ? 280 : 120;
  const speedLabel = speedLevel === 1 ? "0.5×" : speedLevel === 2 ? "1×" : "2×";

  const bubbleSteps = useMemo(
    () => generateBubbleSortSteps(baseArray),
    [baseArray],
  );
  const selectionSteps = useMemo(
    () => generateSelectionSortSteps(baseArray),
    [baseArray],
  );

  const maxTicks = Math.max(bubbleSteps.length, selectionSteps.length) - 1;
  const bubbleStep =
    bubbleSteps[Math.min(tick, bubbleSteps.length - 1)] ?? bubbleSteps[0]!;
  const selectionStep =
    selectionSteps[Math.min(tick, selectionSteps.length - 1)] ??
    selectionSteps[0]!;
  const bothDone = bubbleStep.done && selectionStep.done;
  const maxVal = Math.max(...baseArray, 1);

  useEffect(() => {
    if (!running || bothDone) return;
    const id = setInterval(() => {
      setTick((t) => {
        if (t >= maxTicks) {
          setRunning(false);
          return maxTicks;
        }
        return t + 1;
      });
    }, delayMs);
    return () => clearInterval(id);
  }, [running, bothDone, maxTicks, delayMs]);

  const handleTogglePlay = useCallback(() => {
    if (bothDone) {
      setTick(0);
      setRunning(true);
    } else {
      setRunning((r) => !r);
    }
  }, [bothDone]);

  const handleStep = useCallback(() => {
    setRunning(false);
    setTick((t) => Math.min(maxTicks, t + 1));
  }, [maxTicks]);

  const handleReset = useCallback(() => {
    setRunning(false);
    setTick(0);
  }, []);

  const handleRandomize = useCallback(() => {
    setRunning(false);
    setTick(0);
    setBaseArray(createRandomArray(7, 12, 95));
  }, []);

  const bubbleFinishedAt = bubbleSteps.length - 1;
  const selectionFinishedAt = selectionSteps.length - 1;

  return (
    <section
      aria-label="Algorithm Race Interactive Sandbox"
      className="bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-2xl p-4 sm:p-6 space-y-4"
    >
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-md bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#047857] dark:text-[#6EE7B7] border border-[#A7F3D0] dark:border-[#10B981]/40 text-[10px] font-mono font-black uppercase tracking-wider">
              Interactive CSE Sandbox
            </span>
            <span className="text-[11px] font-mono text-[var(--ink-muted)]">
              Step {tick} / {maxTicks}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[var(--ink-heading)] tracking-tight">
            Algorithm Race: Bubble Sort vs Selection Sort
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
            একই input array-তে দুটি sorting algorithm-এর comparison ও swap
            সংখ্যা সরাসরি তুলনা করুন।
          </p>
        </div>

        {/* Controls + Speed Slider */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] font-black text-xs shadow-[0_2px_0_0_#090D16] active:translate-y-[1px] active:shadow-none cursor-pointer transition-all"
          >
            {running ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>{bothDone ? "Replay" : "Start Race"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleStep}
            disabled={bothDone}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface-subtle)] hover:border-[#2563EB] disabled:opacity-45 text-[var(--ink-heading)] border border-[var(--border)] font-bold text-xs cursor-pointer transition-colors"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>Step</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface-subtle)] hover:border-[#2563EB] text-[var(--ink-heading)] border border-[var(--border)] font-bold text-xs cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleRandomize}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 text-[#2563EB] dark:text-[#93C5FD] border border-[#BFDBFE] dark:border-[#3B82F6]/40 font-bold text-xs cursor-pointer transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Randomize</span>
          </button>

          {/* Speed Slider */}
          <label className="min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-[11px] font-mono font-bold text-[var(--ink-heading)]">
            <Gauge className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            <input
              type="range"
              min={1}
              max={3}
              step={1}
              value={speedLevel}
              onChange={(e) => setSpeedLevel(Number(e.target.value))}
              aria-label="Animation speed"
              className="w-14 accent-[#2563EB] cursor-pointer"
            />
            <span>{speedLabel}</span>
          </label>
        </div>
      </div>

      {/* Side-by-side Race Lanes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SortBars
          title="Bubble Sort"
          accentClass="bg-[#FFFBEB] dark:bg-[#78350F]/45 text-[#B45309] dark:text-[#FCD34D] border-[#FCD34D] dark:border-[#F59E0B]/40"
          step={bubbleStep}
          maxVal={maxVal}
        />
        <SortBars
          title="Selection Sort"
          accentClass="bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/40"
          step={selectionStep}
          maxVal={maxVal}
        />
      </div>

      {/* Legend & Deterministic Result Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px] text-[var(--ink-muted)]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#F59E0B]" />
            Comparing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#EF4444]" />
            Swapping
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#10B981]" />
            Sorted
          </span>
        </div>

        {bothDone ? (
          <span className="font-bold text-[var(--ink-heading)]">
            Result: Selection ({selectionFinishedAt} steps,{" "}
            {selectionStep.swaps} swaps) vs Bubble ({bubbleFinishedAt} steps,{" "}
            {bubbleStep.swaps} swaps)
          </span>
        ) : (
          <Link
            href="/chapter/chapter-3"
            className="inline-flex items-center gap-1 text-[#2563EB] dark:text-[#60A5FA] hover:underline font-bold"
          >
            <span>Explore Sorting Chapter</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </section>
  );
}
