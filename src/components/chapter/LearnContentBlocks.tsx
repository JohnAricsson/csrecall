"use client";

import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Copy,
  Check,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";
import type { Topic, CodeSnippet, ComparisonTable } from "@/lib/schema";
import { cn } from "@/lib/utils";

export type ReadingFontSize = "sm" | "md" | "lg";

export const BODY_TEXT_CLASS: Record<ReadingFontSize, string> = {
  sm: "text-[14.5px] sm:text-[16px] leading-[1.65] sm:leading-[1.8]",
  md: "text-[15.5px] sm:text-[17.5px] leading-[1.7] sm:leading-[1.85]",
  lg: "text-[17px] sm:text-[19.5px] leading-[1.75] sm:leading-[1.9]",
};

// ─── Flowing Study-Format Explanation Renderer ────────────────────────────────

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

export function FormattedExplanation({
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

  // Extract side-by-side comparison pairs when an "X vs Y" topic has 2-4 defined items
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
    isLong && !expanded
      ? (vsPairs ? vsPairs.rest : blocks).slice(0, 4)
      : vsPairs
        ? vsPairs.rest
        : blocks;
  const bodyClass = BODY_TEXT_CLASS[fontSize];

  return (
    <div className="space-y-4">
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

// ─── Code Block (Language Chip, Copy, Horizontal Scroll) ─────────────────────

export function CodeBlock({ snippet }: { snippet: CodeSnippet }) {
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

// ─── One-Line TL;DR Strip ────────────────────────────────────────────────────

export function BanglaTldr({
  text,
  fontSize,
}: {
  text: string;
  fontSize: ReadingFontSize;
}) {
  return (
    <div className="flex items-start gap-2.5 sm:gap-3 rounded-xl bg-[#FFFBEB] dark:bg-[#78350F]/25 border border-[#F59E0B]/70 border-l-4 border-l-[#F59E0B] px-3 py-2.5 sm:px-4 sm:py-3">
      <Lightbulb className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24] shrink-0 mt-0.5 sm:mt-1" />
      <p
        className={cn(
          "text-[var(--ink-heading)] font-medium",
          BODY_TEXT_CLASS[fontSize],
        )}
      >
        <span className="font-mono font-black text-xs uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24] mr-1.5 sm:mr-2">
          এক নজরে:
        </span>
        {text}
      </p>
    </div>
  );
}

// ─── Comparison Table ────────────────────────────────────────────────────────

export function ComparisonTableBlock({ table }: { table: ComparisonTable }) {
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

// ─── Slim Trap Callout (Question Visible, Tap to Reveal Answer) ──────────────

export function SlimTrapCallout({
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
