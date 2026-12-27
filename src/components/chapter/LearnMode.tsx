"use client";

import { useState, useEffect, useCallback, useMemo, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  CheckCircle2,
  Lock,
  ArrowUp,
  List,
  AlertTriangle,
  Lightbulb,
  Clock,
  Keyboard,
} from "lucide-react";
import type {
  Chapter,
  Topic,
  CodeSnippet,
  ComparisonTable,
} from "@/lib/schema";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/stores/gameStore";
import {
  isTopicCompleted,
  isLearnableTopic,
  toBengaliDigits,
} from "@/lib/topicUtils";
import { TopicDiagram, resolveTopicDiagram } from "./TopicDiagram";
import { ConceptCheckQuiz } from "./ConceptCheckQuiz";

export type ReadingFontSize = "sm" | "md" | "lg";

const BODY_TEXT_CLASS: Record<ReadingFontSize, string> = {
  sm: "text-[15px] sm:text-[16px] leading-[1.8]",
  md: "text-[16.5px] sm:text-[17.5px] leading-[1.85]",
  lg: "text-[18px] sm:text-[19.5px] leading-[1.9]",
};

function estimateTopicMinutes(topic: Topic): number {
  const words = [
    topic.tldr ?? "",
    topic.explanation ?? "",
    ...(topic.keyPoints ?? []),
    ...(topic.traps?.map((t) => `${t.statement} ${t.explanation}`) ?? []),
  ]
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 140));
}

// ─── Flowing Study-Format Explanation Renderer ────────────────────────────────
// No per-bullet boxes: renders normal paragraphs, clean lists, bold key terms,
// side-by-side 2-column layout for "X vs Y" comparisons, and "Show more" on long text.

type ParsedBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "bullets"; items: { term?: string; text: string }[] }
  | { kind: "numbered"; items: { num: string; term?: string; text: string }[] }
  | { kind: "definition"; term: string; text: string };

function parseExplanationBlocks(text: string): ParsedBlock[] {
  const rawLines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const blocks: ParsedBlock[] = [];

  for (const line of rawLines) {
    const bulletMatch = line.match(/^(?:→|->|-|\*|•)\s*(.+)$/);
    if (bulletMatch) {
      const content = bulletMatch[1].trim();
      const colonIdx = content.indexOf(":");
      const item =
        colonIdx > 0 && colonIdx <= 44
          ? {
              term: content.slice(0, colonIdx).trim(),
              text: content.slice(colonIdx + 1).trim(),
            }
          : { text: content };

      const last = blocks[blocks.length - 1];
      if (last && last.kind === "bullets") {
        last.items.push(item);
      } else {
        blocks.push({ kind: "bullets", items: [item] });
      }
      continue;
    }

    const numMatch = line.match(/^(\d+|[১-৯]+)[.)]\s+(.+)$/);
    if (numMatch) {
      const num = numMatch[1];
      const content = numMatch[2].trim();
      const colonIdx = content.indexOf(":");
      const item =
        colonIdx > 0 && colonIdx <= 44
          ? {
              num,
              term: content.slice(0, colonIdx).trim(),
              text: content.slice(colonIdx + 1).trim(),
            }
          : { num, text: content };

      const last = blocks[blocks.length - 1];
      if (last && last.kind === "numbered") {
        last.items.push(item);
      } else {
        blocks.push({ kind: "numbered", items: [item] });
      }
      continue;
    }

    const defMatch = line.match(/^([A-Za-z][A-Za-z0-9\s/_\-()]{1,36}):\s*(.+)$/);
    if (defMatch) {
      blocks.push({
        kind: "definition",
        term: defMatch[1].trim(),
        text: defMatch[2].trim(),
      });
      continue;
    }

    blocks.push({ kind: "paragraph", text: line });
  }

  return blocks;
}

function FormattedExplanation({
  text,
  title,
  fontSize,
}: {
  text: string;
  title: string;
  fontSize: ReadingFontSize;
}) {
  const [expanded, setExpanded] = useState(false);
  const blocks = useMemo(() => parseExplanationBlocks(text), [text]);
  const isVsTopic = /\bvs\.?\b|বনাম/i.test(title);

  // Extract side-by-side comparison pairs when an "X vs Y" topic has 2+ defined items
  const vsPairs = useMemo(() => {
    if (!isVsTopic) return null;
    const defs = blocks.filter(
      (b): b is { kind: "definition"; term: string; text: string } =>
        b.kind === "definition",
    );
    if (defs.length >= 2 && defs.length <= 4) {
      return {
        pairs: defs,
        rest: blocks.filter((b) => b.kind !== "definition"),
      };
    }
    const bulletBlock = blocks.find(
      (b): b is { kind: "bullets"; items: { term?: string; text: string }[] } =>
        b.kind === "bullets" &&
        b.items.length >= 2 &&
        b.items.length <= 4 &&
        b.items.every((it) => Boolean(it.term)),
    );
    if (bulletBlock) {
      return {
        pairs: bulletBlock.items.map((it) => ({
          term: it.term!,
          text: it.text,
        })),
        rest: blocks.filter((b) => b !== bulletBlock),
      };
    }
    return null;
  }, [blocks, isVsTopic]);

  const isLong = text.length > 850 || blocks.length > 6;
  const visibleBlocks =
    isLong && !expanded ? (vsPairs ? vsPairs.rest : blocks).slice(0, 4) : vsPairs ? vsPairs.rest : blocks;
  const bodyClass = BODY_TEXT_CLASS[fontSize];

  return (
    <div className="space-y-4">
      {/* Side-by-side 2-column comparison for "X vs Y" topics */}
      {vsPairs && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 sm:p-5">
          {vsPairs.pairs.map((pair, idx) => (
            <div
              key={idx}
              className={cn(
                "space-y-1.5",
                idx % 2 === 1 && "md:border-l md:border-[var(--border)] md:pl-5",
              )}
            >
              <p className="text-xs font-mono font-black uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                {pair.term}
              </p>
              <p className={cn("text-[var(--ink-body)]", bodyClass)}>
                {pair.text}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Flowing reading blocks (no per-item boxes) */}
      {visibleBlocks.map((block, idx) => {
        if (block.kind === "paragraph") {
          return (
            <p
              key={idx}
              className={cn("text-[var(--ink-body)] font-normal", bodyClass)}
            >
              {block.text}
            </p>
          );
        }

        if (block.kind === "definition") {
          return (
            <p
              key={idx}
              className={cn(
                "text-[var(--ink-body)] pl-3.5 border-l-2 border-[#2563EB]/60",
                bodyClass,
              )}
            >
              <strong className="font-black text-[var(--ink-heading)]">
                {block.term}:{" "}
              </strong>
              <span>{block.text}</span>
            </p>
          );
        }

        if (block.kind === "bullets") {
          return (
            <ul
              key={idx}
              className={cn(
                "list-disc pl-5 sm:pl-6 space-y-2 marker:text-[#2563EB] dark:marker:text-[#60A5FA] text-[var(--ink-body)]",
                bodyClass,
              )}
            >
              {block.items.map((item, bi) => (
                <li key={bi} className="pl-1">
                  {item.term && (
                    <strong className="font-black text-[var(--ink-heading)]">
                      {item.term}:{" "}
                    </strong>
                  )}
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <ol
            key={idx}
            className={cn(
              "list-decimal pl-5 sm:pl-6 space-y-2 marker:font-mono marker:font-bold marker:text-[#2563EB] dark:marker:text-[#60A5FA] text-[var(--ink-body)]",
              bodyClass,
            )}
          >
            {block.items.map((item, ni) => (
              <li key={ni} className="pl-1">
                {item.term && (
                  <strong className="font-black text-[var(--ink-heading)]">
                    {item.term}:{" "}
                  </strong>
                )}
                <span>{item.text}</span>
              </li>
            ))}
          </ol>
        );
      })}

      {/* Collapsible deep-dive toggle for long explanations */}
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer pt-1"
        >
          <span>{expanded ? "Show less" : "Show more"}</span>
          <ChevronDown
            className={cn(
              "w-4 h-4 transition-transform",
              expanded && "rotate-180",
            )}
          />
        </button>
      )}
    </div>
  );
}

// ─── Code Block (Boxed, Language Chip, Copy, Horizontal Scroll) ──────────────

function CodeBlock({ snippet }: { snippet: CodeSnippet }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(snippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [snippet.code]);

  return (
    <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#1E293B] border-b border-[#334155]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
          </div>
          <span className="bg-[#2563EB] text-white px-2 py-0.5 rounded text-[11px] font-mono font-black uppercase tracking-wider shrink-0">
            {snippet.language.toUpperCase()}
          </span>
          {snippet.explanation && (
            <span className="text-[#E2E8F0] text-xs font-medium truncate hidden sm:inline">
              {snippet.explanation}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0",
            copied
              ? "bg-[#10B981] text-[#090D16]"
              : "bg-[#334155] hover:bg-[#475569] text-[#F8FAFC]",
          )}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" strokeWidth={2.5} />
              Copy
            </>
          )}
        </button>
      </div>

      <pre className="text-[#F1F5F9] font-mono text-[13px] sm:text-sm leading-relaxed p-4 overflow-x-auto whitespace-pre">
        <code>{snippet.code}</code>
      </pre>
    </div>
  );
}

// ─── One-Line TL;DR Strip (Box #1) ────────────────────────────────────────────

function BanglaTldr({
  text,
  fontSize,
}: {
  text: string;
  fontSize: ReadingFontSize;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-[#FFFBEB] dark:bg-[#78350F]/25 border border-[#F59E0B]/70 border-l-4 border-l-[#F59E0B] px-4 py-3">
      <Lightbulb className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24] shrink-0 mt-1" />
      <p className={cn("text-[var(--ink-heading)] font-medium", BODY_TEXT_CLASS[fontSize])}>
        <span className="font-mono font-black text-xs uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24] mr-2">
          TL;DR:
        </span>
        {text}
      </p>
    </div>
  );
}

// ─── Comparison Table (Box #3) ────────────────────────────────────────────────

function ComparisonTableBlock({ table }: { table: ComparisonTable }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <table className="w-full min-w-[460px] text-sm border-collapse">
        <caption className="w-full text-left px-4 py-3 bg-[var(--surface-subtle)] text-[var(--ink-heading)] font-black text-sm sm:text-[15px] border-b border-[var(--border)]">
          ⚡ {table.title}
        </caption>
        <thead>
          <tr className="bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#93C5FD] border-b border-[var(--border)]">
            {table.headers.map((h, i) => (
              <th
                key={i}
                className="px-3.5 py-2.5 text-left align-top font-mono font-black text-xs uppercase tracking-wider border-r border-[var(--border)] last:border-r-0"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, ri) => (
            <tr
              key={ri}
              className={cn(
                "transition-colors hover:bg-[var(--surface-subtle)]",
                ri % 2 === 0
                  ? "bg-[var(--surface)]"
                  : "bg-[var(--surface-subtle)]/60",
              )}
            >
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className="px-3.5 py-3 text-[var(--ink-body)] text-sm sm:text-[15px] align-top border-t border-[var(--border)] border-r last:border-r-0 leading-relaxed"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Slim Trap Callout (Box #4 — Question Visible, Tap to Reveal Answer) ─────

function SlimTrapCallout({
  traps,
}: {
  traps: NonNullable<Topic["traps"]>;
}) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-2">
      {traps.map((trap) => {
        const isOpen = Boolean(openIds[trap.id]);
        return (
          <div
            key={trap.id}
            className="rounded-xl border border-[#FECACA] dark:border-[#EF4444]/40 border-l-4 border-l-[#EF4444] bg-[#FEF2F2]/75 dark:bg-[#7F1D1D]/20 overflow-hidden"
          >
            <button
              type="button"
              onClick={() =>
                setOpenIds((prev) => ({ ...prev, [trap.id]: !prev[trap.id] }))
              }
              aria-expanded={isOpen}
              className="w-full min-h-[44px] px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <span className="flex items-start gap-2.5 text-sm sm:text-[15.5px] font-bold text-[var(--ink-heading)] leading-snug">
                <AlertTriangle className="w-4 h-4 text-[#DC2626] dark:text-[#FCA5A5] shrink-0 mt-0.5" />
                <span>{trap.statement}</span>
              </span>
              <span className="shrink-0 text-[11px] font-mono font-black uppercase tracking-wider text-[#B91C1C] dark:text-[#FCA5A5] inline-flex items-center gap-1">
                <span>{isOpen ? "Hide" : "Reveal"}</span>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 transition-transform",
                    isOpen && "rotate-180",
                  )}
                />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.16 }}
                  className="overflow-hidden"
                >
                  <p className="px-4 pb-3.5 pt-2.5 border-t border-[#FECACA]/70 dark:border-[#EF4444]/30 text-sm sm:text-[15.5px] text-[var(--ink-body)] leading-relaxed">
                    {trap.explanation}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

// ─── Flowing Topic Section (Clean Editorial Reading Format) ──────────────────

interface TopicSectionProps {
  topic: Topic;
  chapterId: string;
  index: number;
  totalCount: number;
  fontSize: ReadingFontSize;
  showDiagram: boolean;
  isGuest?: boolean;
  onRequireAuth?: () => void;
  onJumpToTopic?: (targetIndex: number) => void;
  interactiveSlot?: React.ReactNode;
}

const TopicSection = memo(function TopicSection({
  topic,
  chapterId,
  index,
  totalCount,
  fontSize,
  showDiagram,
  isGuest,
  onRequireAuth,
  onJumpToTopic,
  interactiveSlot,
}: TopicSectionProps) {
  const isCompleted = useGameStore((s) =>
    isTopicCompleted(s.completedTopics, chapterId, topic.id),
  );
  const completeTopic = useGameStore((s) => s.completeTopic);
  const [justCompleted, setJustCompleted] = useState(false);

  const readMins = useMemo(() => estimateTopicMinutes(topic), [topic]);

  const uniqueKeyPoints = useMemo(() => {
    if (!topic.keyPoints || topic.keyPoints.length === 0) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const raw of topic.keyPoints) {
      const cleaned = raw.trim().replace(/^([•\-*✦→]|->)\s*/, "");
      const norm = cleaned.toLowerCase();
      if (cleaned && !seen.has(norm)) {
        seen.add(norm);
        result.push(cleaned);
      }
    }
    return result;
  }, [topic.keyPoints]);

  function handleComplete() {
    completeTopic(topic.id, chapterId);
    setJustCompleted(true);
    setTimeout(() => setJustCompleted(false), 1800);
  }

  return (
    <article
      id={`topic-${topic.id}`}
      data-topic-id={topic.id}
      className={cn(
        "scroll-mt-36 space-y-5",
        index > 0 && "pt-10 border-t border-[var(--border)]",
      )}
    >
      {/* 1. Topic Heading + Reading Time + Completion Badge + Thin Divider */}
      <header className="pb-3.5 border-b border-[var(--border)]/80 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-black uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
              TOPIC {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-[var(--ink-muted)] opacity-50">·</span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink-muted)]">
              <Clock className="w-3.5 h-3.5" />
              ~{toBengaliDigits(readMins)} মিনিট
            </span>
          </div>

          <div className="flex items-center gap-2">
            <AnimatePresence>
              {justCompleted && (
                <motion.span
                  initial={{ opacity: 0, y: 6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="px-2.5 py-0.5 rounded-full bg-[#F59E0B] text-[#090D16] border border-[#090D16] text-xs font-mono font-black"
                >
                  +10 XP!
                </motion.span>
              )}
            </AnimatePresence>

            {isCompleted && (
              <span className="inline-flex items-center gap-1 text-xs font-black text-[#047857] dark:text-[#6EE7B7]">
                <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                <span>সম্পন্ন (+১০ XP)</span>
              </span>
            )}
          </div>
        </div>

        <h3 className="text-xl sm:text-2xl md:text-[26px] font-black tracking-tight text-[var(--ink-heading)] leading-snug">
          {topic.title}
        </h3>
      </header>

      {/* 2. One-Line TL;DR Strip */}
      {topic.tldr && <BanglaTldr text={topic.tldr} fontSize={fontSize} />}

      {/* 3. Flowing Reading Explanation (with side-by-side X vs Y & Show more) */}
      {topic.explanation && (
        <FormattedExplanation
          text={topic.explanation}
          title={topic.title}
          fontSize={fontSize}
        />
      )}

      {/* 4. Inline Visual Diagram (1x per kind per chapter) */}
      {showDiagram && <TopicDiagram topicId={topic.id} title={topic.title} />}

      {/* 5. Inline Code Blocks */}
      {topic.codeSnippets && topic.codeSnippets.length > 0 && (
        <div className="space-y-3.5">
          {topic.codeSnippets.map((s, i) => (
            <CodeBlock key={i} snippet={s} />
          ))}
        </div>
      )}

      {/* 6. Interactive Topic Lab (1x per lab per chapter) */}
      {interactiveSlot}

      {/* 7. Comparison Tables */}
      {topic.comparisons && topic.comparisons.length > 0 && (
        <div className="space-y-3.5">
          {topic.comparisons.map((t, i) => (
            <ComparisonTableBlock key={i} table={t} />
          ))}
        </div>
      )}

      {/* 8. Compact Key Takeaways Checklist (Unboxed) */}
      {uniqueKeyPoints.length > 0 && (
        <div className="pt-2 space-y-2.5">
          <h4 className="text-xs font-mono font-black uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
            Key Takeaways Checklist
          </h4>
          <ul className="space-y-2">
            {uniqueKeyPoints.map((pt, i) => (
              <li
                key={i}
                className={cn(
                  "flex items-start gap-2.5 text-[var(--ink-body)]",
                  BODY_TEXT_CLASS[fontSize],
                )}
              >
                <Check
                  className="w-4 h-4 text-[#10B981] shrink-0 mt-1.5"
                  strokeWidth={3}
                />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 9. Slim Trap Callouts (Question Visible, Tap to Reveal Answer) */}
      {topic.traps && topic.traps.length > 0 && (
        <SlimTrapCallout traps={topic.traps} />
      )}

      {/* 10. Inline "Test This Concept" Knowledge Check */}
      {topic.questions && topic.questions.length > 0 && (
        <ConceptCheckQuiz questions={topic.questions} />
      )}

      {/* 11. Topic Footer: Prev / Next + Mark Topic as Done */}
      <footer className="pt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {index > 0 && onJumpToTopic && (
            <button
              type="button"
              onClick={() => onJumpToTopic(index - 1)}
              className="min-h-[42px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[var(--surface-subtle)] hover:border-[#2563EB] border border-[var(--border)] text-xs sm:text-sm font-bold text-[var(--ink-heading)] cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          )}
          {index < totalCount - 1 && onJumpToTopic && (
            <button
              type="button"
              onClick={() => onJumpToTopic(index + 1)}
              className="min-h-[42px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[#2563EB] text-xs sm:text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] cursor-pointer transition-colors"
            >
              <span>Next Topic</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {!isCompleted && (
          <div>
            {isGuest ? (
              <button
                type="button"
                onClick={onRequireAuth}
                className="min-h-[42px] flex items-center gap-2 px-4 py-2 bg-[var(--surface-subtle)] text-[var(--ink-muted)] border border-[var(--border)] cursor-pointer font-bold text-xs sm:text-sm rounded-xl transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>লগইন করে +১০ XP নিন</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                className="min-h-[44px] flex items-center gap-2 px-5 py-2.5 bg-[#10B981] hover:bg-[#059669] text-[#090D16] border border-[#090D16] font-black text-xs sm:text-sm rounded-xl shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
              >
                <CheckCircle2
                  className="w-4 h-4 text-[#090D16]"
                  strokeWidth={2.5}
                />
                <span>✓ সম্পন্ন হয়েছে (+১০ XP)</span>
              </button>
            )}
          </div>
        )}
      </footer>
    </article>
  );
});

// ─── Learn Mode Workspace (2-Column: Left Sticky Outline + Wide Reading Sheet) ─

interface LearnModeProps {
  chapter: Chapter;
  isGuest?: boolean;
  fontSize?: ReadingFontSize;
  focusMode?: boolean;
  onRequireAuth?: () => void;
  renderInteractiveModule?: (
    chapterId: string,
    topicId: string,
  ) => React.ReactNode;
}

export function LearnMode({
  chapter,
  isGuest,
  fontSize = "md",
  focusMode = false,
  onRequireAuth,
  renderInteractiveModule,
}: LearnModeProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({});
  const completedTopics = useGameStore((s) => s.completedTopics);

  const flatTopics = useMemo(() => {
    const items: { sectionTitle: string; topic: Topic; flatIndex: number }[] =
      [];
    let idx = 0;
    for (const sec of chapter.sections) {
      for (const t of sec.topics) {
        if (isLearnableTopic(t)) {
          items.push({ sectionTitle: sec.title, topic: t, flatIndex: idx++ });
        }
      }
    }
    return items;
  }, [chapter.sections]);

  // Deduplicate SVG diagrams per chapter
  const diagramOwnerTopicIds = useMemo(() => {
    const seenKinds = new Set<string>();
    const owners = new Set<string>();
    for (const { topic } of flatTopics) {
      const spec = resolveTopicDiagram(topic.id, topic.title);
      if (spec && !seenKinds.has(spec.kind)) {
        seenKinds.add(spec.kind);
        owners.add(topic.id);
      }
    }
    return owners;
  }, [flatTopics]);

  const completedCount = useMemo(
    () =>
      flatTopics.filter((item) =>
        isTopicCompleted(completedTopics, chapter.id, item.topic.id),
      ).length,
    [flatTopics, completedTopics, chapter.id],
  );

  const progressPct =
    flatTopics.length > 0
      ? Math.round((completedCount / flatTopics.length) * 100)
      : 0;

  // Live IntersectionObserver scroll-spy for sticky sidebar
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const elements = flatTopics
      .map(({ topic }) => document.getElementById(`topic-${topic.id}`))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const tid = visible[0].target.getAttribute("data-topic-id");
          if (tid) setActiveTopicId(tid);
        }
      },
      { rootMargin: "-140px 0px -55% 0px", threshold: 0.05 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [flatTopics]);

  useEffect(() => {
    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const next = window.scrollY > 400;
        setShowBackToTop((prev) => (prev === next ? prev : next));
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpToTopicId = useCallback((topicId: string) => {
    setActiveTopicId(topicId);
    setMobileNavOpen(false);
    const el = document.getElementById(`topic-${topicId}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const jumpToFlatIndex = useCallback(
    (targetIdx: number) => {
      const target = flatTopics[targetIdx];
      if (target) jumpToTopicId(target.topic.id);
    },
    [flatTopics, jumpToTopicId],
  );

  // Keyboard shortcuts: J / ArrowRight = next topic, K / ArrowLeft = previous topic
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const currentIdx = flatTopics.findIndex(
        (ft) => ft.topic.id === activeTopicId,
      );
      const safeIdx = currentIdx === -1 ? 0 : currentIdx;

      if (e.key === "j" || e.key === "J") {
        if (safeIdx < flatTopics.length - 1) {
          e.preventDefault();
          jumpToFlatIndex(safeIdx + 1);
        }
      } else if (e.key === "k" || e.key === "K") {
        if (safeIdx > 0) {
          e.preventDefault();
          jumpToFlatIndex(safeIdx - 1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flatTopics, activeTopicId, jumpToFlatIndex]);

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  let runningIndex = 0;

  return (
    <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start justify-center">
      {/* ── Mobile Collapsible Topic Index ── */}
      <div className="w-full lg:hidden">
        <button
          type="button"
          onClick={() => setMobileNavOpen((o) => !o)}
          className="w-full min-h-[44px] flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--ink-heading)] font-bold text-sm cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <List className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>
              Topics ({completedCount}/{flatTopics.length} done · {progressPct}%)
            </span>
          </span>
          <ChevronDown
            className={cn(
              "w-4 h-4 text-[var(--ink-muted)] transition-transform",
              mobileNavOpen && "rotate-180",
            )}
          />
        </button>

        {mobileNavOpen && (
          <nav
            aria-label="Chapter topics"
            className="mt-2 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] max-h-72 overflow-y-auto space-y-1.5"
          >
            {flatTopics.map(({ topic, flatIndex }) => {
              const done = isTopicCompleted(
                completedTopics,
                chapter.id,
                topic.id,
              );
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => jumpToTopicId(topic.id)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors",
                    activeTopicId === topic.id
                      ? "bg-[#2563EB] text-white"
                      : "bg-[var(--surface-subtle)] text-[var(--ink-body)] hover:text-[#2563EB]",
                  )}
                >
                  <span className="truncate">
                    {flatIndex + 1}. {topic.title}
                  </span>
                  {done && (
                    <CheckCircle2
                      className={cn(
                        "w-3.5 h-3.5 shrink-0",
                        activeTopicId === topic.id
                          ? "text-white"
                          : "text-[#10B981]",
                      )}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* ── Desktop Sticky Left Outline (Hidden in Focus Mode) ── */}
      {!focusMode && (
        <aside
          aria-label="Chapter topic outline"
          className="hidden lg:block w-68 shrink-0 sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] p-4 space-y-4"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-[var(--border)]">
            {/* Circular SVG Progress Ring */}
            <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                <circle
                  cx="24"
                  cy="24"
                  r="19"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-[#E2E8F0] dark:text-[#1E3A5F]"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="19"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 19}
                  strokeDashoffset={
                    2 * Math.PI * 19 - (progressPct / 100) * 2 * Math.PI * 19
                  }
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute font-mono font-black text-[11px] text-[var(--ink-heading)]">
                {progressPct}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-mono font-black uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                Chapter Outline
              </p>
              <p className="text-sm font-black text-[var(--ink-heading)]">
                {completedCount} / {flatTopics.length} Topics
              </p>
            </div>
          </div>

          <nav className="space-y-3">
            {chapter.sections.map((section) => {
              const learnable = section.topics.filter(isLearnableTopic);
              if (learnable.length === 0) return null;
              const isCollapsed = Boolean(collapsedSections[section.id]);

              return (
                <div key={section.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between gap-1 text-[11px] font-mono font-black uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--ink-heading)] px-2 py-1 rounded cursor-pointer"
                  >
                    <span className="truncate text-left">{section.title}</span>
                    <ChevronDown
                      className={cn(
                        "w-3.5 h-3.5 shrink-0 transition-transform",
                        isCollapsed && "-rotate-90",
                      )}
                    />
                  </button>

                  {!isCollapsed &&
                    learnable.map((topic) => {
                      const done = isTopicCompleted(
                        completedTopics,
                        chapter.id,
                        topic.id,
                      );
                      const isActive = activeTopicId === topic.id;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => jumpToTopicId(topic.id)}
                          className={cn(
                            "w-full text-left px-2.5 py-2 rounded-lg text-[13px] font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors",
                            isActive
                              ? "bg-[#2563EB] text-white font-bold"
                              : "text-[var(--ink-body)] hover:bg-[var(--surface-subtle)] hover:text-[#2563EB] dark:hover:text-[#93C5FD]",
                          )}
                        >
                          <span className="truncate">{topic.title}</span>
                          {done && (
                            <CheckCircle2
                              className={cn(
                                "w-3.5 h-3.5 shrink-0",
                                isActive ? "text-white" : "text-[#10B981]",
                              )}
                            />
                          )}
                        </button>
                      );
                    })}
                </div>
              );
            })}
          </nav>

          {/* Subtle keyboard navigation hint */}
          <div className="pt-3 border-t border-[var(--border)] flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
            <Keyboard className="w-3.5 h-3.5 shrink-0" />
            <span>
              Press <kbd className="font-mono font-bold px-1 rounded bg-[var(--surface-subtle)] border border-[var(--border)]">J</kbd> /{" "}
              <kbd className="font-mono font-bold px-1 rounded bg-[var(--surface-subtle)] border border-[var(--border)]">K</kbd> for next/prev topic
            </span>
          </div>
        </aside>
      )}

      {/* ── Wide, Calm, Centered Main Reading Canvas (max ~800px) ── */}
      <div className="min-w-0 flex-1 max-w-[800px] w-full mx-auto">
        <div className="bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-3xl px-5 py-6 sm:px-9 sm:py-9 md:px-12 md:py-10 space-y-12">
          {chapter.sections.map((section) => {
            const learnable = section.topics.filter(isLearnableTopic);
            if (learnable.length === 0) return null;

            return (
              <section key={section.id} className="space-y-8">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono font-black uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                    {section.title}
                  </span>
                  <div className="flex-1 h-px bg-[var(--border)]" />
                </div>

                <div className="space-y-10">
                  {learnable.map((topic) => {
                    const idx = runningIndex++;
                    return (
                      <TopicSection
                        key={topic.id}
                        topic={topic}
                        chapterId={chapter.id}
                        index={idx}
                        totalCount={flatTopics.length}
                        fontSize={fontSize}
                        showDiagram={diagramOwnerTopicIds.has(topic.id)}
                        isGuest={isGuest}
                        onRequireAuth={onRequireAuth}
                        onJumpToTopic={jumpToFlatIndex}
                        interactiveSlot={
                          renderInteractiveModule
                            ? renderInteractiveModule(chapter.id, topic.id)
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* ── Floating "Back to Top" Button ── */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 16 }}
            transition={{ duration: 0.15 }}
            aria-label="Back to top"
            className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 min-h-[44px] flex items-center gap-1.5 px-3.5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] rounded-xl font-black text-xs sm:text-sm tracking-wider uppercase shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none cursor-pointer hover:-translate-y-0.5 transition-all"
          >
            <ArrowUp className="w-4 h-4 text-white" strokeWidth={2.5} />
            <span>উপরে যান</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
