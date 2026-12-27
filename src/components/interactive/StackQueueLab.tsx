"use client";

import { useState } from "react";
import { RotateCcw, Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type Mode = "stack" | "queue";

export function StackQueueLab({ defaultMode = "stack" }: { defaultMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [items, setItems] = useState<number[]>([10, 20, 30]);
  const [inputVal, setInputVal] = useState("40");
  const [history, setHistory] = useState<string[]>([
    "Initialized with [10, 20, 30]",
  ]);

  const MAX_SIZE = 7;

  function handleAdd() {
    if (items.length >= MAX_SIZE) {
      setHistory((h) => [
        `Overflow prevented: max ${MAX_SIZE} elements`,
        ...h.slice(0, 4),
      ]);
      return;
    }
    const parsed = Number.parseInt(inputVal, 10);
    const val = Number.isNaN(parsed)
      ? Math.floor(Math.random() * 90) + 10
      : Math.max(-999, Math.min(999, parsed));
    setItems((prev) => [...prev, val]);
    setHistory((h) => [
      mode === "stack" ? `push(${val}) → O(1)` : `enqueue(${val}) → O(1)`,
      ...h.slice(0, 4),
    ]);
    setInputVal(String(val + 10));
  }

  function handleRemove() {
    if (items.length === 0) {
      setHistory((h) => ["Underflow: structure is empty", ...h.slice(0, 4)]);
      return;
    }
    if (mode === "stack") {
      const removed = items[items.length - 1];
      setItems((prev) => prev.slice(0, -1));
      setHistory((h) => [`pop() → returned ${removed} (LIFO)`, ...h.slice(0, 4)]);
    } else {
      const removed = items[0];
      setItems((prev) => prev.slice(1));
      setHistory((h) => [
        `dequeue() → returned ${removed} (FIFO)`,
        ...h.slice(0, 4),
      ]);
    }
  }

  function handleReset() {
    setItems([10, 20, 30]);
    setInputVal("40");
    setHistory(["Reset to [10, 20, 30]"]);
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-[#2563EB]">
            INTERACTIVE LAB · {mode === "stack" ? "STACK (LIFO)" : "QUEUE (FIFO)"}
          </span>
          <p className="text-xs text-[var(--ink-muted)]">
            {mode === "stack"
              ? "Last In, First Out — top element is removed first."
              : "First In, First Out — front element is removed first."}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {(["stack", "queue"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer uppercase",
                mode === m
                  ? "bg-[#2563EB] text-white border-[#090D16]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)]",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          aria-label="Value to insert"
          className="w-20 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--ink-body)] font-mono text-xs"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[var(--ink-body)] font-black text-xs border border-[#090D16] shadow-[#0F223D] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {mode === "stack" ? "Push" : "Enqueue"}
        </button>
        <button
          type="button"
          onClick={handleRemove}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white font-black text-xs border border-[#090D16] shadow-[#0F223D] cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
          {mode === "stack" ? "Pop" : "Dequeue"}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-subtle)] text-[var(--ink-body)] font-bold text-xs border border-[var(--border)] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* Visual State */}
      <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] p-3">
        {items.length === 0 ? (
          <p className="text-xs font-mono text-[var(--ink-muted)] text-center py-4">
            [ Empty {mode} ]
          </p>
        ) : mode === "stack" ? (
          <div className="flex flex-col-reverse items-center gap-1.5">
            {items.map((val, idx) => {
              const isTop = idx === items.length - 1;
              return (
                <div
                  key={`${idx}-${val}`}
                  className={cn(
                    "w-44 px-3 py-1.5 rounded-lg border font-mono text-xs font-black flex items-center justify-between",
                    isTop
                      ? "bg-[#2563EB] text-white border-[#090D16]"
                      : "bg-[var(--surface-subtle)] text-[var(--ink-body)] border-[var(--border)]",
                  )}
                >
                  <span>{val}</span>
                  <span className="text-[10px] opacity-85">
                    {isTop ? "← TOP" : `[${idx}]`}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2 overflow-x-auto py-2">
            <span className="text-[10px] font-mono font-black text-[#047857] shrink-0">
              FRONT →
            </span>
            {items.map((val, idx) => (
              <div
                key={`${idx}-${val}`}
                className={cn(
                  "px-3 py-2 rounded-lg border font-mono text-xs font-black shrink-0",
                  idx === 0
                    ? "bg-[#ECFDF5] text-[#047857] border-[#10B981]"
                    : idx === items.length - 1
                      ? "bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]"
                      : "bg-[var(--surface-subtle)] text-[var(--ink-body)] border-[var(--border)]",
                )}
              >
                {val}
              </div>
            ))}
            <span className="text-[10px] font-mono font-black text-[#2563EB] shrink-0">
              ← REAR
            </span>
          </div>
        )}
      </div>

      {/* Operation History */}
      <div className="text-[11px] font-mono text-[var(--ink-muted)] space-y-0.5">
        {history.slice(0, 3).map((entry, i) => (
          <div
            key={i}
            className={i === 0 ? "text-[#047857] font-bold" : "opacity-75"}
          >
            &gt; {entry}
          </div>
        ))}
      </div>
    </div>
  );
}
