"use client";

import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCw, Shield, ShieldCheck } from "lucide-react";
import type { Chapter, Trap } from "@/lib/schema";
import { useGameStore } from "@/stores/gameStore";
import { cn } from "@/lib/utils";
import { toBengaliDigits, isTrapDefused } from "@/lib/topicUtils";

export interface ScopedTrap extends Trap {
  chapterId: string;
  topicId: string;
  canonicalId: string;
}

function getAllTraps(chapter: Chapter): ScopedTrap[] {
  return chapter.sections.flatMap((s) =>
    s.topics.flatMap((t) =>
      (t.traps ?? []).map((trap) => ({
        ...trap,
        chapterId: chapter.id,
        topicId: t.id,
        canonicalId: `${chapter.id}::${t.id}::${trap.id}`,
      })),
    ),
  );
}

const CATEGORY_META: Record<
  Trap["category"],
  { label: string; badgeClass: string; emoji: string; railClass: string }
> = {
  "interview-gotcha": {
    label: "TRICKY",
    badgeClass:
      "bg-[#FEF2F2] dark:bg-[#7F1D1D]/45 text-[#B91C1C] dark:text-[#FCA5A5] border-[#FECACA] dark:border-[#EF4444]/40",
    emoji: "🎯",
    railClass: "bg-[#EF4444]",
  },
  "common-mistake": {
    label: "Common Mistake",
    badgeClass:
      "bg-[#FFFBEB] dark:bg-[#78350F]/45 text-[#B45309] dark:text-[#FCD34D] border-[#FCD34D] dark:border-[#F59E0B]/40",
    emoji: "⚠️",
    railClass: "bg-[#F59E0B]",
  },
  conceptual: {
    label: "Conceptual",
    badgeClass:
      "bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/40",
    emoji: "💡",
    railClass: "bg-[#10B981]",
  },
};

interface TrapFlipCardProps {
  trap: Trap;
  isDefused: boolean;
  onDefuse: () => void;
}

/**
 * True 3D Flip Trap Card: Front = Question, Back = Explanation + Defuse Action.
 */
function TrapFlipCard({ trap, isDefused, onDefuse }: TrapFlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [xpPop, setXpPop] = useState(false);
  const meta = CATEGORY_META[trap.category];

  function handleDefuseClick(e: React.MouseEvent) {
    e.stopPropagation();
    if (!isDefused) {
      onDefuse();
      setXpPop(true);
      setTimeout(() => setXpPop(false), 1600);
    }
  }

  return (
    <div
      style={{ perspective: "1100px" }}
      onClick={() => setFlipped((f) => !f)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setFlipped((f) => !f);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label="Flip trap card to reveal answer"
      className="relative w-full min-h-[228px] sm:min-h-[250px] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-2xl"
    >
      <div
        style={{
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          transformStyle: "preserve-3d",
        }}
        className="relative w-full h-full min-h-[228px] sm:min-h-[250px] transition-transform duration-500"
      >
        {/* FRONT FACE — Trap Question */}
        <div
          style={{ backfaceVisibility: "hidden" }}
          className={cn(
            "absolute inset-0 w-full h-full rounded-2xl border shadow-[var(--shadow-card)] p-4 sm:p-5 flex flex-col justify-between overflow-hidden",
            isDefused
              ? "bg-[var(--surface-subtle)] border-[#10B981]/60"
              : "bg-[var(--surface)] border-[var(--border)]",
          )}
        >
          <div
            className={cn(
              "absolute top-0 left-0 right-0 h-1.5",
              isDefused ? "bg-[#10B981]" : meta.railClass,
            )}
          />

          <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
            <span
              className={cn(
                "px-2.5 py-0.5 rounded-md border text-[10px] font-mono font-black uppercase tracking-wider",
                meta.badgeClass,
              )}
            >
              {meta.emoji} {meta.label}
            </span>
            {isDefused ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#047857] dark:text-[#6EE7B7] border border-[#10B981]/40 text-[10px] font-mono font-black">
                <ShieldCheck className="w-3 h-3" />
                DEFUSED
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#2563EB] dark:text-[#60A5FA]">
                <RotateCw className="w-3 h-3" />
                Tap to flip
              </span>
            )}
          </div>

          <p
            className={cn(
              "my-auto py-2.5 sm:py-3 font-black text-[15px] sm:text-lg leading-snug",
              isDefused
                ? "line-through decoration-[#10B981] decoration-2 text-[#475569] dark:text-[#94A3B8]"
                : "text-[var(--ink-heading)]",
            )}
          >
            🪤 &ldquo;{trap.statement}&rdquo;
          </p>

          <div className="pt-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-[var(--ink-muted)]">
            <span className="truncate">উত্তর দেখতে কার্ডে ক্লিক করুন</span>
            <span className="text-[#2563EB] dark:text-[#60A5FA] font-mono font-black shrink-0 whitespace-nowrap">
              FLIP →
            </span>
          </div>
        </div>

        {/* BACK FACE — Explanation + Defuse CTA */}
        <div
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
          className="absolute inset-0 w-full h-full rounded-2xl border border-[#2563EB] bg-[var(--surface-subtle)] shadow-[var(--shadow-card)] p-4 sm:p-5 flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#2563EB]" />

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-mono font-black uppercase tracking-wider text-[#B91C1C] dark:text-[#FCA5A5]">
              🔍 কেন ডেভেলপাররা ফাঁদে পড়েন
            </span>
            <AnimatePresence>
              {xpPop && (
                <motion.span
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="px-2 py-0.5 rounded-full bg-[#F59E0B] text-[#090D16] border border-[#090D16] text-[10px] font-mono font-black"
                >
                  +15 XP!
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="my-auto py-2 overflow-y-auto">
            <p className="text-sm sm:text-[15px] text-[var(--ink-body)] leading-relaxed font-medium">
              {trap.explanation}
            </p>
          </div>

          <div className="pt-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleDefuseClick}
              className={cn(
                "min-h-[38px] flex items-center gap-1.5 py-1.5 px-3.5 rounded-xl border font-black text-xs transition-all cursor-pointer",
                isDefused
                  ? "bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#047857] dark:text-[#6EE7B7] border-[#10B981]/50"
                  : "bg-[#EF4444] hover:bg-[#DC2626] text-white border-[#090D16] shadow-[0_2px_0_0_#090D16]",
              )}
            >
              {isDefused ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />✓ ডিফিউজড (+১৫ XP)
                </>
              ) : (
                <>
                  <Shield className="w-3.5 h-3.5" />
                  🛡️ ডিফিউজ করুন (+১৫ XP)
                </>
              )}
            </button>

            <span className="text-[11px] font-mono font-bold text-[var(--ink-muted)]">
              ↺ Flip back
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TrapsModeProps {
  chapter: Chapter;
}

export function TrapsMode({ chapter }: TrapsModeProps) {
  const traps = useMemo(() => getAllTraps(chapter), [chapter]);
  const defusedTrapIds = useGameStore((s) => s.defusedTrapIds);
  const defuseTrap = useGameStore((s) => s.defuseTrap);

  const defusedCount = useMemo(() => {
    return traps.filter((t) =>
      isTrapDefused(defusedTrapIds, t.chapterId, t.topicId, t.id),
    ).length;
  }, [traps, defusedTrapIds]);

  const totalCount = traps.length;
  const progress =
    totalCount > 0 ? Math.round((defusedCount / totalCount) * 100) : 0;

  const handleDefuse = useCallback(
    (canonicalId: string, isCurrentlyDefused: boolean) => {
      if (!isCurrentlyDefused) {
        defuseTrap(canonicalId);
        void import("canvas-confetti").then(({ default: confetti }) => {
          confetti({
            particleCount: 45,
            spread: 65,
            origin: { y: 0.78 },
            colors: ["#2563EB", "#10B981", "#F59E0B", "#EF4444"],
            disableForReducedMotion: true,
          });
        });
      }
    },
    [defuseTrap],
  );

  const gotchas = traps.filter((t) => t.category === "interview-gotcha").length;
  const mistakes = traps.filter((t) => t.category === "common-mistake").length;
  const conceptuals = traps.filter((t) => t.category === "conceptual").length;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pt-2">
      {/* Defusal Tracker Banner */}
      <div className="p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)] relative overflow-hidden">
        <div
          className={cn(
            "absolute top-0 left-0 right-0 h-1",
            defusedCount === totalCount && totalCount > 0
              ? "bg-[#10B981]"
              : "bg-[#EF4444]",
          )}
        />

        <div className="flex items-start justify-between gap-4 mb-4 pt-1">
          <div>
            <p className="text-xs font-mono font-black uppercase tracking-widest text-[var(--ink-muted)] mb-1">
              Trap Defusal Arena · Tap Any Card to Flip
            </p>
            <p className="font-black text-lg sm:text-2xl text-[var(--ink-heading)]">
              {toBengaliDigits(totalCount)} টির মধ্যে{" "}
              {toBengaliDigits(defusedCount)} টি ডিফিউজড 🛡️
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#FFFBEB] dark:bg-[#78350F]/45 border border-[#FCD34D] flex items-center justify-center text-xl">
            {defusedCount === totalCount && totalCount > 0 ? "🏆" : "🪤"}
          </div>
        </div>

        <div className="h-2.5 w-full rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#10B981] to-[#06B6D4] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5 sm:gap-2 mt-3.5 sm:mt-4">
          <span className="py-1.5 px-1.5 sm:py-1 sm:px-2.5 rounded-lg border bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 text-[#B91C1C] dark:text-[#FCA5A5] border-[#FECACA] text-[10.5px] sm:text-xs font-black text-center whitespace-nowrap truncate">
            🚨 {toBengaliDigits(gotchas)}টি ট্রিকি
          </span>
          <span className="py-1.5 px-1.5 sm:py-1 sm:px-2.5 rounded-lg border bg-[#FFFBEB] dark:bg-[#78350F]/40 text-[#B45309] dark:text-[#FCD34D] border-[#FCD34D] text-[10.5px] sm:text-xs font-black text-center whitespace-nowrap truncate">
            ⚠️ {toBengaliDigits(mistakes)}টি সাধারণ ভুল
          </span>
          <span className="py-1.5 px-1.5 sm:py-1 sm:px-2.5 rounded-lg border bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] text-[10.5px] sm:text-xs font-black text-center whitespace-nowrap truncate">
            💡 {toBengaliDigits(conceptuals)}টি কনসেপচুয়াল
          </span>
        </div>
      </div>

      {/* 2-Column Flip-Card Grid on Desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {traps.map((trap) => {
          const isDefused = isTrapDefused(
            defusedTrapIds,
            trap.chapterId,
            trap.topicId,
            trap.id,
          );
          return (
            <TrapFlipCard
              key={trap.canonicalId}
              trap={trap}
              isDefused={isDefused}
              onDefuse={() => handleDefuse(trap.canonicalId, isDefused)}
            />
          );
        })}
      </div>

      {defusedCount === totalCount && totalCount > 0 && (
        <div className="text-center py-8 space-y-2">
          <div className="text-5xl">🏆</div>
          <h3 className="font-black text-2xl text-[#047857] dark:text-[#6EE7B7]">
            All Traps Defused!
          </h3>
          <p className="text-[var(--ink-muted)] font-medium text-sm">
            You&apos;re interview-ready. No trap can catch you now.
          </p>
        </div>
      )}
    </div>
  );
}
