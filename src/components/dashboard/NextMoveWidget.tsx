"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Zap, Target, Trophy, Sparkles, ArrowRight } from "lucide-react";
import type { Chapter } from "@/lib/schema";
import { useGameStore } from "@/stores/gameStore";
import { useHydration } from "@/hooks/useHydration";
import { isTopicCompleted, getLearnableTopics } from "@/lib/topicUtils";
import { getLevelInfo } from "@/lib/gameConstants";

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

interface NextMoveWidgetProps {
  chapters?: Chapter[];
}

export function NextMoveWidget({ chapters = [] }: NextMoveWidgetProps) {
  const hydrated = useHydration();
  const { status } = useSession();
  const xp = useGameStore((s) => s.xp);
  const completedChapterIds = useGameStore((s) => s.completedChapterIds);
  const completedTopics = useGameStore((s) => s.completedTopics);

  if (!hydrated) return null;

  const isAuthenticated = status === "authenticated";
  const levelInfo = getLevelInfo(xp);

  const chapterProgressList = chapters.map((chapter) => {
    const isCompleted = completedChapterIds.includes(chapter.id);
    const learnableTopics = getLearnableTopics(chapter);
    const totalTopics = learnableTopics.length;
    const finishedTopics = learnableTopics.filter((t) =>
      isTopicCompleted(completedTopics, chapter.id, t.id),
    ).length;

    const progress = isCompleted
      ? 100
      : totalTopics > 0
        ? Math.round((finishedTopics / totalTopics) * 100)
        : 0;

    return { chapter, progress, isCompleted };
  });

  const inProgressChapters = chapterProgressList.filter(
    (c) => c.progress > 0 && c.progress < 100,
  );
  const highestInProgress =
    inProgressChapters.length > 0
      ? inProgressChapters.sort((a, b) => b.progress - a.progress)[0]
      : null;

  const allMastered =
    chapters.length > 0 &&
    chapterProgressList.every((c) => c.isCompleted || c.progress === 100);

  const nextUnlocked =
    chapterProgressList.find((c) => !c.isCompleted && c.progress === 0) || null;

  let missionData: {
    icon: typeof Zap;
    iconBg: string;
    pillText: string;
    headline: string;
    subtitle: string;
    buttonText: string;
    href: string;
  };

  if (highestInProgress) {
    const ch = highestInProgress.chapter;
    missionData = {
      icon: Zap,
      iconBg:
        "bg-[#FFFBEB] dark:bg-[#78350F]/45 border-[#FCD34D] text-[#B45309] dark:text-[#FCD34D]",
      pillText: `CONTINUE WHERE YOU LEFT OFF • ${highestInProgress.progress}%`,
      headline: `Continue Chapter ${ch.chapterNumber}: ${toTitleCase(ch.title)}`,
      subtitle: `বাকি টপিকগুলো শেষ করে চ্যাপ্টার ${ch.chapterNumber} সম্পন্ন করুন এবং +100 XP অর্জন করুন।`,
      buttonText: "Continue Quest",
      href: `/chapter/${ch.id}?mode=learn`,
    };
  } else if (isAuthenticated && allMastered) {
    missionData = {
      icon: Trophy,
      iconBg:
        "bg-[#FFFBEB] dark:bg-[#78350F]/45 border-[#FCD34D] text-[#B45309] dark:text-[#FCD34D]",
      pillText: "ARENA MASTER",
      headline: "সবগুলো কোয়েস্ট লেভেল সম্পন্ন হয়েছে!",
      subtitle:
        "রিকল ধারালো রাখতে ফ্ল্যাশকার্ড এবং ট্র্যাপস মোডে নিয়মিত প্র্যাকটিস চালিয়ে যান।",
      buttonText: "Practice Recall",
      href: `/chapter/chapter-1?mode=practice`,
    };
  } else if (isAuthenticated && nextUnlocked) {
    const ch = nextUnlocked.chapter;
    missionData = {
      icon: Target,
      iconBg:
        "bg-[#ECFDF5] dark:bg-[#064E3B]/45 border-[#A7F3D0] text-[#047857] dark:text-[#6EE7B7]",
      pillText: "NEXT RECOMMENDED CHAPTER",
      headline: `Chapter ${ch.chapterNumber}: ${toTitleCase(ch.title)}`,
      subtitle:
        "পরবর্তী মডিউলে প্রবেশ করে কোর কনসেপ্ট, ডায়াগ্রাম ও ইন্টারভিউ ট্র্যাপস শিখুন।",
      buttonText: "Start Chapter",
      href: `/chapter/${ch.id}?mode=learn`,
    };
  } else {
    const ch1 = chapters.find((c) => c.chapterNumber === 1);
    missionData = {
      icon: Sparkles,
      iconBg:
        "bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 border-[#BFDBFE] text-[#2563EB] dark:text-[#93C5FD]",
      pillText: "START LEARNING",
      headline: `Chapter 1: ${ch1 ? toTitleCase(ch1.title) : "Programming Concepts & OOP"}`,
      subtitle:
        "চ্যাপ্টার ১ ও ২ সম্পূর্ণ ফ্রি। প্রগ্রেস সেভ করতে এবং সব ১২টি চ্যাপ্টার আনলক করতে ফ্রি সাইন ইন করুন।",
      buttonText: "শুরু করুন",
      href: `/chapter/${ch1?.id || "chapter-1"}?mode=learn`,
    };
  }

  const IconComponent = missionData.icon;

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-2xl p-4 sm:p-5 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <div
          className={`flex-shrink-0 w-11 h-11 rounded-xl border ${missionData.iconBg} flex items-center justify-center`}
        >
          <IconComponent className="w-5 h-5" strokeWidth={2.5} />
        </div>

        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono font-black uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 text-[#2563EB] dark:text-[#93C5FD] border border-[#BFDBFE] dark:border-[#3B82F6]/40">
              {missionData.pillText}
            </span>
            {isAuthenticated && (
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--surface-subtle)] text-[#047857] dark:text-[#6EE7B7] border border-[var(--border)]">
                LV.{levelInfo.level} {levelInfo.title} •{" "}
                {levelInfo.xpToNext > 0
                  ? `${levelInfo.xpToNext} XP to next`
                  : "Max Level"}
              </span>
            )}
          </div>

          <h3 className="font-black text-[var(--ink-heading)] text-base sm:text-lg md:text-xl tracking-tight leading-snug">
            {missionData.headline}
          </h3>

          <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            {missionData.subtitle}
          </p>
        </div>
      </div>

      <div className="flex-shrink-0 w-full md:w-auto">
        <Link href={missionData.href} className="block w-full md:w-auto">
          <button
            type="button"
            className="w-full md:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] shadow-[0_3px_0_0_#090D16] hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none font-black text-sm cursor-pointer transition-all whitespace-nowrap"
          >
            <span>{missionData.buttonText}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </Link>
      </div>
    </div>
  );
}
