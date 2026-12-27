import { getAllChapters } from "@/lib/chapters";
import { getLearnableTopics } from "@/lib/topicUtils";
import { HeroSection } from "@/components/dashboard/HeroSection";
import { AlgorithmRaceWidget } from "@/components/dashboard/AlgorithmRaceWidget";
import { QuestMap } from "@/components/dashboard/QuestMap";
import { DailyWarmupWidget } from "@/components/dashboard/DailyWarmupWidget";
import { BinaryMiniWidget } from "@/components/dashboard/BinaryMiniWidget";
import { NextMoveWidget } from "@/components/dashboard/NextMoveWidget";

/**
 * CSRecall Home — Interactive CSE Learning Platform
 *
 * Section order:
 * 1. Hero & START QUEST (+ Barqix Academy ৳200 PDF offer directly below)
 * 2. Interactive CSE Sandbox (Algorithm Race: Bubble vs Selection Sort)
 * 3. Chapter Library (QuestMap — 12 chapters, real data)
 * 4. Daily CSE Warmup + 4-Bit Binary Lab
 * 5. Continue Quest / Real Progress (NextMoveWidget)
 */
export default function HomePage() {
  const chapters = getAllChapters();

  const stats = chapters.reduce(
    (acc, ch) => {
      acc.topics += getLearnableTopics(ch).length;
      acc.minutes += ch.estimatedMinutes;
      for (const sec of ch.sections) {
        for (const topic of sec.topics) {
          acc.flashcards += topic.flashcards?.length ?? 0;
          acc.traps += topic.traps?.length ?? 0;
        }
      }
      return acc;
    },
    { chapters: chapters.length, topics: 0, flashcards: 0, traps: 0, minutes: 0 },
  );

  const chapterSummaries = chapters.map((c) => ({
    id: c.id,
    chapterNumber: c.chapterNumber,
    title: c.title,
  }));

  return (
    <div className="relative w-full">
      {/* 1. Hero, START QUEST, Barqix Academy PDF Offer, Real Stats */}
      <HeroSection stats={stats} chapters={chapterSummaries} />

      {/* Main wide workspace (up to 1400px) */}
      <div className="max-w-[1400px] mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-10">
        {/* 2. Interactive CSE Sandbox */}
        <div id="algorithm-race" className="scroll-mt-24">
          <AlgorithmRaceWidget />
        </div>

        {/* 3. Chapter Library */}
        {chapters.length > 0 && <QuestMap chapters={chapters} />}

        {/* 4. Daily Warmup + Optional Compact Side CSE Mini-Lab */}
        <section
          id="daily-warmup"
          aria-label="Daily Practice and Binary Lab"
          className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
        >
          <div className="lg:col-span-8">
            <DailyWarmupWidget />
          </div>
          <div className="lg:col-span-4">
            <BinaryMiniWidget />
          </div>
        </section>

        {/* 5. Continue Quest / Real Progress */}
        <NextMoveWidget chapters={chapters} />
      </div>
    </div>
  );
}
