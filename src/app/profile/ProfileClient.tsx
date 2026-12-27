"use client";

import { useState } from "react";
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
  Flame,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TiltCard } from "@/components/ui/TiltCard";
import { useGameStore } from "@/stores/gameStore";
import { BADGE_REQUIREMENTS, getLevelInfo } from "@/lib/gameConstants";
import { cn } from "@/lib/utils";

interface ProfileClientProps {
  user: {
    name: string;
    email: string;
    image?: string | null;
    joinDate: string;
  };
}

export function ProfileClient({ user }: ProfileClientProps) {
  const [showReset, setShowReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const xp = useGameStore((s) => s.xp);
  const streakDays = useGameStore((s) => s.streakDays);
  const completedChapterIds = useGameStore((s) => s.completedChapterIds);
  const defusedTrapIds = useGameStore((s) => s.defusedTrapIds);
  const masteredFlashcardIds = useGameStore((s) => s.masteredFlashcardIds);
  const reset = useGameStore((s) => s.reset);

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
      ...BADGE_REQUIREMENTS.NOVICE_CODER,
      displayName: "নতুন কোডার (Novice Coder)",
      isUnlocked: xp >= BADGE_REQUIREMENTS.NOVICE_CODER.xp,
    },
    {
      ...BADGE_REQUIREMENTS.TRAP_DEFUSER,
      displayName: "ট্র্যাপ ডিফিউজার (Trap Defuser)",
      isUnlocked: totalTrapsDefused >= BADGE_REQUIREMENTS.TRAP_DEFUSER.traps,
    },
    {
      ...BADGE_REQUIREMENTS.MEMORY_ENGINE,
      displayName: "মেমোরি ইঞ্জিন (Memory Engine)",
      isUnlocked:
        masteredFlashcardIds.length >=
        BADGE_REQUIREMENTS.MEMORY_ENGINE.flashcards,
    },
    {
      ...BADGE_REQUIREMENTS.SYSTEM_ARCHITECT,
      displayName: "সিস্টেম আর্কিটেক্ট (System Architect)",
      isUnlocked:
        completedChapterIds.length >=
        BADGE_REQUIREMENTS.SYSTEM_ARCHITECT.chapters,
    },
    {
      ...BADGE_REQUIREMENTS.INTERVIEW_GRANDMASTER,
      displayName: "ইন্টারভিউ গ্র্যান্ডমাস্টার (Grandmaster)",
      isUnlocked: xp >= BADGE_REQUIREMENTS.INTERVIEW_GRANDMASTER.xp,
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden pb-20">
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Header Card */}
        <div className="p-5 sm:p-7 rounded-2xl flex flex-col sm:flex-row items-center sm:items-start gap-5 bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] relative overflow-hidden text-[var(--ink-body)]">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#2563EB]" />
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-[var(--border)] object-cover"
            />
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-[#090D16] shadow-[0_2px_0_0_#090D16] bg-[#F59E0B] flex items-center justify-center text-[#090D16]">
              <User className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
          )}

          <div className="flex-1 text-center sm:text-left space-y-2 w-full">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-xl sm:text-3xl font-black text-[var(--ink-heading)] leading-none">
                {user.name}
              </h1>
              <span className="bg-[#F59E0B] text-[#090D16] font-mono font-black text-xs px-2.5 py-0.5 rounded-lg border border-[#090D16] shadow-[0_2px_0_0_#090D16]">
                LV.{levelInfo.level} · {levelInfo.title}
              </span>
            </div>
            <p className="text-[var(--ink-muted)] font-medium text-xs sm:text-sm">
              {user.email} · Joined {user.joinDate}
            </p>

            {/* XP to Next Level Bar */}
            <div className="max-w-md mx-auto sm:mx-0 pt-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)] mb-1">
                <span>
                  {xp} XP ({levelInfo.progressPercent}%)
                </span>
                <span>
                  {levelInfo.nextTierMin
                    ? `${levelInfo.xpToNext} XP to LV.${levelInfo.level + 1}`
                    : "MAX LEVEL"}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] transition-all duration-300"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            className="w-full sm:w-auto"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[
            { icon: Zap, color: "text-[#F59E0B]", val: xp, label: "Total XP" },
            {
              icon: BookOpen,
              color: "text-[#10B981]",
              val: `${chapterMasteryPct}%`,
              label: `Mastery (${completedChapterIds.length}/12)`,
            },
            {
              icon: ShieldAlert,
              color: "text-[#EF4444]",
              val: totalTrapsDefused,
              label: "Traps Defused",
            },
            {
              icon: Flame,
              color: "text-[#F59E0B]",
              val: `${streakDays}d`,
              label: "Daily Streak",
            },
          ].map((stat) => (
            <TiltCard key={stat.label}>
              <div className="h-full p-4 flex flex-col items-center justify-center text-center gap-1 bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-2xl">
                <stat.icon className={cn("w-6 h-6", stat.color)} />
                <p className="text-2xl font-mono font-black text-[var(--ink-heading)]">
                  {stat.val}
                </p>
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  {stat.label}
                </p>
              </div>
            </TiltCard>
          ))}
        </div>

        {/* Badge Matrix */}
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-[var(--surface)] p-4 rounded-2xl border border-[var(--border)] shadow-[var(--shadow-card)] text-[var(--ink-heading)]">
            <div>
              <h2 className="text-lg sm:text-2xl font-black">
                ট্রফি ম্যাট্রিক্স (Trophies)
              </h2>
              <p className="text-[var(--ink-muted)] text-xs sm:text-sm font-medium">
                আর্কেড অর্জন ও মাস্টারি ট্রফি
              </p>
            </div>
            <span className="bg-[#F59E0B] text-[#090D16] border border-[#090D16] shadow-[0_2px_0_0_#090D16] font-mono font-black text-xs px-3 py-1 rounded-xl">
              {allBadges.filter((b) => b.isUnlocked).length} / {allBadges.length}{" "}
              টি আনলকড
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {allBadges.map((badge, i) => (
              <div
                key={i}
                className={cn(
                  "p-4 rounded-2xl flex items-start gap-3.5 transition-all duration-200 border",
                  badge.isUnlocked
                    ? "bg-[var(--surface)] border-[var(--border)] shadow-[var(--shadow-card)] text-[var(--ink-heading)]"
                    : "bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--ink-muted)] opacity-75",
                )}
              >
                <div
                  className={cn(
                    "w-11 h-11 rounded-xl border flex items-center justify-center flex-shrink-0",
                    badge.isUnlocked
                      ? "bg-[#FFFBEB] dark:bg-[#78350F]/45 border-[#F59E0B] text-[#B45309] dark:text-[#FCD34D]"
                      : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)]",
                  )}
                >
                  {badge.isUnlocked ? (
                    <Trophy className="w-5 h-5" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-xs sm:text-sm">
                    {badge.displayName}
                  </p>
                  <p
                    className={cn(
                      "text-xs font-bold mt-0.5",
                      badge.isUnlocked
                        ? "text-[#047857] dark:text-[#6EE7B7]"
                        : "text-[var(--ink-muted)]",
                    )}
                  >
                    {badge.isUnlocked ? "✓ আনলকড!" : "লক করা"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Danger Zone */}
        <div className="p-5 sm:p-7 rounded-2xl bg-[var(--surface)] border border-[#FECACA] dark:border-[#EF4444]/40 relative overflow-hidden text-[var(--ink-body)]">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#EF4444]" />
          <h2 className="text-sm sm:text-lg font-mono font-black text-[#B91C1C] dark:text-[#FCA5A5] mb-1.5 uppercase tracking-wider">
            ⚠️ DANGER ZONE
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mb-5 max-w-xl leading-relaxed">
            নতুন করে শুরু করতে চান? রিসেট করলে আপনার অর্জিত সমস্ত XP, কমপ্লিট
            করা চ্যাপ্টার এবং ট্র্যাপস স্কোর স্থায়ীভাবে মুছে যাবে।
          </p>

          {resetSuccess && (
            <div className="mb-4 p-3 bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#047857] dark:text-[#6EE7B7] border border-[#A7F3D0] rounded-xl text-sm font-bold">
              ✅ Progress has been successfully reset!
            </div>
          )}

          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowReset(true)}
          >
            <RotateCcw className="w-4 h-4" />
            RESET ALL PROGRESS
          </Button>
        </div>

        {/* Accessible Reset Modal */}
        <Modal
          open={showReset}
          onClose={() => setShowReset(false)}
          title="Reset all progress"
        >
          <div className="space-y-4">
            <h2 className="font-black text-xl text-[var(--ink-heading)]">
              ⚠️ সমস্ত প্রগ্রেস রিসেট করবেন?
            </h2>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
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
