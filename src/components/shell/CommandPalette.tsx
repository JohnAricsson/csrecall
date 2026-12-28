"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Search, BookOpen, Hash, Lock, ArrowRight, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SearchEntry {
  kind: "chapter" | "topic";
  chapterId: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  href: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  entries: SearchEntry[];
}

export function CommandPalette({
  open,
  onClose,
  entries,
}: CommandPaletteProps) {
  const router = useRouter();
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuery("");
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return entries.filter((e) => e.kind === "chapter").slice(0, 12);
    }
    return entries
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.subtitle.toLowerCase().includes(q),
      )
      .slice(0, 14);
  }, [entries, query]);

  const safeIdx = Math.min(selectedIdx, Math.max(0, filtered.length - 1));

  function handleSelect(entry: SearchEntry) {
    const isLocked = !isAuthenticated && entry.chapterNumber > 2;
    onClose();
    if (isLocked) {
      router.push(`/login?callbackUrl=${encodeURIComponent(entry.href)}`);
    } else {
      router.push(entry.href);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && filtered[safeIdx]) {
      e.preventDefault();
      handleSelect(filtered[safeIdx]!);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search chapters and topics"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-3.5 bg-[#090D16]/55 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-xl rounded-2xl bg-[var(--surface)] border border-[var(--border-strong)] shadow-2xl overflow-hidden"
          >
            {/* Search Input */}
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border)]">
              <Search className="w-4 h-4 text-[#2563EB] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIdx(0);
                }}
                placeholder="Search chapters & topics... (e.g. Stack, SQL, OOP, OS)"
                className="flex-1 bg-transparent text-sm text-[var(--ink-heading)] placeholder:text-[var(--ink-muted)]/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
                  কোনো অধ্যায় বা টপিক পাওয়া যায়নি।
                </p>
              ) : (
                filtered.map((entry, idx) => {
                  const isLocked = !isAuthenticated && entry.chapterNumber > 2;
                  const isSelected = idx === safeIdx;
                  return (
                    <button
                      key={`${entry.kind}-${entry.href}`}
                      type="button"
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={() => handleSelect(entry)}
                      className={cn(
                        "w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer",
                        isSelected
                          ? "bg-[#EFF6FF] dark:bg-[#152C4D] text-[#2563EB] dark:text-[#93C5FD]"
                          : "text-[var(--ink-body)] hover:bg-[var(--surface-subtle)]",
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center shrink-0">
                          {entry.kind === "chapter" ? (
                            <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
                          ) : (
                            <Hash className="w-3.5 h-3.5 text-[#06B6D4]" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--ink-heading)] truncate">
                            {entry.title}
                          </p>
                          <p className="text-[11px] font-mono text-[var(--ink-muted)] truncate">
                            {entry.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFBEB] dark:bg-[#78350F]/40 border border-[#F59E0B]/60 text-[10px] font-bold text-[#B45309] dark:text-[#FCD34D]">
                            <Lock className="w-3 h-3" />
                            Free sign-in
                          </span>
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Keyboard hint bar */}
            <div className="px-4 py-2 bg-[var(--surface-subtle)] border-t border-[var(--border)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)]">
              <span>↑↓ Navigate · ↵ Open · Esc Close</span>
              <span>CSRecall Quick Jump</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
