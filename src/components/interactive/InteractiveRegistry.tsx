"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

const LabLoader = () => (
  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-xs font-mono text-[var(--ink-muted)]">
    Loading interactive lab...
  </div>
);

const StackQueueLab = dynamic(
  () => import("./StackQueueLab").then((m) => m.StackQueueLab),
  { ssr: false, loading: LabLoader },
);

const SortingLab = dynamic(
  () => import("./SortingLab").then((m) => m.SortingLab),
  { ssr: false, loading: LabLoader },
);

const GraphTraversalLab = dynamic(
  () => import("./GraphTraversalLab").then((m) => m.GraphTraversalLab),
  { ssr: false, loading: LabLoader },
);

const SqlPlaygroundLab = dynamic(
  () => import("./SqlPlaygroundLab").then((m) => m.SqlPlaygroundLab),
  { ssr: false, loading: LabLoader },
);

const RecursionLab = dynamic(
  () => import("./RecursionLab").then((m) => m.RecursionLab),
  { ssr: false, loading: LabLoader },
);

const OopMemoryLab = dynamic(
  () => import("./OopMemoryLab").then((m) => m.OopMemoryLab),
  { ssr: false, loading: LabLoader },
);

/**
 * Registry mapping canonical (chapterId, topicId) pairs to lazy-loaded,
 * deterministic, client-only interactive learning labs.
 * Each lab is mounted strictly ONCE per chapter to prevent duplicate widgets.
 */
export const INTERACTIVE_TOPIC_MAP: Record<string, string> = {
  "chapter-1::topic-17": "OopMemoryLab",
  "chapter-1::topic-13": "RecursionLab",
  "ch-2::top-stack-vs-queue": "StackQueueLab",
  "ch-2::top-bfs-vs-dfs": "GraphTraversalLab",
  "chapter-3::topic-8": "SortingLab",
  "ch-12::top-sql-common-patterns": "SqlPlaygroundLab",
};

export function renderInteractiveTopicModule(
  chapterId: string,
  topicId: string,
): ReactNode {
  const key = `${chapterId}::${topicId}`;

  switch (key) {
    // Chapter 1: Stack vs Heap / References (1x) & Recursion Call Stack (1x)
    case "chapter-1::topic-17":
      return <OopMemoryLab key={key} />;
    case "chapter-1::topic-13":
      return <RecursionLab key={key} />;

    // Chapter 2: Stack / Queue (1x) & BFS / DFS Graph Traversal (1x)
    case "ch-2::top-stack-vs-queue":
      return <StackQueueLab key={key} defaultMode="stack" />;
    case "ch-2::top-bfs-vs-dfs":
      return <GraphTraversalLab key={key} defaultAlgo="bfs" />;

    // Chapter 3: Sorting Stepper (1x)
    case "chapter-3::topic-8":
      return <SortingLab key={key} defaultAlgo="bubble" />;

    // Chapter 12: Local SQL Sandbox (1x, strictly isolated from MongoDB)
    case "ch-12::top-sql-common-patterns":
      return <SqlPlaygroundLab key={key} />;

    default:
      return null;
  }
}
