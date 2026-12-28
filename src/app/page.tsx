import dynamic from "next/dynamic";
import { getAllChapters } from "@/lib/chapters";
import { getLearnableTopics } from "@/lib/topicUtils";
import { HeroSection } from "@/components/dashboard/HeroSection";
import { QuestMap, type QuestChapterSummary } from "@/components/dashboard/QuestMap";
import { NextMoveWidget } from "@/components/dashboard/NextMoveWidget";

const AlgorithmRaceWidget = dynamic(
  () =>
    import("@/components/dashboard/AlgorithmRaceWidget").then(
      (m) => m.AlgorithmRaceWidget,
    ),
  { ssr: true },
);

const DailyWarmupWidget = dynamic(
  () =>
    import("@/components/dashboard/DailyWarmupWidget").then(
      (m) => m.DailyWarmupWidget,
    ),
  { ssr: true },
);

const BinaryMiniWidget = dynamic(
  () =>
    import("@/components/dashboard/BinaryMiniWidget").then(
      (m) => m.BinaryMiniWidget,
    ),
  { ssr: true },
);

const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "CSRecall",
  alternateName: "CS Recall",
  url: "https://www.csrecall.xyz/",
};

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

  const questChapters: QuestChapterSummary[] = chapters.map((ch) => {
    const learnableTopicIds = getLearnableTopics(ch).map((t) => t.id);
    let flashcardCount = 0;
    let trapCount = 0;
    for (const sec of ch.sections) {
      for (const topic of sec.topics) {
        flashcardCount += topic.flashcards?.length ?? 0;
        trapCount += topic.traps?.length ?? 0;
      }
    }
    return {
      id: ch.id,
      chapterNumber: ch.chapterNumber,
      title: ch.title,
      estimatedMinutes: ch.estimatedMinutes,
      learnableTopicIds,
      flashcardCount,
      trapCount,
    };
  });

  const stats = questChapters.reduce(
    (acc, ch) => {
      acc.topics += ch.learnableTopicIds.length;
      acc.minutes += ch.estimatedMinutes;
      acc.flashcards += ch.flashcardCount;
      acc.traps += ch.trapCount;
      return acc;
    },
    { chapters: questChapters.length, topics: 0, flashcards: 0, traps: 0, minutes: 0 },
  );

  const chapterSummaries = questChapters.map((c) => ({
    id: c.id,
    chapterNumber: c.chapterNumber,
    title: c.title,
  }));

  return (
    <div className="relative w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_JSON_LD) }}
      />
      {/* 1. Hero, START QUEST, Barqix Academy PDF Offer, Real Stats */}
      <HeroSection stats={stats} chapters={chapterSummaries} />

      {/* Main wide workspace (up to 1400px) */}
      <div className="max-w-[1400px] mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-10">
        {/* 2. Interactive CSE Sandbox */}
        <div id="algorithm-race" className="scroll-mt-24">
          <AlgorithmRaceWidget />
        </div>

        {/* 3. Chapter Library */}
        {questChapters.length > 0 && <QuestMap chapters={questChapters} />}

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
        <NextMoveWidget chapters={questChapters} />
      </div>
    </div>
  );
}
