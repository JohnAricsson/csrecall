"use client";

import { useState, useCallback, memo, useMemo } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  Clock,
  BookOpen,
  Lock,
  ArrowRight,
  Layers,
  ShieldAlert,
  CheckCircle2,
  Compass,
  Flame,
  Zap,
  Play,
} from "lucide-react";
import type { Chapter } from "@/lib/schema";
import { ChapterDiagram } from "@/components/dashboard/ChapterDiagram";
import { Modal } from "@/components/ui/Modal";
import { TiltCard } from "@/components/ui/TiltCard";
import { useGameStore } from "@/stores/gameStore";
import { isTopicCompleted, getLearnableTopics } from "@/lib/topicUtils";
import { getLevelInfo } from "@/lib/gameConstants";
import { useHydration } from "@/hooks/useHydration";
import { cn } from "@/lib/utils";

function toTitleCase(title: string): string {
  const ACRONYMS = new Set([
    "OOP",
    "OS",
    "SQL",
    "CPU",
    "RAM",
    "CAP",
    "I/O",
    "API",
    "REST",
    "HTTP",
    "TCP",
    "IP",
    "DNS",
    "ACID",
    "JVM",
    "AI",
    "ML",
    "HTML",
    "CSS",
    "DBMS",
  ]);
  return title
    .replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, "")
    .split(" ")
    .map((word) => {
      if (!word) return "";
      const cleanWord = word.replace(/[^a-zA-Z0-9/]/g, "").toUpperCase();
      if (ACRONYMS.has(cleanWord)) {
        return word.replace(cleanWord, cleanWord);
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

function getTierStyle(num: number) {
  if (num <= 3) {
    return {
      bar: "bg-[#10B981]",
      ring: "#10B981",
      badge:
        "bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/40",
    };
  }
  if (num <= 6) {
    return {
      bar: "bg-[#2563EB]",
      ring: "#2563EB",
      badge:
        "bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 text-[#2563EB] dark:text-[#93C5FD] border-[#BFDBFE] dark:border-[#3B82F6]/40",
    };
  }
  if (num <= 9) {
    return {
      bar: "bg-[#F59E0B]",
      ring: "#F59E0B",
      badge:
        "bg-[#FFFBEB] dark:bg-[#78350F]/50 text-[#B45309] dark:text-[#FCD34D] border-[#FCD34D] dark:border-[#F59E0B]/40",
    };
  }
  return {
    bar: "bg-[#EF4444]",
    ring: "#EF4444",
    badge:
      "bg-[#FEF2F2] dark:bg-[#7F1D1D]/50 text-[#B91C1C] dark:text-[#FCA5A5] border-[#FECACA] dark:border-[#EF4444]/40",
  };
}

/** Prominent Game-Node Medallion with SVG Progress Ring & Pulse Halo */
function NodeMedallion({
  chapterNumber,
  progress,
  color,
  isCompleted,
  isLocked,
  isCurrent,
}: {
  chapterNumber: number;
  progress: number;
  color: string;
  isCompleted: boolean;
  isLocked: boolean;
  isCurrent: boolean;
}) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset =
    circumference - (Math.min(100, Math.max(0, progress)) / 100) * circumference;

  return (
    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
      {isCurrent && !isLocked && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#2563EB]/25 animate-ping"
        />
      )}
      <svg className="w-12 h-12 -rotate-90 relative z-10" viewBox="0 0 48 48">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="var(--surface)"
          stroke="currentColor"
          strokeWidth="3.5"
          className="text-[#E2E8F0] dark:text-[#1E3A5F]"
        />
        {!isLocked && (
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            stroke={isCompleted ? "#10B981" : color}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        )}
      </svg>
      <span className="absolute z-20 font-mono font-black text-xs text-[var(--ink-heading)]">
        {isLocked ? (
          <Lock className="w-4 h-4 text-[#B45309] dark:text-[#FCD34D]" />
        ) : isCompleted ? (
          <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
        ) : (
          String(chapterNumber).padStart(2, "0")
        )}
      </span>
    </div>
  );
}

interface GameNodeCardProps {
  chapter: Chapter;
  isCompleted: boolean;
  isLocked: boolean;
  isCurrent: boolean;
  progress: number;
  topicCount: number;
  flashcardCount: number;
  trapCount: number;
  onLockedClick: (chapter: Chapter) => void;
}

const GameNodeCard = memo(function GameNodeCard({
  chapter,
  isCompleted,
  isLocked,
  isCurrent,
  progress,
  topicCount,
  flashcardCount,
  trapCount,
  onLockedClick,
}: GameNodeCardProps) {
  const [shaking, setShaking] = useState(false);
  const tier = getTierStyle(chapter.chapterNumber);
  const normalizedTitle = toTitleCase(chapter.title);
  const levelLabel = `LVL ${String(chapter.chapterNumber).padStart(2, "0")}`;

  function triggerLockedShake() {
    setShaking(true);
    setTimeout(() => {
      setShaking(false);
      onLockedClick(chapter);
    }, 280);
  }

  const inner = (
    <TiltCard className="h-full">
      <motion.div
        animate={shaking ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
        transition={{ duration: 0.28 }}
        className={cn(
          "relative h-full rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-200 group select-none bg-[var(--surface)] border",
          isCompleted
            ? "border-[#10B981] shadow-[0_0_24px_-4px_rgba(16,185,129,0.35)]"
            : isCurrent && !isLocked
              ? "border-[#2563EB] ring-2 ring-[#2563EB]/30 shadow-[0_12px_30px_-10px_rgba(37,99,235,0.35)]"
              : "border-[var(--border)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)]",
        )}
      >
        <div className={cn("h-1.5 w-full", tier.bar)} />

        {/* Top Node Header + Diagram */}
        <div className="px-4 pt-3.5 pb-2.5 bg-[var(--surface-subtle)] border-b border-[var(--border)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2.5">
              <NodeMedallion
                chapterNumber={chapter.chapterNumber}
                progress={progress}
                color={tier.ring}
                isCompleted={isCompleted}
                isLocked={isLocked}
                isCurrent={isCurrent}
              />
              <div>
                <span
                  className={cn(
                    "inline-block px-2 py-0.5 text-[10px] font-mono font-black uppercase tracking-wider rounded border",
                    tier.badge,
                  )}
                >
                  {levelLabel}
                </span>
                {isCurrent && !isLocked && (
                  <span className="ml-1.5 inline-block px-1.5 py-0.5 text-[9px] font-mono font-black uppercase rounded bg-[#2563EB] text-white">
                    CURRENT
                  </span>
                )}
              </div>
            </div>

            {isLocked ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-[#FFFBEB] dark:bg-[#78350F]/50 text-[#B45309] dark:text-[#FCD34D] border border-[#F59E0B]">
                <Lock className="w-3 h-3" />
                LOCKED
              </span>
            ) : isCompleted ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#6EE7B7] border border-[#10B981]/50">
                CLEARED
              </span>
            ) : (
              <span className="text-[11px] font-mono font-black text-[#2563EB] dark:text-[#60A5FA]">
                {progress}%
              </span>
            )}
          </div>

          <ChapterDiagram chapterNumber={chapter.chapterNumber} />
        </div>

        {/* Title & Hover Mini Preview */}
        <div className="p-4 flex flex-col justify-between flex-1 gap-3">
          <h3
            title={normalizedTitle}
            className="line-clamp-2 font-black text-[15px] sm:text-base leading-snug text-[var(--ink-heading)] group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors"
          >
            {normalizedTitle}
          </h3>

          {/* Mini Preview Strip */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-semibold text-[var(--ink-muted)] bg-[var(--surface-subtle)] px-2.5 py-1.5 rounded-xl border border-[var(--border)]">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-[#10B981]" />
              {topicCount}
            </span>
            <span className="inline-flex items-center gap-1">
              <Layers className="w-3 h-3 text-[#F59E0B]" />
              {flashcardCount}
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldAlert className="w-3 h-3 text-[#EF4444]" />
              {trapCount}
            </span>
            <span className="inline-flex items-center gap-1 ml-auto">
              <Clock className="w-3 h-3" />
              {chapter.estimatedMinutes}m
            </span>
          </div>

          <div className="flex items-center justify-between text-xs font-bold pt-1">
            <span className="text-[var(--ink-muted)]">
              {isLocked
                ? "Free sign-in required"
                : isCompleted
                  ? "১০০% সম্পন্ন"
                  : progress > 0
                    ? `${progress}% সম্পন্ন`
                    : "শুরু করুন"}
            </span>
            <span
              className={cn(
                "font-black inline-flex items-center gap-1",
                isLocked
                  ? "text-[#090D16] bg-[#F59E0B] px-2.5 py-0.5 rounded-lg border border-[#090D16]"
                  : "text-[#2563EB] dark:text-[#60A5FA]",
              )}
            >
              {isLocked ? (
                "Unlock"
              ) : (
                <>
                  <span>প্রবেশ করুন</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </span>
          </div>
        </div>
      </motion.div>
    </TiltCard>
  );

  return isLocked ? (
    <div
      onClick={triggerLockedShake}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerLockedShake();
        }
      }}
      className="block w-full h-full cursor-pointer"
    >
      {inner}
    </div>
  ) : (
    <Link href={`/chapter/${chapter.id}`} className="block w-full h-full">
      {inner}
    </Link>
  );
});

interface QuestMapProps {
  chapters: Chapter[];
}

export function QuestMap({ chapters }: QuestMapProps) {
  const { status } = useSession();
  const hydrated = useHydration();
  const xp = useGameStore((s) => s.xp);
  const streakDays = useGameStore((s) => s.streakDays);
  const completedChapterIds = useGameStore((s) => s.completedChapterIds);
  const completedTopics = useGameStore((s) => s.completedTopics);

  const isAuthenticated = status === "authenticated";
  const levelInfo = getLevelInfo(xp);

  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [selectedLockedChapter, setSelectedLockedChapter] =
    useState<Chapter | null>(null);

  const handleLockedClick = useCallback((chapter: Chapter) => {
    setSelectedLockedChapter(chapter);
    setShowUnlockModal(true);
  }, []);

  const enriched = useMemo(() => {
    return chapters.map((chapter) => {
      const isCompleted = hydrated && completedChapterIds.includes(chapter.id);
      const learnableTopics = getLearnableTopics(chapter);
      const totalTopics = learnableTopics.length;
      const finishedTopics = learnableTopics.filter((t) =>
        isTopicCompleted(completedTopics, chapter.id, t.id),
      ).length;
      const flashcardCount = chapter.sections.reduce(
        (sum, s) =>
          sum +
          s.topics.reduce((ts, t) => ts + (t.flashcards?.length ?? 0), 0),
        0,
      );
      const trapCount = chapter.sections.reduce(
        (sum, s) =>
          sum + s.topics.reduce((ts, t) => ts + (t.traps?.length ?? 0), 0),
        0,
      );
      const progress = isCompleted
        ? 100
        : totalTopics > 0
          ? Math.round((finishedTopics / totalTopics) * 100)
          : 0;
      const isLocked = !isAuthenticated && chapter.chapterNumber > 2;

      return {
        chapter,
        isCompleted,
        isLocked,
        progress,
        topicCount: totalTopics,
        flashcardCount,
        trapCount,
      };
    });
  }, [chapters, hydrated, completedChapterIds, completedTopics, isAuthenticated]);

  const currentItem =
    enriched.find((e) => !e.isLocked && !e.isCompleted) ?? enriched[0] ?? null;

  // Group into winding S-curve rows of 3 on desktop (Row 0 L->R, Row 1 R->L, Row 2 L->R, Row 3 R->L)
  const rows = useMemo(() => {
    const out: { rowIdx: number; reversed: boolean; items: typeof enriched }[] =
      [];
    for (let i = 0; i < enriched.length; i += 3) {
      const rowIdx = Math.floor(i / 3);
      out.push({
        rowIdx,
        reversed: rowIdx % 2 === 1,
        items: enriched.slice(i, i + 3),
      });
    }
    return out;
  }, [enriched]);

  return (
    <section id="quest-map" className="scroll-mt-20 space-y-5">
      {/* Top Player HUD Card + Sticky Continue Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Player HUD Card */}
        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#F59E0B] text-[#090D16] border border-[#090D16] font-mono font-black text-xs">
                LV.{levelInfo.level}
              </span>
              <span className="font-black text-sm text-[var(--ink-heading)] truncate">
                {levelInfo.title}
              </span>
              {streakDays > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-mono font-black text-[#EF4444]">
                  <Flame className="w-3.5 h-3.5 fill-[#EF4444]" />
                  {streakDays}d
                </span>
              )}
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#10B981] transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1 font-bold">
                <Zap className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />
                {xp} XP
              </span>
              <span>
                {hydrated ? completedChapterIds.length : 0}/{chapters.length}{" "}
                Cleared
              </span>
            </div>
          </div>
        </div>

        {/* Continue Where You Left Off Bar */}
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-black uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 px-2.5 py-0.5 rounded-full border border-[#BFDBFE]">
                <Compass className="w-3 h-3" />
                QUEST MAP · 12 LEVELS
              </span>
              {!isAuthenticated && (
                <span className="text-[10px] font-mono font-bold text-[#B45309] dark:text-[#FCD34D] bg-[#FFFBEB] dark:bg-[#78350F]/45 px-2 py-0.5 rounded-full border border-[#F59E0B]">
                  Ch 1–2 Free
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-black text-[var(--ink-heading)] truncate mt-1">
              {currentItem
                ? `Continue: LVL ${String(currentItem.chapter.chapterNumber).padStart(2, "0")} — ${toTitleCase(currentItem.chapter.title)}`
                : "All 12 Quest Levels Cleared!"}
            </h2>
          </div>

          {currentItem && (
            <Link
              href={`/chapter/${currentItem.chapter.id}?mode=learn`}
              className="shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none font-black text-xs sm:text-sm whitespace-nowrap transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Resume Level</span>
            </Link>
          )}
        </div>
      </div>

      {/* Winding S-Curve Game Board */}
      <div className="relative bg-[var(--surface)]/55 dark:bg-[var(--surface)]/35 backdrop-blur-xs border border-[var(--border)] rounded-3xl p-4 sm:p-6 lg:p-8 space-y-6">
        {rows.map((row, rIdx) => {
          const orderedItems = row.reversed
            ? [...row.items].reverse()
            : row.items;
          const hasNextRow = rIdx < rows.length - 1;

          return (
            <div key={row.rowIdx} className="relative">
              {/* Desktop horizontal winding path rail behind the 3 nodes */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-1/2 left-[14%] right-[14%] h-1.5 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#2563EB]/30 via-[#06B6D4]/45 to-[#10B981]/35"
              />

              {/* Nodes Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7 relative z-10">
                {orderedItems.map((item) => (
                  <GameNodeCard
                    key={item.chapter.id}
                    chapter={item.chapter}
                    isCompleted={item.isCompleted}
                    isLocked={item.isLocked}
                    isCurrent={currentItem?.chapter.id === item.chapter.id}
                    progress={item.progress}
                    topicCount={item.topicCount}
                    flashcardCount={item.flashcardCount}
                    trapCount={item.trapCount}
                    onLockedClick={handleLockedClick}
                  />
                ))}
              </div>

              {/* Winding S-Turn Vertical Connector to Next Row */}
              {hasNextRow && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "hidden lg:flex items-center h-6 px-[15%]",
                    row.reversed ? "justify-start" : "justify-end",
                  )}
                >
                  <div className="w-1.5 h-full rounded-full bg-gradient-to-b from-[#06B6D4]/60 to-[#2563EB]/50" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Accessible Unlock Modal */}
      <Modal
        open={showUnlockModal}
        onClose={() => setShowUnlockModal(false)}
        title="Unlock all 12 chapters"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FFFBEB] dark:bg-[#78350F]/45 border border-[#F59E0B] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#B45309] dark:text-[#FCD34D]" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-black uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 px-2 py-0.5 rounded border border-[#BFDBFE]">
                Free Member Access
              </span>
              <h3 className="font-black text-xl text-[var(--ink-heading)] leading-tight mt-1">
                সব ১২টি চ্যাপ্টার আনলক করুন
              </h3>
            </div>
          </div>

          {selectedLockedChapter && (
            <div className="p-3 bg-[var(--surface-subtle)] rounded-xl border border-[var(--border)] text-xs text-[var(--ink-heading)] font-bold">
              Target: Chapter {selectedLockedChapter.chapterNumber} —{" "}
              {toTitleCase(selectedLockedChapter.title)}
            </div>
          )}

          <p className="text-[var(--ink-muted)] text-sm leading-relaxed">
            Chapter 3 থেকে 12, সম্পূর্ণ ফ্ল্যাশকার্ড ডেক, ট্র্যাপ ব্যাংক এবং
            cloud progress tracking ব্যবহার করতে একটি ফ্রি অ্যাকাউন্ট প্রয়োজন।
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setShowUnlockModal(false)}
              className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-[var(--surface-subtle)] text-[var(--ink-heading)] border border-[var(--border-strong)] font-bold text-sm cursor-pointer order-2 sm:order-1"
            >
              ঘুরে দেখুন
            </button>
            <Link
              href={
                selectedLockedChapter
                  ? `/login?callbackUrl=/chapter/${selectedLockedChapter.id}`
                  : "/login"
              }
              className="flex-1 order-1 sm:order-2"
            >
              <button
                type="button"
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] shadow-[0_3px_0_0_#090D16] font-black text-sm cursor-pointer"
              >
                ফ্রিতে সাইন ইন করুন →
              </button>
            </Link>
          </div>
        </div>
      </Modal>
    </section>
  );
}
