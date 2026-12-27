"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

type CopyMode = "reference" | "deep";

export function OopMemoryLab() {
  const [mode, setMode] = useState<CopyMode>("reference");
  const [heapA, setHeapA] = useState(100);
  const [heapB, setHeapB] = useState(100);

  function mutateCopy() {
    if (mode === "reference") {
      setHeapA((v) => v + 50);
    } else {
      setHeapB((v) => v + 50);
    }
  }

  function reset() {
    setHeapA(100);
    setHeapB(100);
  }

  const bValue = mode === "reference" ? heapA : heapB;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-[#2563EB]">
          INTERACTIVE LAB · STACK vs HEAP &amp; REFERENCES
        </span>
        <div className="flex items-center gap-1.5">
          {(["reference", "deep"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                reset();
              }}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer",
                mode === m
                  ? "bg-[#2563EB] text-white border-[#090D16]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)]",
              )}
            >
              {m === "reference" ? "Shared Reference" : "Deep Copy"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
        <div className="rounded-lg bg-[var(--surface)] border border-[#BFDBFE] p-3 space-y-2">
          <p className="text-[10px] font-black text-[#2563EB] uppercase">
            STACK (Variables)
          </p>
          <div className="rounded bg-[var(--surface-subtle)] border border-[var(--border)] px-2.5 py-1.5 flex justify-between text-[var(--ink-body)]">
            <span>userA</span>
            <span className="text-[#2563EB] font-bold">→ 0x7A2</span>
          </div>
          <div className="rounded bg-[var(--surface-subtle)] border border-[var(--border)] px-2.5 py-1.5 flex justify-between text-[var(--ink-body)]">
            <span>userB</span>
            <span
              className={
                mode === "reference"
                  ? "text-[#2563EB] font-bold"
                  : "text-[#047857] font-bold"
              }
            >
              → {mode === "reference" ? "0x7A2 (same!)" : "0x9C4 (new)"}
            </span>
          </div>
        </div>

        <div className="rounded-lg bg-[var(--surface)] border border-[#A7F3D0] p-3 space-y-2">
          <p className="text-[10px] font-black text-[#047857] uppercase">
            HEAP (Objects)
          </p>
          <div className="rounded bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-1.5 text-[var(--ink-body)]">
            <span className="text-[#047857] font-bold">0x7A2:</span>{" "}
            {`{ xp: ${heapA} }`}
          </div>
          {mode === "deep" && (
            <div className="rounded bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1.5 text-[var(--ink-body)]">
              <span className="text-[#2563EB] font-bold">0x9C4:</span>{" "}
              {`{ xp: ${heapB} }`}
            </div>
          )}
        </div>
      </div>

      <p className="text-xs text-[var(--ink-muted)]">
        Result:{" "}
        <code className="text-[#2563EB] font-bold">userA.xp === {heapA}</code>,{" "}
        <code className="text-[#047857] font-bold">userB.xp === {bValue}</code>{" "}
        {mode === "reference"
          ? "(Mutating userB also changed userA because both point to 0x7A2!)"
          : "(userA stayed untouched because Deep Copy allocated a separate Heap object!)"}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={mutateCopy}
          className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black text-xs border border-[#090D16] shadow-[#0F223D] cursor-pointer"
        >
          Run: userB.xp += 50
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] text-[var(--ink-body)] font-bold text-xs border border-[var(--border)] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>
    </div>
  );
}
