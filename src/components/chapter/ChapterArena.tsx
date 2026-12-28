"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Trophy,
  CheckCircle2,
  Sparkles,
  Maximize2,
  Minimize2,
} from "lucide-react";
import dynamic from "next/dynamic";
import type { Chapter } from "@/lib/schema";
import type { ChallengeQuestion } from "@/lib/challengeTypes";
import { LearnMode, type ReadingFontSize } from "./LearnMode";
import { renderInteractiveTopicModule } from "@/components/interactive/InteractiveRegistry";
import { Tabs, type TabOption } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/stores/gameStore";
import {
  toBengaliDigits,
  getLearnableTopics,
  isTopicCompleted,
  stripLeadingEmoji,
} from "@/lib/topicUtils";

const PracticeMode = dynamic(
  () => import("./PracticeMode").then((m) => m.PracticeMode),
  {
    loading: () => (
      <div className="flex justify-center items-center py-16 text-[var(--ink-muted)] font-bold text-sm">
        ফ্ল্যাশকার্ড লোড হচ্ছে...
      </div>
    ),
  },
);

const TrapsMode = dynamic(
  () => import("./TrapsMode").then((m) => m.TrapsMode),
  {
    loading: () => (
      <div className="flex justify-center items-center py-16 text-[var(--ink-muted)] font-bold text-sm">
        ট্র্যাপস লোড হচ্ছে...
      </div>
    ),
  },
);

type Mode = "learn" | "practice" | "traps";

interface ChapterArenaProps {
  chapter: Chapter;
  chapterChallenges?: ChallengeQuestion[];
}

const FONT_SIZES: ReadingFontSize[] = ["sm", "md", "lg"];

export function ChapterArena({
  chapter,
  chapterChallenges = [],
}: ChapterArenaProps) {
  const { status } = useSession();
  const isGuest = status === "unauthenticated";

  const router = useRouter();
  const [rawMode, setRawMode] = useState<string>("learn");

  useEffect(() => {
    const syncFromUrl = () => {
      const m = new URLSearchParams(window.location.search).get("mode") ?? "learn";
      setRawMode(m);
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [chapterToast, setChapterToast] = useState(false);
  const [fontSize, setFontSize] = useState<ReadingFontSize>("md");
  const [focusMode, setFocusMode] = useState(false);

  const completedChapterIds = useGameStore((s) => s.completedChapterIds);
  const completedTopics = useGameStore((s) => s.completedTopics);
  const completeChapter = useGameStore((s) => s.completeChapter);
  const isChapterCompleted = completedChapterIds.includes(chapter.id);
  const hasBossFight = chapterChallenges.length > 0;

  // Access Gating Rule: Guest users cannot access chapters beyond Chapter 2
  const isLockedForGuest = isGuest && chapter.chapterNumber > 2;

  const learnableTopics = useMemo(
    () => getLearnableTopics(chapter),
    [chapter],
  );
  const completedCount = useMemo(
    () =>
      learnableTopics.filter((t) =>
        isTopicCompleted(completedTopics, chapter.id, t.id),
      ).length,
    [learnableTopics, completedTopics, chapter.id],
  );

  const activeMode: Mode =
    isGuest && (rawMode === "practice" || rawMode === "traps")
      ? "learn"
      : rawMode === "practice" || rawMode === "traps"
        ? rawMode
        : "learn";

  useEffect(() => {
    if (isGuest && (rawMode === "practice" || rawMode === "traps")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowUnlockModal(true);
    }
  }, [isGuest, rawMode]);

  // Smooth rAF-throttled reading-progress bar tracker
  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const doc = document.documentElement;
        const total = doc.scrollHeight - doc.clientHeight;
        if (total <= 0) {
          setReadProgress(0);
        } else {
          setReadProgress(Math.min(1, Math.max(0, window.scrollY / total)));
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activeMode]);

  const modeOptions: TabOption<Mode>[] = [
    { id: "learn", label: "শিখুন", icon: <span>📖</span> },
    {
      id: "practice",
      label: "প্র্যাকটিস",
      icon: <span>{isGuest ? "🔒" : "🗂️"}</span>,
      locked: isGuest,
    },
    {
      id: "traps",
      label: "ট্র্যাপস",
      icon: <span>{isGuest ? "🔒" : "🪤"}</span>,
      locked: isGuest,
    },
  ];

  function handleModeChange(mode: Mode) {
    setRawMode(mode);
    const params = new URLSearchParams(window.location.search);
    params.set("mode", mode);
    router.push(`?${params.toString()}`, { scroll: false });
  }

  function handleDismissModal() {
    setShowUnlockModal(false);
    if (rawMode === "practice" || rawMode === "traps") {
      setRawMode("learn");
      const params = new URLSearchParams(window.location.search);
      params.set("mode", "learn");
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }

  function stepFontSize(delta: -1 | 1) {
    const idx = FONT_SIZES.indexOf(fontSize);
    const next = FONT_SIZES[Math.min(FONT_SIZES.length - 1, Math.max(0, idx + delta))];
    if (next) setFontSize(next);
  }

  function handleMasterChapter() {
    if (status !== "authenticated") {
      setShowUnlockModal(true);
      return;
    }

    if (isChapterCompleted) return;

    completeChapter(chapter.id);
    setChapterToast(true);
    setTimeout(() => setChapterToast(false), 3200);

    void import("canvas-confetti").then(({ default: confetti }) => {
      confetti({
        particleCount: 110,
        spread: 85,
        origin: { y: 0.65 },
        colors: ["#2563EB", "#06B6D4", "#10B981", "#F59E0B"],
        disableForReducedMotion: true,
      });
    });
  }

  if (isLockedForGuest) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4 relative overflow-hidden">
        <div className="relative z-10 max-w-md w-full bg-[var(--surface)] p-6 sm:p-8 rounded-2xl border border-[var(--border-strong)] shadow-[var(--shadow-card)] text-center space-y-5 text-[var(--ink-body)]">
          <div className="w-16 h-16 rounded-2xl bg-[#FFFBEB] dark:bg-[#78350F]/45 border border-[#F59E0B] flex items-center justify-center text-3xl mx-auto">
            🔒
          </div>
          <div>
            <span className="text-[10px] font-mono font-black uppercase tracking-wider text-[#047857] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#064E3B]/45 px-2.5 py-0.5 rounded border border-[#A7F3D0]">
              100% FREE · NO PAYMENT REQUIRED
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--ink-heading)] mt-2">
              Level {chapter.chapterNumber} — Free Sign-In Required
            </h1>
            <p className="text-[var(--ink-muted)] text-sm font-medium mt-1 leading-relaxed">
              All 12 chapters on CSRecall are 100% free. Chapters 1–2 are open
              immediately for guests; sign in with a free account to unlock
              Chapters 3–12, flashcards, interview traps, and progress tracking.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-2">
            <Link
              href={`/login?callbackUrl=/chapter/${chapter.id}`}
              className="w-full min-h-[44px] inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] shadow-[0_3px_0_0_#090D16] font-black text-sm"
            >
              Sign In Free to Unlock →
            </Link>
            <Link
              href="/"
              className="w-full min-h-[44px] inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-[var(--surface-subtle)] text-[var(--ink-heading)] border border-[var(--border)] font-bold text-sm"
            >
              Back to Quest Map
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-2 sm:pt-3 pb-20 relative">
      {/* ── Accessible Unlock Modal ── */}
      <Modal
        open={showUnlockModal}
        onClose={handleDismissModal}
        title="Sign in required"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#FFFBEB] dark:bg-[#78350F]/45 border border-[#F59E0B] flex items-center justify-center text-2xl shrink-0">
              🔒
            </div>
            <div>
              <span className="text-[10px] font-mono font-black uppercase tracking-wider bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#047857] dark:text-[#6EE7B7] px-2 py-0.5 rounded border border-[#A7F3D0]">
                ১০০% ফ্রি অ্যাকাউন্ট
              </span>
              <h3 className="font-black text-lg sm:text-xl text-[var(--ink-heading)] leading-tight mt-1">
                ⚡ ফ্রি সাইন-ইন করে আনলক করুন
              </h3>
            </div>
          </div>

          <p className="text-[var(--ink-muted)] text-sm font-medium leading-relaxed">
            CSRecall-এর সব ১২টি চ্যাপ্টার, ফ্ল্যাশকার্ড এবং ইন্টারভিউ ট্র্যাপস
            সম্পূর্ণ ফ্রি — কোনো পেমেন্ট লাগে না। ফ্রি অ্যাকাউন্টে সাইন ইন করে
            সব চ্যাপ্টার আনলক করুন ও আপনার XP সেভ রাখুন।
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
            <Link
              href={`/login?callbackUrl=/chapter/${chapter.id}`}
              className="w-full sm:flex-1 min-h-[44px] inline-flex items-center justify-center bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black border border-[#090D16] shadow-[0_3px_0_0_#090D16] px-4 py-2 rounded-xl cursor-pointer transition-all"
            >
              লগইন / রেজিস্টার
            </Link>
            <button
              type="button"
              onClick={handleDismissModal}
              className="w-full sm:w-auto min-h-[44px] bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--ink-heading)] font-bold px-4 py-2 rounded-xl cursor-pointer transition-colors"
            >
              পড়া চালিয়ে যান
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Lightweight Chapter-Clear Celebration Toast ── */}
      <AnimatePresence>
        {chapterToast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#10B981] text-[#090D16] border border-[#090D16] shadow-[0_4px_0_0_#090D16] font-black text-sm flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>চ্যাপ্টার সম্পন্ন! +১০০ XP অর্জিত 🎉</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Sticky Chapter Control Bar with Reading Progress + Study Tools ── */}
      <div className="sticky top-[58px] sm:top-[68px] z-30 px-2.5 sm:px-6 mb-3.5 sm:mb-5">
        <div
          className={cn(
            "relative overflow-hidden bg-[var(--surface-elevated)] backdrop-blur-md text-[var(--ink-body)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-xl sm:rounded-2xl p-2 sm:p-3.5 mx-auto flex flex-col gap-2 transition-all",
            focusMode ? "max-w-[840px]" : "max-w-[1220px]",
          )}
        >
          {/* Reading-progress bar along bottom edge */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-[3px] bg-[var(--surface-subtle)]"
          >
            <div
              className="h-full bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#10B981] origin-left transition-transform duration-75"
              style={{ transform: `scaleX(${readProgress})` }}
            />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 lg:gap-4">
            {/* Row 1: Back + Title + (Mobile A-/A+ inline so no awkward 3rd row) */}
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
              <Link
                href="/"
                className="flex-shrink-0 min-h-[34px] sm:min-h-[38px] flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-sm font-black text-[var(--ink-heading)] hover:text-[#2563EB] hover:border-[#2563EB] transition-colors group cursor-pointer bg-[var(--surface-subtle)] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border border-[var(--border)]"
              >
                <ArrowLeft
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:-translate-x-0.5 transition-transform"
                  strokeWidth={2.5}
                />
                <span>MAP</span>
              </Link>

              <div className="w-px h-5 sm:h-6 bg-[var(--border)] flex-shrink-0" />

              <div className="min-w-0 flex-1">
                <h1 className="font-black text-[var(--ink-heading)] text-[13px] sm:text-base md:text-lg leading-tight truncate flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[#2563EB] dark:text-[#60A5FA] font-mono text-[11px] sm:text-sm shrink-0">
                    CH {String(chapter.chapterNumber).padStart(2, "0")}
                  </span>
                  <span className="truncate">
                    {stripLeadingEmoji(chapter.title)}
                  </span>
                  {isChapterCompleted && (
                    <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F59E0B] flex-shrink-0" />
                  )}
                </h1>
              </div>

              {/* Mobile-inline A-/A+ controls (avoids extra orphan row on 360-430px) */}
              {activeMode === "learn" && (
                <div
                  role="group"
                  aria-label="Reading font size"
                  className="inline-flex lg:hidden items-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5 shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => stepFontSize(-1)}
                    disabled={fontSize === "sm"}
                    aria-label="Decrease font size"
                    title="Decrease text size"
                    className="min-h-[30px] px-2 rounded-md font-mono font-black text-[11px] text-[var(--ink-heading)] hover:bg-[var(--surface)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                  >
                    A-
                  </button>
                  <span className="w-px h-3.5 bg-[var(--border)]" />
                  <button
                    type="button"
                    onClick={() => stepFontSize(1)}
                    disabled={fontSize === "lg"}
                    aria-label="Increase font size"
                    title="Increase text size"
                    className="min-h-[30px] px-2 rounded-md font-mono font-black text-[11px] text-[var(--ink-heading)] hover:bg-[var(--surface)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                  >
                    A+
                  </button>
                </div>
              )}

              <span className="flex-shrink-0 hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-muted)] text-xs font-bold">
                <Clock className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                {toBengaliDigits(chapter.estimatedMinutes)} মিনিট
                <span className="opacity-40">·</span>
                <span className="text-[#047857] dark:text-[#6EE7B7] font-mono font-black">
                  {completedCount}/{learnableTopics.length}
                </span>
              </span>
            </div>

            {/* Row 2 (Mobile): Full-width Segmented Mode Tabs | Desktop: A-/A+ + Focus + Tabs */}
            <div className="flex items-center justify-end gap-2 w-full lg:w-auto">
              {activeMode === "learn" && (
                <div className="hidden lg:flex items-center gap-1.5">
                  {/* Desktop Font Size Controls */}
                  <div
                    role="group"
                    aria-label="Reading font size"
                    className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => stepFontSize(-1)}
                      disabled={fontSize === "sm"}
                      aria-label="Decrease font size"
                      title="Decrease text size"
                      className="min-h-[34px] px-2.5 rounded-lg font-mono font-black text-xs text-[var(--ink-heading)] hover:bg-[var(--surface)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                    >
                      A-
                    </button>
                    <span className="w-px h-4 bg-[var(--border)]" />
                    <button
                      type="button"
                      onClick={() => stepFontSize(1)}
                      disabled={fontSize === "lg"}
                      aria-label="Increase font size"
                      title="Increase text size"
                      className="min-h-[34px] px-2.5 rounded-lg font-mono font-black text-xs text-[var(--ink-heading)] hover:bg-[var(--surface)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                    >
                      A+
                    </button>
                  </div>

                  {/* Distraction-free Focus Mode */}
                  <button
                    type="button"
                    onClick={() => setFocusMode((f) => !f)}
                    aria-pressed={focusMode}
                    title={
                      focusMode
                        ? "Exit focus mode (show outline)"
                        : "Focus mode (hide outline)"
                    }
                    className={cn(
                      "inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl border font-bold text-xs cursor-pointer transition-colors",
                      focusMode
                        ? "bg-[#2563EB] text-white border-[#090D16]"
                        : "bg-[var(--surface-subtle)] text-[var(--ink-heading)] border-[var(--border)] hover:border-[#2563EB]",
                    )}
                  >
                    {focusMode ? (
                      <>
                        <Minimize2 className="w-3.5 h-3.5" />
                        <span>Exit Focus</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Focus</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <Tabs
                options={modeOptions}
                active={activeMode}
                onChange={handleModeChange}
                onLockedClick={() => setShowUnlockModal(true)}
                layoutId="chapter-mode-tab"
                ariaLabel="Chapter study mode"
                className="w-full lg:w-auto"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Mode Content ── */}
      <div
        className={cn(
          "mx-auto px-3.5 sm:px-6 py-2 transition-all",
          focusMode && activeMode === "learn"
            ? "max-w-[840px]"
            : "max-w-[1220px]",
        )}
      >
        <AnimatePresence mode="wait">
          {activeMode === "learn" && (
            <motion.div
              key="learn"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              <LearnMode
                chapter={chapter}
                chapterChallenges={chapterChallenges}
                isGuest={isGuest}
                fontSize={fontSize}
                focusMode={focusMode}
                onRequireAuth={() => setShowUnlockModal(true)}
                renderInteractiveModule={renderInteractiveTopicModule}
              />
            </motion.div>
          )}

          {activeMode === "practice" && (
            <motion.div
              key="practice"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              <PracticeMode chapter={chapter} />
            </motion.div>
          )}

          {activeMode === "traps" && (
            <motion.div
              key="traps"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              <TrapsMode chapter={chapter} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Chapter Complete Button (Only for chapters without a Boss Fight yet) ── */}
        {!hasBossFight && (
          <div className="mt-14 text-center">
            <button
              type="button"
              disabled={isChapterCompleted}
              onClick={handleMasterChapter}
              className={cn(
                "min-h-[52px] inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl border font-black text-base sm:text-lg uppercase tracking-wider transition-all",
                isChapterCompleted
                  ? "bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/40 cursor-default"
                  : "bg-[#2563EB] hover:bg-[#1D4ED8] text-white border-[#1D4ED8] dark:border-[#60A5FA] shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none cursor-pointer hover:-translate-y-0.5",
              )}
            >
              {isChapterCompleted ? (
                <>
                  <CheckCircle2 className="w-6 h-6" strokeWidth={2.5} />
                  <span>✓ চ্যাপ্টার ক্লিয়ার (+১০০ XP)</span>
                </>
              ) : (
                <>
                  <Trophy className="w-6 h-6 text-[#F59E0B]" />
                  <span>🏆 চ্যাপ্টার সম্পন্ন (+১০০ XP)</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
