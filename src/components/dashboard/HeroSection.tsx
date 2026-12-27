"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Zap,
  BookOpen,
  Layers,
  ShieldAlert,
  Play,
} from "lucide-react";
import { OfflinePackBanner } from "@/components/dashboard/OfflinePackBanner";
import { DefuseTrapGame } from "@/components/dashboard/DefuseTrapGame";
import { CountUp, FadeInScroll } from "@/components/ui/MotionPrimitives";
import { useGameStore } from "@/stores/gameStore";
import { useHydration } from "@/hooks/useHydration";
import { getLevelInfo } from "@/lib/gameConstants";
import { cn } from "@/lib/utils";

export interface HomeStats {
  chapters: number;
  topics: number;
  flashcards: number;
  traps: number;
  minutes: number;
}

export interface ChapterSummary {
  id: string;
  chapterNumber: number;
  title: string;
}

interface BentoStatProps {
  icon: React.ElementType;
  iconBg: string;
  gradientStrip: string;
  numericValue?: number;
  staticValue?: string;
  unit: string;
  title: string;
  detail: string;
}

function BentoStatCard({
  icon: Icon,
  iconBg,
  gradientStrip,
  numericValue,
  staticValue,
  unit,
  title,
  detail,
}: BentoStatProps) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className="relative overflow-hidden rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] p-4 sm:p-5 flex flex-col justify-between gap-3 transition-shadow"
    >
      <div
        className={cn("absolute top-0 left-0 right-0 h-1.5", gradientStrip)}
      />
      <div className="flex items-center justify-between pt-1">
        <div
          className={cn(
            "w-10 h-10 rounded-xl border flex items-center justify-center",
            iconBg,
          )}
        >
          <Icon className="w-5 h-5" strokeWidth={2.5} />
        </div>
        <span className="text-[11px] font-mono font-black uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA] bg-[var(--surface-subtle)] px-2.5 py-0.5 rounded-full border border-[var(--border)]">
          {unit}
        </span>
      </div>

      <div>
        <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-[var(--ink-heading)]">
          {typeof numericValue === "number" ? (
            <CountUp value={numericValue} />
          ) : (
            staticValue
          )}
        </div>
        <p className="text-xs sm:text-sm font-black text-[var(--ink-heading)] mt-1">
          {title}
        </p>
        <p className="text-xs text-[var(--ink-muted)] leading-snug mt-0.5">
          {detail}
        </p>
      </div>
    </motion.div>
  );
}

interface HeroSectionProps {
  stats: HomeStats;
  chapters: ChapterSummary[];
}

export function HeroSection({ stats, chapters }: HeroSectionProps) {
  const { status } = useSession();
  const hydrated = useHydration();
  const reducedMotion = Boolean(useReducedMotion());
  const xp = useGameStore((s) => s.xp);
  const completedTopics = useGameStore((s) => s.completedTopics);
  const completedChapterIds = useGameStore((s) => s.completedChapterIds);

  const isAuthenticated = status === "authenticated";
  const hasRealProgress =
    hydrated &&
    isAuthenticated &&
    (xp > 0 || completedTopics.length > 0 || completedChapterIds.length > 0);

  const continueChapter = useMemo(() => {
    if (!hasRealProgress) return null;
    const next = chapters.find((c) => !completedChapterIds.includes(c.id));
    return next ?? chapters[0] ?? null;
  }, [hasRealProgress, chapters, completedChapterIds]);

  const levelInfo = getLevelInfo(xp);

  const handleScrollToQuestMap = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById("quest-map");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative pt-4 pb-6 sm:pt-8 sm:pb-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Split Hero: Headline Left + Playable "DEFUSE THE TRAP" Mini-Game Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 xl:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#BFDBFE] dark:border-[#3B82F6]/40 bg-[var(--surface)]/90 shadow-xs text-[#2563EB] dark:text-[#93C5FD] text-xs font-mono font-black uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 fill-current text-[#F59E0B]" />
              <span>Interactive CSE Learning Platform</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl xl:text-[58px] font-black tracking-tight leading-[1.06] text-[var(--ink-heading)]">
                CS Concepts Made{" "}
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-[#2563EB] via-[#0284C7] to-[#10B981] bg-clip-text text-transparent">
                    Visual.
                  </span>
                  <svg
                    viewBox="0 0 220 14"
                    fill="none"
                    className="w-full h-3 -mt-1 overflow-visible"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M4 10 C 60 2, 160 2, 216 9"
                      stroke="#F59E0B"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      initial={reducedMotion ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </svg>
                </span>
              </h1>

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FFFBEB] dark:bg-[#78350F]/45 border border-[#F59E0B] text-[#090D16] dark:text-[#FCD34D] text-sm sm:text-base font-extrabold">
                <span>Understand Deeper. Recall Faster.</span>
              </div>
            </div>

            <p className="text-base sm:text-[17px] text-[var(--ink-body)] font-medium leading-relaxed max-w-2xl border-l-[3px] border-[#2563EB] pl-4 py-0.5">
              বাংলাদেশি CSE শিক্ষার্থী ও ফ্রেশারদের জন্য ইন্টারঅ্যাক্টিভ লার্নিং
              প্ল্যাটফর্ম — ভিজ্যুয়াল এক্সপ্লোরেশন, প্র্যাকটিস, ফ্ল্যাশকার্ড
              রিভিশন ও টেকনিক্যাল ইন্টারভিউ প্রস্তুতি এক জায়গায়।
            </p>

            {/* Primary CTA Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <a
                href="#quest-map"
                onClick={handleScrollToQuestMap}
                className="w-full sm:w-auto min-h-[52px] inline-flex items-center justify-center gap-2 py-3.5 px-7 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] shadow-[0_4px_0_0_#090D16] hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none text-sm sm:text-base font-black uppercase tracking-wider cursor-pointer transition-all"
              >
                <span>START QUEST</span>
                <ArrowRight className="w-4 h-4" strokeWidth={3} />
              </a>

              {hasRealProgress && continueChapter ? (
                <Link
                  href={`/chapter/${continueChapter.id}?mode=learn`}
                  className="w-full sm:w-auto"
                >
                  <button
                    type="button"
                    className="w-full sm:w-auto min-h-[52px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--surface)] hover:bg-[var(--surface-subtle)] text-[var(--ink-heading)] border border-[var(--border-strong)] hover:border-[#2563EB] shadow-[var(--shadow-card)] font-bold text-sm sm:text-base cursor-pointer transition-all"
                  >
                    <Play className="w-4 h-4 text-[#10B981] fill-[#10B981]" />
                    <span>Continue Ch {continueChapter.chapterNumber}</span>
                  </button>
                </Link>
              ) : (
                <Link
                  href="/chapter/chapter-1?mode=learn"
                  className="w-full sm:w-auto"
                >
                  <button
                    type="button"
                    className="w-full sm:w-auto min-h-[52px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--surface)] hover:bg-[var(--surface-subtle)] text-[var(--ink-heading)] border border-[var(--border-strong)] hover:border-[#2563EB] shadow-[var(--shadow-card)] font-bold text-sm sm:text-base cursor-pointer transition-all"
                  >
                    <BookOpen className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span>Start Free Chapter 1</span>
                  </button>
                </Link>
              )}
            </div>
          </div>

          {/* Right: Playable "DEFUSE THE TRAP" Hero Mini-Game */}
          <div className="lg:col-span-6 xl:col-span-6">
            <DefuseTrapGame onStartQuest={handleScrollToQuestMap} />
          </div>
        </div>

        {/* Barqix Academy ৳200 Offline PDF Pack Strip */}
        <OfflinePackBanner />

        {/* Bento Stats Grid */}
        <FadeInScroll>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 w-full">
            <BentoStatCard
              icon={BookOpen}
              iconBg="bg-[#ECFDF5] dark:bg-[#064E3B]/50 border-[#A7F3D0] dark:border-[#10B981]/40 text-[#047857] dark:text-[#6EE7B7]"
              gradientStrip="bg-gradient-to-r from-[#10B981] to-[#06B6D4]"
              numericValue={stats.chapters}
              unit="Chapters"
              title={`${stats.topics} Core Topics`}
              detail="সেমিস্টার থেকে ইন্টারভিউ—সব কোর CSE টপিক"
            />
            <BentoStatCard
              icon={Layers}
              iconBg="bg-[#FFFBEB] dark:bg-[#78350F]/50 border-[#FCD34D] dark:border-[#F59E0B]/40 text-[#B45309] dark:text-[#FCD34D]"
              gradientStrip="bg-gradient-to-r from-[#F59E0B] to-[#FBBF24]"
              numericValue={stats.flashcards}
              unit="Cards"
              title="Active Recall Decks"
              detail="দ্রুত রিভিশনের জন্য ফ্ল্যাশকার্ড প্র্যাকটিস"
            />
            <BentoStatCard
              icon={ShieldAlert}
              iconBg="bg-[#FEF2F2] dark:bg-[#7F1D1D]/50 border-[#FECACA] dark:border-[#EF4444]/40 text-[#B91C1C] dark:text-[#FCA5A5]"
              gradientStrip="bg-gradient-to-r from-[#EF4444] to-[#F97316]"
              numericValue={stats.traps}
              unit="Traps"
              title="Interview Traps"
              detail="ট্রিকি প্রশ্ন ও কমন ভুলের সমাধান"
            />
            <BentoStatCard
              icon={Zap}
              iconBg="bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 border-[#BFDBFE] dark:border-[#3B82F6]/40 text-[#2563EB] dark:text-[#93C5FD]"
              gradientStrip="bg-gradient-to-r from-[#2563EB] to-[#06B6D4]"
              staticValue={
                isAuthenticated && hydrated ? `LV.${levelInfo.level}` : "XP"
              }
              unit={isAuthenticated && hydrated ? `${xp} XP` : "Mastery"}
              title={
                isAuthenticated && hydrated
                  ? levelInfo.title
                  : "Gamified Progress"
              }
              detail="টপিক ও চ্যাপ্টার শেষ করে লেভেল আপ করুন"
            />
          </div>
        </FadeInScroll>
      </div>
    </section>
  );
}
