"use client";

import { useState, useMemo } from "react";
import { StepForward, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

type TraversalAlgo = "bfs" | "dfs";

const GRAPH: Record<string, string[]> = {
  A: ["B", "C"],
  B: ["A", "D", "E"],
  C: ["A", "F"],
  D: ["B"],
  E: ["B", "F"],
  F: ["C", "E"],
};

const NODE_POS: Record<string, { x: number; y: number }> = {
  A: { x: 180, y: 30 },
  B: { x: 90, y: 80 },
  C: { x: 270, y: 80 },
  D: { x: 45, y: 140 },
  E: { x: 140, y: 140 },
  F: { x: 270, y: 140 },
};

const EDGES: [string, string][] = [
  ["A", "B"],
  ["A", "C"],
  ["B", "D"],
  ["B", "E"],
  ["C", "F"],
  ["E", "F"],
];

interface TraversalStep {
  current: string | null;
  visited: string[];
  frontier: string[];
  note: string;
}

function buildSteps(algo: TraversalAlgo, start: string): TraversalStep[] {
  const steps: TraversalStep[] = [];
  const visited: string[] = [];
  const visitedSet = new Set<string>();
  const frontier: string[] = [start];

  steps.push({
    current: null,
    visited: [],
    frontier: [...frontier],
    note: `Initialized ${algo.toUpperCase()} from node ${start}`,
  });

  if (algo === "bfs") {
    visitedSet.add(start);
    while (frontier.length > 0) {
      const node = frontier.shift()!;
      visited.push(node);
      for (const nb of GRAPH[node]) {
        if (!visitedSet.has(nb)) {
          visitedSet.add(nb);
          frontier.push(nb);
        }
      }
      steps.push({
        current: node,
        visited: [...visited],
        frontier: [...frontier],
        note: `Dequeued ${node}, enqueued unvisited neighbors`,
      });
    }
  } else {
    while (frontier.length > 0) {
      const node = frontier.pop()!;
      if (visitedSet.has(node)) continue;
      visitedSet.add(node);
      visited.push(node);
      const neighbors = [...GRAPH[node]].reverse();
      for (const nb of neighbors) {
        if (!visitedSet.has(nb)) {
          frontier.push(nb);
        }
      }
      steps.push({
        current: node,
        visited: [...visited],
        frontier: [...frontier],
        note: `Popped ${node}, pushed unvisited neighbors onto stack`,
      });
    }
  }

  return steps;
}

export function GraphTraversalLab({
  defaultAlgo = "bfs",
}: {
  defaultAlgo?: TraversalAlgo;
}) {
  const [algo, setAlgo] = useState<TraversalAlgo>(defaultAlgo);
  const [startNode, setStartNode] = useState("A");
  const [stepIdx, setStepIdx] = useState(0);

  const steps = useMemo(() => buildSteps(algo, startNode), [algo, startNode]);
  const cur = steps[Math.min(stepIdx, steps.length - 1)];
  const isDone = stepIdx >= steps.length - 1;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-[#2563EB]">
          INTERACTIVE LAB · {algo.toUpperCase()} GRAPH TRAVERSAL
        </span>
        <div className="flex items-center gap-1.5">
          {(["bfs", "dfs"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setAlgo(m);
                setStepIdx(0);
              }}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer uppercase",
                algo === m
                  ? "bg-[#2563EB] text-white border-[#090D16]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--border)]",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <svg
          viewBox="0 0 360 170"
          className="w-full h-auto rounded-lg bg-[var(--surface)] border border-[var(--border)]"
          role="img"
          aria-label="Interactive graph traversal visualization"
        >
          {EDGES.map(([u, v]) => (
            <line
              key={`${u}-${v}`}
              x1={NODE_POS[u].x}
              y1={NODE_POS[u].y}
              x2={NODE_POS[v].x}
              y2={NODE_POS[v].y}
              stroke="#CBD5E1"
              strokeWidth="2.2"
            />
          ))}
          {Object.entries(NODE_POS).map(([id, pos]) => {
            const isCurrent = cur.current === id;
            const isVisited = cur.visited.includes(id);
            const inFrontier = cur.frontier.includes(id);
            return (
              <g
                key={id}
                onClick={() => {
                  setStartNode(id);
                  setStepIdx(0);
                }}
                className="cursor-pointer"
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="17"
                  fill={
                    isCurrent
                      ? "#F59E0B"
                      : isVisited
                        ? "#10B981"
                        : inFrontier
                          ? "#2563EB"
                          : "#F0F7FF"
                  }
                  stroke="#0F172A"
                  strokeWidth="1.6"
                />
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fill={inFrontier ? "#FFFFFF" : "#0F172A"}
                  fontSize="12"
                  fontWeight="800"
                  fontFamily="monospace"
                >
                  {id}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="space-y-2 text-xs font-mono">
          <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] p-2.5">
            <span className="text-[var(--ink-muted)]">Start Node (click graph): </span>
            <strong className="text-[#2563EB]">{startNode}</strong>
          </div>
          <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] p-2.5">
            <span className="text-[var(--ink-muted)]">
              {algo === "bfs" ? "Queue" : "Stack"}:{" "}
            </span>
            <strong className="text-[#2563EB]">
              [{cur.frontier.join(", ")}]
            </strong>
          </div>
          <div className="rounded-lg bg-[var(--surface)] border border-[var(--border)] p-2.5">
            <span className="text-[var(--ink-muted)]">Visited: </span>
            <strong className="text-[#047857]">
              {cur.visited.length > 0 ? cur.visited.join(" → ") : "—"}
            </strong>
          </div>
          <p className="text-[var(--ink-muted)] text-[11px]">{cur.note}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isDone}
          onClick={() => setStepIdx((s) => Math.min(s + 1, steps.length - 1))}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-40 text-white font-black text-xs border border-[#090D16] shadow-[#0F223D] cursor-pointer"
        >
          <StepForward className="w-3.5 h-3.5" />
          Next Step ({stepIdx}/{steps.length - 1})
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
