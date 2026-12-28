"use client";

import { useState, useEffect, useCallback, useMemo, memo } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  CheckCircle2,
  Lock,
  ArrowUp,
  List,
  Clock,
  Keyboard,
  Swords,
  Trophy,
} from "lucide-react";
import type { Chapter, Topic } from "@/lib/schema";
import type { ChallengeQuestion } from "@/lib/challengeTypes";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/stores/gameStore";
import {
  isTopicCompleted,
  isLearnableTopic,
  stripLeadingEmoji,
  toBengaliDigits,
} from "@/lib/topicUtils";
import { isBossCleared, getStoredBossBadge } from "@/lib/challengeEngine";
import { TopicDiagram, resolveTopicDiagram } from "./TopicDiagram";
import {
  FormattedExplanation,
  CodeBlock,
  BanglaTldr,
  ComparisonTableBlock,
  SlimTrapCallout,
  BODY_TEXT_CLASS,
  type ReadingFontSize,
} from "./LearnContentBlocks";

const QuickChallengeCard = dynamic(
  () =>
    import("@/components/challenge/QuickChallengeCard").then(
      (m) => m.QuickChallengeCard,
    ),
  {
    loading: () => (
      <div className="h-32 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] animate-pulse" />
    ),
  },
);

const BossFight = dynamic(
  () =>
    import("@/components/challenge/BossFight").then((m) => m.BossFight),
  {
    loading: () => (
      <div className="mt-12 h-48 max-w-[820px] mx-auto rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] animate-pulse" />
    ),
  },
);

const InterviewModeCard = dynamic(
  () =>
    import("@/components/challenge/InterviewModeCard").then(
      (m) => m.InterviewModeCard,
    ),
  {
    loading: () => (
      <div className="h-32 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] animate-pulse" />
    ),
  },
);

export type { ReadingFontSize };

function estimateTopicMinutes(topic: Topic): number {
  const words = [
    topic.tldr ?? "",
    topic.explanation ?? "",
    ...(topic.keyPoints ?? []),
    ...(topic.traps?.map((t) => `${t.statement} ${t.explanation}`) ?? []),
  ]
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 140));
}

// ─── Flowing Topic Section (Clean Editorial Reading Format) ──────────────────

interface TopicSectionProps {
  topic: Topic;
  chapterId: string;
  topicChallenges: ChallengeQuestion[];
  index: number;
  totalCount: number;
  fontSize: ReadingFontSize;
  showDiagram: boolean;
  isGuest?: boolean;
  onRequireAuth?: () => void;
  onJumpToTopic?: (targetIndex: number) => void;
  interactiveSlot?: React.ReactNode;
}

const TopicSection = memo(function TopicSection({
  topic,
  chapterId,
  topicChallenges,
  index,
  totalCount,
  fontSize,
  showDiagram,
  isGuest,
  onRequireAuth,
  onJumpToTopic,
  interactiveSlot,
}: TopicSectionProps) {
  const isCompleted = useGameStore((s) =>
    isTopicCompleted(s.completedTopics, chapterId, topic.id),
  );
  const completeTopic = useGameStore((s) => s.completeTopic);
  const [justCompleted, setJustCompleted] = useState(false);

  const readMins = useMemo(() => estimateTopicMinutes(topic), [topic]);

  const uniqueKeyPoints = useMemo(() => {
    if (!topic.keyPoints || topic.keyPoints.length === 0) return [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const raw of topic.keyPoints) {
      const cleaned = raw.trim().replace(/^([•\-*✦→]|->)\s*/, "");
      const norm = cleaned.toLowerCase();
      if (cleaned && !seen.has(norm)) {
        seen.add(norm);
        result.push(cleaned);
      }
    }
    return result;
  }, [topic.keyPoints]);

  function handleComplete() {
    completeTopic(topic.id, chapterId);
    setJustCompleted(true);
    setTimeout(() => setJustCompleted(false), 1800);
  }

  return (
    <article
      id={`topic-${topic.id}`}
      data-topic-id={topic.id}
      className="scroll-mt-36 relative overflow-hidden rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] shadow-[var(--shadow-card)] px-4 py-5 sm:px-8 sm:py-7 space-y-4 sm:space-y-5"
    >
      {/* Crisp top accent rail separating each topic clearly */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute top-0 left-0 right-0 h-1",
          isCompleted
            ? "bg-[#10B981]"
            : "bg-gradient-to-r from-[#2563EB] to-[#06B6D4]",
        )}
      />

      {/* 1. Topic Heading + Numbered Badge + Reading Time + Completion Badge */}
      <header className="pt-1 pb-3 sm:pb-4 border-b border-[var(--border)] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 border border-[#BFDBFE] dark:border-[#3B82F6]/40 font-mono text-[11px] font-black uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
              TOPIC {String(index + 1).padStart(2, "0")}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink-muted)]">
              <Clock className="w-3.5 h-3.5" />
              ~{toBengaliDigits(readMins)} মিনিট
            </span>
          </div>

          <div className="flex items-center gap-2">
            <AnimatePresence>
              {justCompleted && (
                <motion.span
                  initial={{ opacity: 0, y: 6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="px-2.5 py-0.5 rounded-full bg-[#F59E0B] text-[#090D16] border border-[#090D16] text-xs font-mono font-black"
                >
                  +10 XP!
                </motion.span>
              )}
            </AnimatePresence>

            {isCompleted && (
              <span className="inline-flex items-center gap-1 text-xs font-black text-[#047857] dark:text-[#6EE7B7]">
                <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                <span>সম্পন্ন (+১০ XP)</span>
              </span>
            )}
          </div>
        </div>

        <h3 className="text-xl sm:text-2xl md:text-[26px] font-black tracking-tight text-[var(--ink-heading)] leading-snug">
          {topic.title}
        </h3>
      </header>

      {/* 2. One-Line TL;DR Strip */}
      {topic.tldr && <BanglaTldr text={topic.tldr} fontSize={fontSize} />}

      {/* 3. Flowing Reading Explanation (with side-by-side X vs Y & Show more) */}
      {topic.explanation && (
        <FormattedExplanation
          text={topic.explanation}
          title={topic.title}
          fontSize={fontSize}
        />
      )}

      {/* 4. Inline Visual Diagram (1x per kind per chapter) */}
      {showDiagram && <TopicDiagram topicId={topic.id} title={topic.title} />}

      {/* 5. Inline Code Blocks */}
      {topic.codeSnippets && topic.codeSnippets.length > 0 && (
        <div className="space-y-3.5">
          {topic.codeSnippets.map((s, i) => (
            <CodeBlock key={i} snippet={s} />
          ))}
        </div>
      )}

      {/* 6. Interactive Topic Lab (1x per lab per chapter) */}
      {interactiveSlot}

      {/* 7. Comparison Tables */}
      {topic.comparisons && topic.comparisons.length > 0 && (
        <div className="space-y-3.5">
          {topic.comparisons.map((t, i) => (
            <ComparisonTableBlock key={i} table={t} />
          ))}
        </div>
      )}

      {/* 8. Compact Key Takeaways Checklist (Unboxed) */}
      {uniqueKeyPoints.length > 0 && (
        <div className="pt-2 space-y-2.5">
          <h4 className="text-xs font-mono font-black uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
            Key Takeaways Checklist
          </h4>
          <ul className="space-y-2">
            {uniqueKeyPoints.map((pt, i) => (
              <li
                key={i}
                className={cn(
                  "flex items-start gap-2.5 text-[var(--ink-body)]",
                  BODY_TEXT_CLASS[fontSize],
                )}
              >
                <Check
                  className="w-4 h-4 text-[#10B981] shrink-0 mt-1.5"
                  strokeWidth={3}
                />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 9. Slim Trap Callouts (Question Visible, Tap to Reveal Answer) */}
      {topic.traps && topic.traps.length > 0 && (
        <SlimTrapCallout traps={topic.traps} />
      )}

      {/* 10. Quick Challenge (or Clean Interview Questions List) */}
      {(() => {
        const isInterviewTopic =
          /interview/i.test(topic.title) || /interview-qa/i.test(topic.id);

        if (isInterviewTopic && topic.questions && topic.questions.length > 0) {
          return (
            <InterviewModeCard
              openEndedQuestions={topic.questions}
              sectionId={`${chapterId}-${topic.id}`}
            />
          );
        }

        if (topicChallenges.length > 0) {
          return (
            <QuickChallengeCard
              chapterId={chapterId}
              topicId={topic.id}
              questions={topicChallenges}
              hasNextTopic={index < totalCount - 1}
              onNextTopic={() => onJumpToTopic?.(index + 1)}
            />
          );
        }

        if (topic.questions && topic.questions.length > 0) {
          return (
            <InterviewModeCard
              openEndedQuestions={topic.questions}
              sectionId={`${chapterId}-${topic.id}`}
            />
          );
        }

        return null;
      })()}

      {/* 11. Topic Footer: Prev / Next + Mark Topic as Done */}
      <footer className="pt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {index > 0 && onJumpToTopic && (
            <button
              type="button"
              onClick={() => onJumpToTopic(index - 1)}
              className="min-h-[42px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[var(--surface-subtle)] hover:border-[#2563EB] border border-[var(--border)] text-xs sm:text-sm font-bold text-[var(--ink-heading)] cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          )}
          {index < totalCount - 1 && onJumpToTopic && (
            <button
              type="button"
              onClick={() => onJumpToTopic(index + 1)}
              className="min-h-[42px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] hover:border-[#2563EB] text-xs sm:text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] cursor-pointer transition-colors"
            >
              <span>Next Topic</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {!isCompleted && (
          <div>
            {isGuest ? (
              <button
                type="button"
                onClick={onRequireAuth}
                className="min-h-[42px] flex items-center gap-2 px-4 py-2 bg-[var(--surface-subtle)] text-[var(--ink-muted)] border border-[var(--border)] cursor-pointer font-bold text-xs sm:text-sm rounded-xl transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>লগইন করে +১০ XP নিন</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                className="min-h-[44px] flex items-center gap-2 px-5 py-2.5 bg-[#10B981] hover:bg-[#059669] text-[#090D16] border border-[#090D16] font-black text-xs sm:text-sm rounded-xl shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
              >
                <CheckCircle2
                  className="w-4 h-4 text-[#090D16]"
                  strokeWidth={2.5}
                />
                <span>✓ সম্পন্ন হয়েছে (+১০ XP)</span>
              </button>
            )}
          </div>
        )}
      </footer>
    </article>
  );
});

// ─── Learn Mode Workspace (2-Column: Left Sticky Outline + Wide Reading Sheet) ─

interface LearnModeProps {
  chapter: Chapter;
  chapterChallenges?: ChallengeQuestion[];
  isGuest?: boolean;
  fontSize?: ReadingFontSize;
  focusMode?: boolean;
  onRequireAuth?: () => void;
  renderInteractiveModule?: (
    chapterId: string,
    topicId: string,
  ) => React.ReactNode;
}

export function LearnMode({
  chapter,
  chapterChallenges = [],
  isGuest,
  fontSize = "md",
  focusMode = false,
  onRequireAuth,
  renderInteractiveModule,
}: LearnModeProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({});
  const completedTopics = useGameStore((s) => s.completedTopics);
  const completedChapterIds = useGameStore((s) => s.completedChapterIds);
  const challengesByTopic = useMemo(() => {
    const map = new Map<string, ChallengeQuestion[]>();
    for (const q of chapterChallenges) {
      const list = map.get(q.topicId);
      if (list) list.push(q);
      else map.set(q.topicId, [q]);
    }
    return map;
  }, [chapterChallenges]);
  const bossDefeated = isBossCleared(
    completedTopics,
    completedChapterIds,
    chapter.id,
  );
  const bossBadge = getStoredBossBadge(completedTopics, chapter.id);

  const flatTopics = useMemo(() => {
    const items: { sectionTitle: string; topic: Topic; flatIndex: number }[] =
      [];
    let idx = 0;
    for (const sec of chapter.sections) {
      for (const t of sec.topics) {
        if (isLearnableTopic(t)) {
          items.push({ sectionTitle: sec.title, topic: t, flatIndex: idx++ });
        }
      }
    }
    return items;
  }, [chapter.sections]);

  // Deduplicate SVG diagrams per chapter
  const diagramOwnerTopicIds = useMemo(() => {
    const seenKinds = new Set<string>();
    const owners = new Set<string>();
    for (const { topic } of flatTopics) {
      const spec = resolveTopicDiagram(topic.id, topic.title);
      if (spec && !seenKinds.has(spec.kind)) {
        seenKinds.add(spec.kind);
        owners.add(topic.id);
      }
    }
    return owners;
  }, [flatTopics]);

  const completedCount = useMemo(
    () =>
      flatTopics.filter((item) =>
        isTopicCompleted(completedTopics, chapter.id, item.topic.id),
      ).length,
    [flatTopics, completedTopics, chapter.id],
  );

  const progressPct =
    flatTopics.length > 0
      ? Math.round((completedCount / flatTopics.length) * 100)
      : 0;

  // Live IntersectionObserver scroll-spy for sticky sidebar
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const elements = flatTopics
      .map(({ topic }) => document.getElementById(`topic-${topic.id}`))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const tid = visible[0].target.getAttribute("data-topic-id");
          if (tid) setActiveTopicId(tid);
        }
      },
      { rootMargin: "-140px 0px -55% 0px", threshold: 0.05 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [flatTopics]);

  useEffect(() => {
    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const next = window.scrollY > 400;
        setShowBackToTop((prev) => (prev === next ? prev : next));
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpToTopicId = useCallback((topicId: string) => {
    setActiveTopicId(topicId);
    setMobileNavOpen(false);
    const el = document.getElementById(`topic-${topicId}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const jumpToFlatIndex = useCallback(
    (targetIdx: number) => {
      const target = flatTopics[targetIdx];
      if (target) jumpToTopicId(target.topic.id);
    },
    [flatTopics, jumpToTopicId],
  );

  // Keyboard shortcuts: J = next topic, K = previous topic
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const currentIdx = flatTopics.findIndex(
        (ft) => ft.topic.id === activeTopicId,
      );
      const safeIdx = currentIdx === -1 ? 0 : currentIdx;

      if (e.key === "j" || e.key === "J") {
        if (safeIdx < flatTopics.length - 1) {
          e.preventDefault();
          jumpToFlatIndex(safeIdx + 1);
        }
      } else if (e.key === "k" || e.key === "K") {
        if (safeIdx > 0) {
          e.preventDefault();
          jumpToFlatIndex(safeIdx - 1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flatTopics, activeTopicId, jumpToFlatIndex]);

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  let runningIndex = 0;

  return (
    <div className="flex flex-col lg:flex-row gap-3.5 sm:gap-6 lg:gap-8 items-start justify-center">
      {/* ── Mobile Collapsible Topic Index ── */}
      <div className="w-full lg:hidden">
        <button
          type="button"
          onClick={() => setMobileNavOpen((o) => !o)}
          className="w-full min-h-[42px] flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--ink-heading)] font-bold text-xs sm:text-sm cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <List className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>
              Topics ({completedCount}/{flatTopics.length} done · {progressPct}%)
            </span>
          </span>
          <ChevronDown
            className={cn(
              "w-4 h-4 text-[var(--ink-muted)] transition-transform",
              mobileNavOpen && "rotate-180",
            )}
          />
        </button>

        {mobileNavOpen && (
          <nav
            aria-label="Chapter topics"
            className="mt-2 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] max-h-72 overflow-y-auto space-y-1.5"
          >
            {flatTopics.map(({ topic, flatIndex }) => {
              const done = isTopicCompleted(
                completedTopics,
                chapter.id,
                topic.id,
              );
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => jumpToTopicId(topic.id)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors",
                    activeTopicId === topic.id
                      ? "bg-[#2563EB] text-white"
                      : "bg-[var(--surface-subtle)] text-[var(--ink-body)] hover:text-[#2563EB]",
                  )}
                >
                  <span className="truncate">
                    {flatIndex + 1}. {topic.title}
                  </span>
                  {done && (
                    <CheckCircle2
                      className={cn(
                        "w-3.5 h-3.5 shrink-0",
                        activeTopicId === topic.id
                          ? "text-white"
                          : "text-[#10B981]",
                      )}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* ── Desktop Sticky Left Outline (Hidden in Focus Mode) ── */}
      {!focusMode && (
        <aside
          aria-label="Chapter topic outline"
          className="hidden lg:block w-68 shrink-0 sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] p-4 space-y-4"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-[var(--border)]">
            <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                <circle
                  cx="24"
                  cy="24"
                  r="19"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-[#E2E8F0] dark:text-[#1E3A5F]"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="19"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 19}
                  strokeDashoffset={
                    2 * Math.PI * 19 - (progressPct / 100) * 2 * Math.PI * 19
                  }
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute font-mono font-black text-[11px] text-[var(--ink-heading)]">
                {progressPct}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-mono font-black uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                Chapter Outline
              </p>
              <p className="text-sm font-black text-[var(--ink-heading)]">
                {completedCount} / {flatTopics.length} Topics
              </p>
            </div>
          </div>

          <nav className="space-y-3">
            {chapter.sections.map((section) => {
              const learnable = section.topics.filter(isLearnableTopic);
              if (learnable.length === 0) return null;
              const isCollapsed = Boolean(collapsedSections[section.id]);

              return (
                <div key={section.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between gap-1 text-[11px] font-mono font-black uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--ink-heading)] px-2 py-1 rounded cursor-pointer"
                  >
                    <span className="truncate text-left">{section.title}</span>
                    <ChevronDown
                      className={cn(
                        "w-3.5 h-3.5 shrink-0 transition-transform",
                        isCollapsed && "-rotate-90",
                      )}
                    />
                  </button>

                  {!isCollapsed &&
                    learnable.map((topic) => {
                      const done = isTopicCompleted(
                        completedTopics,
                        chapter.id,
                        topic.id,
                      );
                      const isActive = activeTopicId === topic.id;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => jumpToTopicId(topic.id)}
                          className={cn(
                            "w-full text-left px-2.5 py-2 rounded-lg text-[13px] font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors",
                            isActive
                              ? "bg-[#2563EB] text-white font-bold"
                              : "text-[var(--ink-body)] hover:bg-[var(--surface-subtle)] hover:text-[#2563EB] dark:hover:text-[#93C5FD]",
                          )}
                        >
                          <span className="truncate">{topic.title}</span>
                          {done && (
                            <CheckCircle2
                              className={cn(
                                "w-3.5 h-3.5 shrink-0",
                                isActive ? "text-white" : "text-[#10B981]",
                              )}
                            />
                          )}
                        </button>
                      );
                    })}
                </div>
              );
            })}
          </nav>

          {chapterChallenges.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("chapter-boss-fight");
                if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={cn(
                "w-full px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors",
                bossDefeated
                  ? "bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#A7F3D0] text-[#047857] dark:text-[#6EE7B7]"
                  : "bg-[#FFF1F2] dark:bg-[#7F1D1D]/35 border-[#FECDD3] text-[#BE123C] dark:text-[#FCA5A5] hover:border-[#E11D48]",
              )}
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                {isGuest ? (
                  <Lock className="w-3.5 h-3.5 shrink-0 text-[#F59E0B]" />
                ) : bossDefeated ? (
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Swords className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {!isGuest && bossDefeated
                    ? "Boss Defeated"
                    : "Chapter Boss Fight"}
                </span>
              </span>
              {bossBadge && (
                <span className="text-xs shrink-0" title={bossBadge}>
                  {bossBadge === "gold"
                    ? "🥇"
                    : bossBadge === "silver"
                      ? "🥈"
                      : "🥉"}
                </span>
              )}
            </button>
          )}

          <div className="pt-3 border-t border-[var(--border)] flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
            <Keyboard className="w-3.5 h-3.5 shrink-0" />
            <span>
              Press{" "}
              <kbd className="font-mono font-bold px-1 rounded bg-[var(--surface-subtle)] border border-[var(--border)]">
                J
              </kbd>{" "}
              /{" "}
              <kbd className="font-mono font-bold px-1 rounded bg-[var(--surface-subtle)] border border-[var(--border)]">
                K
              </kbd>{" "}
              for next/prev topic
            </span>
          </div>
        </aside>
      )}

      {/* ── Wide, Centered Main Reading Column with Distinct Topic Cards ── */}
      <div className="min-w-0 flex-1 max-w-[820px] w-full mx-auto space-y-8 sm:space-y-10">
        {chapter.sections.map((section) => {
          const learnable = section.topics.filter(isLearnableTopic);
          if (learnable.length === 0) return null;

          return (
            <section key={section.id} className="space-y-5 sm:space-y-6">
              <div className="flex items-center gap-3 px-1 pt-1">
                <span className="inline-flex items-center px-3 py-1 rounded-lg bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] shadow-xs text-[11px] font-mono font-black uppercase tracking-widest text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                  {section.title}
                </span>
                <div className="flex-1 h-px bg-[#CBD5E1] dark:bg-[var(--border)]" />
              </div>

              <div className="space-y-6 sm:space-y-7">
                {learnable.map((topic) => {
                  const idx = runningIndex++;
                  return (
                    <TopicSection
                      key={topic.id}
                      topic={topic}
                      chapterId={chapter.id}
                      topicChallenges={challengesByTopic.get(topic.id) ?? []}
                      index={idx}
                      totalCount={flatTopics.length}
                      fontSize={fontSize}
                      showDiagram={diagramOwnerTopicIds.has(topic.id)}
                      isGuest={isGuest}
                      onRequireAuth={onRequireAuth}
                      onJumpToTopic={jumpToFlatIndex}
                      interactiveSlot={
                        renderInteractiveModule
                          ? renderInteractiveModule(chapter.id, topic.id)
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* ── End-of-Chapter Boss Fight (100 XP for Winning, Signed-In Users) ── */}
        {chapterChallenges.length > 0 && (
          <BossFight
            chapterId={chapter.id}
            chapterTitle={stripLeadingEmoji(chapter.title)}
            chapterQuestions={chapterChallenges}
            isGuest={isGuest}
            onRequireAuth={onRequireAuth}
          />
        )}
      </div>

      {/* ── Floating "Back to Top" Button ── */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 16 }}
            transition={{ duration: 0.15 }}
            aria-label="Back to top"
            className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 min-h-[44px] flex items-center gap-1.5 px-3.5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] rounded-xl font-black text-xs sm:text-sm tracking-wider uppercase shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none cursor-pointer hover:-translate-y-0.5 transition-all"
          >
            <ArrowUp className="w-4 h-4 text-white" strokeWidth={2.5} />
            <span>উপরে যান</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
