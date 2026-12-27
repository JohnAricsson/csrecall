"use client";

import { useState, useMemo } from "react";
import { StepForward, RotateCcw } from "lucide-react";

interface CallFrame {
  fn: string;
  arg: number;
  status: "calling" | "base" | "returning";
  returnVal?: number;
}

interface RecursionStep {
  stack: CallFrame[];
  note: string;
}

function buildFactorialSteps(n: number): RecursionStep[] {
  const steps: RecursionStep[] = [];
  const stack: CallFrame[] = [];

  for (let i = n; i >= 1; i--) {
    const isBase = i === 1;
    stack.push({
      fn: "fact",
      arg: i,
      status: isBase ? "base" : "calling",
      returnVal: isBase ? 1 : undefined,
    });
    steps.push({
      stack: stack.map((f) => ({ ...f })),
      note: isBase
        ? "Base case reached: fact(1) returns 1."
        : `Push fact(${i}) onto call stack; waiting for fact(${i - 1}).`,
    });
  }

  let acc = 1;
  while (stack.length > 0) {
    const top = stack.pop()!;
    acc = top.arg * (top.arg === 1 ? 1 : acc);
    if (stack.length > 0) {
      stack[stack.length - 1] = {
        ...stack[stack.length - 1],
        status: "returning",
        returnVal: stack[stack.length - 1].arg * acc,
      };
    }
    steps.push({
      stack: stack.map((f) => ({ ...f })),
      note:
        stack.length === 0
          ? `Unwound complete! Final return value: fact(${n}) = ${acc}.`
          : `Popped fact(${top.arg}) → returned ${acc} to fact(${stack[stack.length - 1].arg}).`,
    });
  }

  return steps;
}

export function RecursionLab() {
  const [n, setN] = useState(4);
  const [stepIdx, setStepIdx] = useState(0);

  const steps = useMemo(() => buildFactorialSteps(n), [n]);
  const cur = steps[Math.min(stepIdx, steps.length - 1)];
  const isDone = stepIdx >= steps.length - 1;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-[#2563EB]">
          INTERACTIVE LAB · RECURSION CALL STACK
        </span>
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <span className="text-[var(--ink-muted)]">n =</span>
          {[3, 4, 5].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                setN(v);
                setStepIdx(0);
              }}
              className={`px-2.5 py-0.5 rounded border font-bold cursor-pointer ${
                n === v
                  ? "bg-[#2563EB] text-white border-[#090D16]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)]"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] p-3 min-h-[120px] flex flex-col-reverse justify-start gap-1.5">
        {cur.stack.length === 0 ? (
          <p className="text-xs font-mono text-[#047857] text-center my-auto font-bold">
            Call stack empty — returned final result!
          </p>
        ) : (
          cur.stack.map((frame, i) => (
            <div
              key={`${frame.arg}-${i}`}
              className={`px-3 py-2 rounded-lg border font-mono text-xs flex items-center justify-between ${
                frame.status === "base"
                  ? "bg-[#ECFDF5] border-[#10B981] text-[#047857]"
                  : frame.status === "returning"
                    ? "bg-[#FFFBEB] border-[#F59E0B] text-[#B45309]"
                    : "bg-[#EFF6FF] border-[#BFDBFE] text-[var(--ink-body)]"
              }`}
            >
              <span className="font-bold">
                {frame.fn}({frame.arg})
              </span>
              <span>
                {frame.returnVal !== undefined
                  ? `returns ${frame.returnVal}`
                  : "waiting..."}
              </span>
            </div>
          ))
        )}
      </div>

      <p className="text-xs font-mono text-[var(--ink-muted)]">{cur.note}</p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isDone}
          onClick={() => setStepIdx((s) => Math.min(s + 1, steps.length - 1))}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-40 text-white font-black text-xs border border-[#090D16] shadow-[#0F223D] cursor-pointer"
        >
          <StepForward className="w-3.5 h-3.5" />
          Step ({stepIdx + 1}/{steps.length})
        </button>
        <button
          type="button"
          onClick={() => setStepIdx(0)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] text-[var(--ink-body)] font-bold text-xs border border-[var(--border)] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>
    </div>
  );
}
