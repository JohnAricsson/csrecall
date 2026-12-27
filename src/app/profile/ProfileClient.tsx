"use client";

import { useState, useEffect } from "react";
import { signOut } from "next-auth/react";
import {
  User,
  LogOut,
  Zap,
  BookOpen,
  ShieldAlert,
  Trophy,
  RotateCcw,
  Lock,
  CheckCircle2,
  Sparkles,
  Award,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useGameStore } from "@/stores/gameStore";
import {
  BADGE_REQUIREMENTS,
  LEVEL_TIERS,
  getLevelInfo,
} from "@/lib/gameConstants";
import { cn } from "@/lib/utils";

export interface InitialProfileProgress {
  xp: number;
  streakDays: number;
  completedChapterIds: string[];
  completedTopics: string[];
  defusedTrapIds: string[];
  masteredFlashcardIds: string[];
}

interface ProfileClientProps {
  user: {
    name: string;
    email: string;
    image?: string | null;
    joinDate: string;
  };
  initialProgress?: InitialProfileProgress;
}

export function ProfileClient({ user, initialProgress }: ProfileClientProps) {
  const [showReset, setShowReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const isHydrated = useGameStore((s) => s.isHydrated);
  const storeXp = useGameStore((s) => s.xp);
  const storeCompletedChapters = useGameStore((s) => s.completedChapterIds);
  const storeDefusedTraps = useGameStore((s) => s.defusedTrapIds);
  const storeMasteredFlashcards = useGameStore((s) => s.masteredFlashcardIds);
  const hydrateFromServer = useGameStore((s) => s.hydrateFromServer);
  const reset = useGameStore((s) => s.reset);

  // Always sync fresh SSR-fetched progress into the shared store so Navbar & Profile stay 100% aligned
  useEffect(() => {
    if (initialProgress) {
      hydrateFromServer(initialProgress);
    }
  }, [initialProgress, hydrateFromServer]);

  // Render SSR initialProgress immediately on first paint before store hydration finishes (prevents 0 XP flash)
  const xp = isHydrated ? storeXp : (initialProgress?.xp ?? storeXp);
  const completedChapterIds = isHydrated
    ? storeCompletedChapters
    : (initialProgress?.completedChapterIds ?? storeCompletedChapters);
  const defusedTrapIds = isHydrated
    ? storeDefusedTraps
    : (initialProgress?.defusedTrapIds ?? storeDefusedTraps);
  const masteredFlashcardIds = isHydrated
    ? storeMasteredFlashcards
    : (initialProgress?.masteredFlashcardIds ?? storeMasteredFlashcards);

  const totalTrapsDefused = defusedTrapIds.length;
  const levelInfo = getLevelInfo(xp);
  const chapterMasteryPct = Math.min(
    100,
    Math.round((completedChapterIds.length / 12) * 100),
  );

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/user/reset", { method: "POST" });
      if (res.ok) {
        reset();
        setResetSuccess(true);
        setShowReset(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setResetting(false);
    }
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const allBadges = [
    {
      id: "novice-coder",
      title: "Novice Coder",
      bnTitle: "নতুন কোডার",
      hint: `${BADGE_REQUIREMENTS.NOVICE_CODER.xp} XP অর্জন করুন`,
      current: Math.min(xp, BADGE_REQUIREMENTS.NOVICE_CODER.xp),
      target: BADGE_REQUIREMENTS.NOVICE_CODER.xp,
      unit: "XP",
      accent: "bg-[#2563EB]",
      isUnlocked: xp >= BADGE_REQUIREMENTS.NOVICE_CODER.xp,
    },
    {
      id: "trap-defuser",
      title: "Trap Defuser",
      bnTitle: "ট্র্যাপ ডিফিউজার",
      hint: `${BADGE_REQUIREMENTS.TRAP_DEFUSER.traps}টি ট্র্যাপ ডিফিউজ করুন`,
      current: Math.min(totalTrapsDefused, BADGE_REQUIREMENTS.TRAP_DEFUSER.traps),
      target: BADGE_REQUIREMENTS.TRAP_DEFUSER.traps,
      unit: "Traps",
      accent: "bg-[#EF4444]",
      isUnlocked: totalTrapsDefused >= BADGE_REQUIREMENTS.TRAP_DEFUSER.traps,
    },
    {
      id: "memory-engine",
      title: "Memory Engine",
      bnTitle: "মেমোরি ইঞ্জিন",
      hint: `${BADGE_REQUIREMENTS.MEMORY_ENGINE.flashcards}টি ফ্ল্যাশকার্ড মাস্টার করুন`,
      current: Math.min(
        masteredFlashcardIds.length,
        BADGE_REQUIREMENTS.MEMORY_ENGINE.flashcards,
      ),
      target: BADGE_REQUIREMENTS.MEMORY_ENGINE.flashcards,
      unit: "Cards",
      accent: "bg-[#06B6D4]",
      isUnlocked:
        masteredFlashcardIds.length >=
        BADGE_REQUIREMENTS.MEMORY_ENGINE.flashcards,
    },
    {
      id: "system-architect",
      title: "System Architect",
      bnTitle: "সিস্টেম আর্কিটেক্ট",
      hint: `${BADGE_REQUIREMENTS.SYSTEM_ARCHITECT.chapters}টি চ্যাপ্টার সম্পন্ন করুন`,
      current: Math.min(
        completedChapterIds.length,
        BADGE_REQUIREMENTS.SYSTEM_ARCHITECT.chapters,
      ),
      target: BADGE_REQUIREMENTS.SYSTEM_ARCHITECT.chapters,
      unit: "Ch",
      accent: "bg-[#10B981]",
      isUnlocked:
        completedChapterIds.length >=
        BADGE_REQUIREMENTS.SYSTEM_ARCHITECT.chapters,
    },
    {
      id: "interview-grandmaster",
      title: "Grandmaster",
      bnTitle: "ইন্টারভিউ গ্র্যান্ডমাস্টার",
      hint: `${BADGE_REQUIREMENTS.INTERVIEW_GRANDMASTER.xp} XP অর্জন করুন`,
      current: Math.min(xp, BADGE_REQUIREMENTS.INTERVIEW_GRANDMASTER.xp),
      target: BADGE_REQUIREMENTS.INTERVIEW_GRANDMASTER.xp,
      unit: "XP",
      accent: "bg-[#F59E0B]",
      isUnlocked: xp >= BADGE_REQUIREMENTS.INTERVIEW_GRANDMASTER.xp,
    },
  ];

  const unlockedCount = allBadges.filter((b) => b.isUnlocked).length;

  return (
    <div className="relative min-h-screen overflow-x-hidden pb-16">
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8">
        {/* ── 1. Hero Profile Card + Level Progress Module ── */}
        <section
          aria-label="Profile overview"
          className="relative overflow-hidden rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] shadow-[var(--shadow-card)] p-5 sm:p-7 space-y-5"
        >
          {/* Top cobalt-to-cyan accent bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#2563EB]" />

          {/* Identity + Sign Out Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 text-center sm:text-left min-w-0">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name}
                  width={72}
                  height={72}
                  decoding="async"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl border border-[#CBD5E1] dark:border-[var(--border)] object-cover shrink-0 shadow-xs"
                />
              ) : (
                <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl border border-[#2563EB]/30 bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 flex items-center justify-center text-[#2563EB] dark:text-[#93C5FD] shrink-0">
                  <User className="w-8 h-8" />
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-[#090D16] dark:text-[#F8FAFC] tracking-tight leading-tight">
                    {user.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 text-[#2563EB] dark:text-[#93C5FD] border border-[#BFDBFE] dark:border-[#3B82F6]/40 font-mono font-black text-xs">
                    LV.{levelInfo.level} · {levelInfo.title}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#1E293B] dark:text-[#CBD5E1] truncate">
                  {user.email} · Joined {user.joinDate}
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="w-full sm:w-auto shrink-0 border border-[#CBD5E1] dark:border-[var(--border)]"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </Button>
          </div>

          {/* Prominent Level Progress Module (100% synced with Navbar getLevelInfo) */}
          <div className="rounded-xl bg-[#F0F7FF] dark:bg-[var(--surface-subtle)] border border-[#CBD5E1] dark:border-[var(--border)] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-[#2563EB] text-white font-mono font-black text-xs">
                  LV.{levelInfo.level}
                </span>
                <span className="font-black text-sm sm:text-base text-[#090D16] dark:text-[#F8FAFC]">
                  {levelInfo.title}
                </span>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs sm:text-sm">
                <span className="font-black text-[#090D16] dark:text-[#F8FAFC]">
                  {levelInfo.nextTierMin
                    ? `${xp} / ${levelInfo.nextTierMin} XP`
                    : `${xp} XP · MAX`}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white dark:bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] font-black text-[#2563EB] dark:text-[#60A5FA] text-[11px]">
                  {levelInfo.progressPercent}%
                </span>
              </div>
            </div>

            <div className="h-3 w-full rounded-full bg-white dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[var(--border)] overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#10B981] transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-bold text-[#1E293B] dark:text-[#CBD5E1]">
              <span>
                Current Tier Base: {levelInfo.currentTierMin} XP
              </span>
              <span className="text-[#2563EB] dark:text-[#60A5FA]">
                {levelInfo.nextTierMin
                  ? `${levelInfo.xpToNext} XP to LV.${levelInfo.level + 1}`
                  : "All Level Ranks Mastered!"}
              </span>
            </div>
          </div>
        </section>

        {/* ── 2. 3-Card Stat Strip (Top-Color-Rail Pattern) ── */}
        <section
          aria-label="Player statistics"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4"
        >
          {[
            {
              icon: Zap,
              rail: "bg-[#2563EB]",
              iconBg: "bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 text-[#2563EB] dark:text-[#93C5FD]",
              val: xp,
              label: "TOTAL XP",
            },
            {
              icon: BookOpen,
              rail: "bg-[#10B981]",
              iconBg: "bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#10B981]",
              val: `${chapterMasteryPct}%`,
              label: `MASTERY (${completedChapterIds.length}/12)`,
            },
            {
              icon: ShieldAlert,
              rail: "bg-[#EF4444]",
              iconBg: "bg-[#FEF2F2] dark:bg-[#7F1D1D]/45 text-[#EF4444]",
              val: totalTrapsDefused,
              label: "TRAPS DEFUSED",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="relative overflow-hidden rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] shadow-[var(--shadow-card)] p-4 sm:p-5 flex flex-col justify-between gap-3"
            >
              <div className={cn("absolute top-0 left-0 right-0 h-1.5", stat.rail)} />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] sm:text-[11px] font-mono font-black uppercase tracking-wider text-[#1E293B] dark:text-[#CBD5E1]">
                  {stat.label}
                </span>
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                    stat.iconBg,
                  )}
                >
                  <stat.icon className="w-4 h-4" strokeWidth={2.5} />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-mono font-black text-[#090D16] dark:text-[#F8FAFC] tracking-tight">
                {stat.val}
              </p>
            </div>
          ))}
        </section>

        {/* ── 3. Leveling Roadmap / Milestones (All 8 CSRecall Ranks) ── */}
        <section
          aria-label="Leveling roadmap"
          className="relative overflow-hidden rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-4"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#06B6D4] via-[#2563EB] to-[#10B981]" />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#090D16] dark:text-[#F8FAFC] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#2563EB] dark:text-[#60A5FA]" />
                <span>Leveling Roadmap</span>
              </h2>
              <p className="text-xs sm:text-sm font-medium text-[#1E293B] dark:text-[#CBD5E1]">
                প্রতিটি লেভেলে পৌঁছানোর XP মাইলস্টোন
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#F0F7FF] dark:bg-[var(--surface-subtle)] border border-[#CBD5E1] dark:border-[var(--border)] font-mono font-black text-xs text-[#2563EB] dark:text-[#60A5FA]">
              Rank {levelInfo.level} / {LEVEL_TIERS.length}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
            {LEVEL_TIERS.map((tier) => {
              const isPast = tier.level < levelInfo.level;
              const isCurrent = tier.level === levelInfo.level;
              const isNext = tier.level === levelInfo.level + 1;

              return (
                <div
                  key={tier.level}
                  className={cn(
                    "rounded-xl p-3 sm:p-3.5 border transition-colors flex flex-col justify-between gap-2",
                    isCurrent
                      ? "bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border-[#2563EB] ring-1 ring-[#2563EB]/30"
                      : isPast
                        ? "bg-[#ECFDF5]/70 dark:bg-[#064E3B]/25 border-[#A7F3D0] dark:border-[#10B981]/40"
                        : isNext
                          ? "bg-[#FFFBEB]/80 dark:bg-[#78350F]/25 border-[#F59E0B]/70"
                          : "bg-[var(--surface-subtle)] border-[#CBD5E1] dark:border-[var(--border)]",
                  )}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={cn(
                        "font-mono font-black text-[11px] px-1.5 py-0.5 rounded",
                        isCurrent
                          ? "bg-[#2563EB] text-white"
                          : isPast
                            ? "bg-[#10B981] text-[#090D16]"
                            : isNext
                              ? "bg-[#F59E0B] text-[#090D16]"
                              : "bg-white dark:bg-[var(--surface)] text-[#1E293B] dark:text-[#CBD5E1] border border-[#CBD5E1] dark:border-[var(--border)]",
                      )}
                    >
                      LV.{tier.level}
                    </span>

                    {isPast ? (
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                    ) : isCurrent ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-black text-[#2563EB] dark:text-[#93C5FD]">
                        <Sparkles className="w-3 h-3" />
                        YOU
                      </span>
                    ) : isNext ? (
                      <span className="text-[10px] font-mono font-black text-[#B45309] dark:text-[#FCD34D]">
                        NEXT
                      </span>
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                    )}
                  </div>

                  <div>
                    <p className="font-black text-xs sm:text-[13px] text-[#090D16] dark:text-[#F8FAFC] leading-snug">
                      {tier.title}
                    </p>
                    <p className="font-mono text-[11px] font-bold text-[#1E293B] dark:text-[#CBD5E1] mt-0.5">
                      {tier.minXp} XP
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 4. Trophies / Achievements (Balanced 5-Column Desktop Grid) ── */}
        <section aria-label="Trophies and achievements" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--surface)] p-4 sm:p-5 rounded-2xl border border-[#CBD5E1] dark:border-[var(--border)] shadow-[var(--shadow-card)]">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#090D16] dark:text-[#F8FAFC]">
                ট্রফি ও অর্জন (Trophies)
              </h2>
              <p className="text-xs sm:text-sm font-medium text-[#1E293B] dark:text-[#CBD5E1]">
                আপনার প্রগ্রেস ও মাস্টারি অর্জন
              </p>
            </div>
            <span className="px-3 py-1 rounded-xl bg-[#FFFBEB] dark:bg-[#78350F]/45 text-[#B45309] dark:text-[#FCD34D] border border-[#F59E0B] font-mono font-black text-xs">
              {unlockedCount} / {allBadges.length} আনলকড
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-3.5">
            {allBadges.map((badge) => {
              const pct = Math.min(
                100,
                Math.round((badge.current / badge.target) * 100),
              );
              return (
                <div
                  key={badge.id}
                  className={cn(
                    "relative overflow-hidden rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all",
                    badge.isUnlocked
                      ? "bg-[var(--surface)] border-[#10B981]/70 shadow-[var(--shadow-card)]"
                      : "bg-[var(--surface)] border-[#CBD5E1] dark:border-[var(--border)] shadow-[var(--shadow-card)]",
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-0 left-0 right-0 h-1",
                      badge.isUnlocked ? badge.accent : "bg-[#CBD5E1] dark:bg-[#334155]",
                    )}
                  />

                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center justify-between">
                      <div
                        className={cn(
                          "w-10 h-10 rounded-xl border flex items-center justify-center shrink-0",
                          badge.isUnlocked
                            ? "bg-[#FFFBEB] dark:bg-[#78350F]/45 border-[#F59E0B] text-[#B45309] dark:text-[#FCD34D]"
                            : "bg-[var(--surface-subtle)] border-[#CBD5E1] dark:border-[var(--border)] text-[#475569] dark:text-[#94A3B8]",
                        )}
                      >
                        {badge.isUnlocked ? (
                          <Trophy className="w-5 h-5" />
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </div>
                      <span
                        className={cn(
                          "font-mono font-black text-[10px] px-2 py-0.5 rounded-md",
                          badge.isUnlocked
                            ? "bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#6EE7B7] border border-[#A7F3D0]"
                            : "bg-[var(--surface-subtle)] text-[#1E293B] dark:text-[#CBD5E1] border border-[#CBD5E1] dark:border-[var(--border)]",
                        )}
                      >
                        {badge.isUnlocked ? "✓ UNLOCKED" : `${pct}%`}
                      </span>
                    </div>

                    <div>
                      <p className="font-black text-sm text-[#090D16] dark:text-[#F8FAFC] leading-snug">
                        {badge.title}
                      </p>
                      <p className="text-[11px] font-semibold text-[#1E293B] dark:text-[#CBD5E1]">
                        {badge.bnTitle}
                      </p>
                    </div>
                  </div>

                  {/* Actionable Unlock Requirement + Progress */}
                  <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
                    <p className="text-[11px] font-medium text-[#0F172A] dark:text-[#CBD5E1] leading-snug">
                      {badge.hint}
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-300",
                            badge.isUnlocked ? "bg-[#10B981]" : "bg-[#2563EB]",
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] font-bold text-[#1E293B] dark:text-[#CBD5E1] shrink-0">
                        {badge.current}/{badge.target}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 5. Danger Zone (Restrained Coral Top-Rail Card) ── */}
        <section
          aria-label="Danger zone"
          className="relative overflow-hidden rounded-2xl bg-[var(--surface)] border border-[#FECACA] dark:border-[#EF4444]/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#EF4444]" />

          <div className="space-y-1 pt-0.5 max-w-xl">
            <h2 className="text-xs sm:text-sm font-mono font-black text-[#B91C1C] dark:text-[#FCA5A5] uppercase tracking-wider">
              ⚠️ Danger Zone
            </h2>
            <p className="text-xs sm:text-sm text-[#0F172A] dark:text-[#CBD5E1] leading-relaxed">
              নতুন করে শুরু করতে চান? রিসেট করলে আপনার অর্জিত সমস্ত XP, কমপ্লিট
              করা চ্যাপ্টার এবং ট্র্যাপস স্কোর স্থায়ীভাবে মুছে যাবে।
            </p>
            {resetSuccess && (
              <p className="pt-1 text-xs sm:text-sm font-bold text-[#047857] dark:text-[#6EE7B7]">
                ✅ Progress has been successfully reset!
              </p>
            )}
          </div>

          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowReset(true)}
            className="w-full sm:w-auto shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset All Progress</span>
          </Button>
        </section>

        {/* Accessible Reset Confirmation Modal */}
        <Modal
          open={showReset}
          onClose={() => setShowReset(false)}
          title="Reset all progress"
        >
          <div className="space-y-4">
            <h2 className="font-black text-xl text-[#090D16] dark:text-[#F8FAFC]">
              ⚠️ সমস্ত প্রগ্রেস রিসেট করবেন?
            </h2>
            <p className="text-sm text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed">
              রিসেট করলে আপনার অর্জিত সমস্ত XP, কমপ্লিট করা চ্যাপ্টার এবং
              ট্র্যাপস স্কোর স্থায়ীভাবে মুছে যাবে। এটি আর ফিরিয়ে আনা সম্ভব নয়।
            </p>
            <div className="flex gap-3 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowReset(false)}
                className="flex-1"
                disabled={resetting}
              >
                বাতিল
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleReset}
                disabled={resetting}
                className="flex-1"
              >
                {resetting ? "রিসেট হচ্ছে..." : "🔄 হ্যাঁ, রিসেট করুন"}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
