"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Swords,
  Trophy,
  RotateCcw,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  XCircle,
  Shield,
  Sparkles,
  Award,
  Lock,
} from "lucide-react";
import type {
  BossBadgeTier,
  BossSubmissionItem,
  ChallengeAnswerPayload,
  ChallengeQuestion,
} from "@/lib/challengeTypes";
import {
  BOSS_PASS_MARK,
  BOSS_QUESTION_COUNT,
  BOSS_WIN_XP,
  getStoredBossBadge,
  isBossCleared,
  pickBossQuestions,
} from "@/lib/challengeEngine";
import { useGameStore, type BossFightOutcome } from "@/stores/gameStore";
import { QuestionRenderer } from "./QuestionRenderer";
import { cn } from "@/lib/utils";

interface BossFightProps {
  chapterId: string;
  chapterTitle: string;
  chapterQuestions: ChallengeQuestion[];
  isGuest?: boolean;
  onRequireAuth?: () => void;
}

interface ChapterBossMeta {
  name: string;
  epithet: string;
  primary: string;
  secondary: string;
  symbol: string;
}

export const CHAPTER_BOSSES: Record<string, ChapterBossMeta> = {
  "chapter-1": {
    name: "The Pointer Phantom",
    epithet: "Guardian of Memory & OOP",
    primary: "#2563EB",
    secondary: "#06B6D4",
    symbol: "*ptr",
  },
  "ch-2": {
    name: "The Hash Hydra",
    epithet: "Keeper of Trees, Graphs & Buckets",
    primary: "#059669",
    secondary: "#10B981",
    symbol: "O(1)",
  },
  "chapter-3": {
    name: "The Complexity Kraken",
    epithet: "Ruler of Sorts & Recurrences",
    primary: "#7C3AED",
    secondary: "#06B6D4",
    symbol: "O(n²)",
  },
  "ch-4": {
    name: "The Cascade Colossus",
    epithet: "Master of Box Models & Grids",
    primary: "#0284C7",
    secondary: "#38BDF8",
    symbol: "<div>",
  },
  "ch-5": {
    name: "The Event-Loop Leviathan",
    epithet: "Lord of Closures & Microtasks",
    primary: "#D97706",
    secondary: "#F59E0B",
    symbol: "()=>",
  },
  "ch-6": {
    name: "The Hydration Sentinel",
    epithet: "Warden of Components & State",
    primary: "#2563EB",
    secondary: "#38BDF8",
    symbol: "<JSX/>",
  },
  "ch-7": {
    name: "The Packet Warden",
    epithet: "Gatekeeper of TCP/IP & DNS",
    primary: "#0891B2",
    secondary: "#22D3EE",
    symbol: "SYN",
  },
  "ch-8": {
    name: "The Gradient Titan",
    epithet: "Architect of Weights & Loss",
    primary: "#4F46E5",
    secondary: "#818CF8",
    symbol: "∇J",
  },
  "ch-9": {
    name: "The Deadlock Demon",
    epithet: "Overseer of Threads & Locks",
    primary: "#DC2626",
    secondary: "#F97316",
    symbol: "LOCK",
  },
  "ch-10": {
    name: "The Cipher Wraith",
    epithet: "Tester of Auth & Zero-Trust",
    primary: "#BE123C",
    secondary: "#FB7185",
    symbol: "SHA",
  },
  "ch-11": {
    name: "The Monolith Architect",
    epithet: "Judge of SOLID & Clean Design",
    primary: "#0F766E",
    secondary: "#14B8A6",
    symbol: "SOLID",
  },
  "ch-12": {
    name: "The ACID Overlord",
    epithet: "Sovereign of Joins & B-Trees",
    primary: "#1D4ED8",
    secondary: "#60A5FA",
    symbol: "SQL",
  },
};

const BADGE_STYLE: Record<
  BossBadgeTier,
  { label: string; classes: string; emoji: string }
> = {
  bronze: {
    label: "Bronze Badge (7–8/10)",
    classes: "bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]",
    emoji: "🥉",
  },
  silver: {
    label: "Silver Badge (9/10)",
    classes: "bg-[#F1F5F9] text-[#334155] border-[#94A3B8]",
    emoji: "🥈",
  },
  gold: {
    label: "Gold Badge (10/10)",
    classes: "bg-[#FEF9C3] text-[#854D0E] border-[#EAB308]",
    emoji: "🥇",
  },
};

/** Pure SVG/CSS CS-themed Boss Character (no external images) */
function BossAvatar({
  boss,
  defeated,
  reducedMotion,
}: {
  boss: ChapterBossMeta;
  defeated: boolean;
  reducedMotion: boolean;
}) {
  return (
    <motion.div
      aria-hidden="true"
      animate={reducedMotion ? undefined : { y: [0, -7, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      className="relative w-28 h-28 sm:w-32 sm:h-32 mx-auto select-none"
    >
      <svg viewBox="0 0 128 128" className="w-full h-full drop-shadow-md">
        <defs>
          <linearGradient
            id={`bossGrad-${boss.symbol.replace(/[^a-zA-Z0-9]/g, "")}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor={defeated ? "#10B981" : boss.primary}
            />
            <stop
              offset="100%"
              stopColor={defeated ? "#06B6D4" : boss.secondary}
            />
          </linearGradient>
        </defs>

        {/* Outer Hex Halo */}
        <polygon
          points="64,6 114,34 114,94 64,122 14,94 14,34"
          fill={`url(#bossGrad-${boss.symbol.replace(/[^a-zA-Z0-9]/g, "")})`}
          opacity="0.16"
        />

        {/* Boss Body (Arcade Crest / Phantom) */}
        <path
          d="M32 54 C32 28, 96 28, 96 54 L96 92 L84 82 L74 92 L64 82 L54 92 L44 82 L32 92 Z"
          fill={`url(#bossGrad-${boss.symbol.replace(/[^a-zA-Z0-9]/g, "")})`}
          stroke="#090D16"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Crown / Horns */}
        <polygon
          points="44,34 52,18 60,32 64,14 68,32 76,18 84,34"
          fill={defeated ? "#FDE047" : "#F59E0B"}
          stroke="#090D16"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Eyes */}
        <rect
          x="45"
          y="48"
          width="12"
          height="10"
          rx="3"
          fill="#FFFFFF"
          stroke="#090D16"
          strokeWidth="2.5"
        />
        <rect
          x="71"
          y="48"
          width="12"
          height="10"
          rx="3"
          fill="#FFFFFF"
          stroke="#090D16"
          strokeWidth="2.5"
        />
        <circle cx="52" cy="53" r="2.8" fill="#090D16" />
        <circle cx="76" cy="53" r="2.8" fill="#090D16" />

        {/* Chest Code Emblem */}
        <rect
          x="40"
          y="65"
          width="48"
          height="16"
          rx="5"
          fill="#0F172A"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <text
          x="64"
          y="76.5"
          textAnchor="middle"
          fill="#67E8F9"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {boss.symbol}
        </text>
      </svg>
    </motion.div>
  );
}

export function BossFight({
  chapterId,
  chapterTitle,
  chapterQuestions,
  isGuest = false,
  onRequireAuth,
}: BossFightProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const completedTopics = useGameStore((s) => s.completedTopics);
  const completedChapterIds = useGameStore((s) => s.completedChapterIds);
  const recordBossFightResult = useGameStore((s) => s.recordBossFightResult);

  const alreadyConquered = isBossCleared(
    completedTopics,
    completedChapterIds,
    chapterId,
  );
  const storedBadge = getStoredBossBadge(completedTopics, chapterId);
  const boss = CHAPTER_BOSSES[chapterId] ?? {
    name: "The Chapter Sentinel",
    epithet: chapterTitle,
    primary: "#2563EB",
    secondary: "#06B6D4",
    symbol: "CS",
  };

  const [phase, setPhase] = useState<"intro" | "battle" | "result">("intro");
  const [deck, setDeck] = useState<ChallengeQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] =
    useState<ChallengeAnswerPayload | null>(null);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [hits, setHits] = useState(0);
  const [submissions, setSubmissions] = useState<
    (BossSubmissionItem & { isCorrect: boolean })[]
  >([]);
  const [outcome, setOutcome] = useState<BossFightOutcome | null>(null);
  const [attemptNum, setAttemptNum] = useState(0);

  // Guard so double-clicking or re-triggering the final step never double-submits
  const submittedRef = useRef(false);

  if (chapterQuestions.length === 0) return null;

  const totalQuestions = Math.min(BOSS_QUESTION_COUNT, chapterQuestions.length);
  const bossHp = Math.max(0, 100 - hits * 10);
  const currentQuestion = deck[currentIdx];

  function startBattle() {
    if (isGuest) {
      onRequireAuth?.();
      return;
    }
    const freshDeck = pickBossQuestions(chapterQuestions, totalQuestions);
    submittedRef.current = false;
    setDeck(freshDeck);
    setCurrentIdx(0);
    setAnswered(false);
    setSelectedAnswer(null);
    setLastCorrect(false);
    setHits(0);
    setSubmissions([]);
    setOutcome(null);
    setAttemptNum((n) => n + 1);
    setPhase("battle");
  }

  function handleAnswer(answer: ChallengeAnswerPayload, isCorrect: boolean) {
    if (answered || !currentQuestion) return;
    setSelectedAnswer(answer);
    setAnswered(true);
    setLastCorrect(isCorrect);
    if (isCorrect) setHits((h) => h + 1);
    setSubmissions((prev) => [
      ...prev,
      { questionId: currentQuestion.id, answer, isCorrect },
    ]);
  }

  function handleNextOrFinish() {
    if (currentIdx < deck.length - 1) {
      setCurrentIdx((i) => i + 1);
      setAnswered(false);
      setSelectedAnswer(null);
      setLastCorrect(false);
      return;
    }

    if (submittedRef.current) return;
    submittedRef.current = true;

    const cleanSubmissions: BossSubmissionItem[] = submissions.map(
      ({ questionId, answer }) => ({ questionId, answer }),
    );
    const result = recordBossFightResult(
      chapterId,
      chapterQuestions,
      cleanSubmissions,
    );
    setOutcome(result);
    setPhase("result");

    if (result.passed && !reducedMotion) {
      void import("canvas-confetti").then(({ default: confetti }) => {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.65 },
          colors: ["#2563EB", "#06B6D4", "#10B981", "#F59E0B"],
          disableForReducedMotion: true,
        });
      });
    }
  }

  function scrollBackToChapter() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section
      id="chapter-boss-fight"
      aria-label="Chapter Boss Fight"
      className="mt-12 max-w-[820px] mx-auto relative overflow-hidden rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] shadow-[0_16px_40px_rgba(15,23,42,0.10)]"
    >
      {/* Top Gradient Accent Bar */}
      <div
        className={cn(
          "h-1.5 w-full bg-gradient-to-r",
          alreadyConquered
            ? "from-[#10B981] via-[#06B6D4] to-[#2563EB]"
            : "from-[#EF4444] via-[#F59E0B] to-[#2563EB]",
        )}
      />

      <div className="p-5 sm:p-7 space-y-5">
        {/* ── PRE-FIGHT START SCREEN ── */}
        {phase === "intro" && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-5 text-center"
          >
            {/* Arcade-style BOSS FIGHT Title Pill */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F172A] text-[#FCD34D] border border-[#334155] font-mono text-xs font-black tracking-widest uppercase">
                <Swords className="w-3.5 h-3.5 text-[#F59E0B]" />
                BOSS FIGHT
              </span>
              {isGuest && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFBEB] dark:bg-[#78350F]/45 border border-[#F59E0B] text-[#B45309] dark:text-[#FCD34D] font-mono text-[11px] font-bold">
                  <Lock className="w-3 h-3" />
                  Free Sign-Up Required
                </span>
              )}
              {!isGuest && alreadyConquered && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] text-[#047857] dark:text-[#6EE7B7] font-mono text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Already Conquered
                </span>
              )}
              {storedBadge && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-mono text-[11px] font-bold",
                    BADGE_STYLE[storedBadge].classes,
                  )}
                >
                  {BADGE_STYLE[storedBadge].emoji}{" "}
                  {BADGE_STYLE[storedBadge].label}
                </span>
              )}
            </div>

            {/* Boss Character + Name */}
            <div className="space-y-2">
              <BossAvatar
                boss={boss}
                defeated={alreadyConquered}
                reducedMotion={reducedMotion}
              />
              <div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--ink-heading)]">
                  {boss.name}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[var(--ink-muted)] mt-0.5">
                  {boss.epithet} · {chapterTitle}
                </p>
              </div>
            </div>

            {/* Big 100% Boss Health Bar with Entrance Fill */}
            <div className="max-w-md mx-auto rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] p-3 space-y-1.5 text-left">
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span className="inline-flex items-center gap-1.5 text-[#BE123C] dark:text-[#FCA5A5]">
                  <Shield className="w-4 h-4" />
                  BOSS HP
                </span>
                <span className="text-[var(--ink-heading)]">100%</span>
              </div>
              <div
                role="progressbar"
                aria-label="Boss starting health"
                aria-valuenow={100}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-3.5 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden"
              >
                <motion.div
                  initial={reducedMotion ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  style={{ transformOrigin: "left" }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[#EF4444] via-[#F97316] to-[#F59E0B]"
                />
              </div>
            </div>

            {/* 3 Short Rules */}
            <ul className="max-w-md mx-auto text-left rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] p-4 space-y-2 text-xs sm:text-sm font-semibold text-[var(--ink-body)]">
              <li className="flex items-start gap-2">
                <span className="font-mono font-black text-[#2563EB] dark:text-[#60A5FA]">
                  01.
                </span>
                <span>
                  {totalQuestions}টি মিক্সড প্রশ্ন (কোনো টাইমার নেই)।
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono font-black text-[#2563EB] dark:text-[#60A5FA]">
                  02.
                </span>
                <span>
                  কমপক্ষে{" "}
                  <strong className="text-[var(--ink-heading)]">
                    {BOSS_PASS_MARK}/{totalQuestions}
                  </strong>{" "}
                  টি সঠিক উত্তর দিলে Boss পরাজিত হবে।
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono font-black text-[#2563EB] dark:text-[#60A5FA]">
                  03.
                </span>
                <span>
                  {alreadyConquered
                    ? "Already conquered — আবার খেলে ব্যাজ আপগ্রেড করা যাবে (0 extra XP)।"
                    : `প্রথমবার জিতলে +${BOSS_WIN_XP} XP ও Boss Badge পাবে।`}
                </span>
              </li>
            </ul>

            {/* Big Pressed-Edge START FIGHT (or Free Sign-Up Lock) Button + Back to Chapter Link */}
            <div className="flex flex-col items-center gap-3 pt-1">
              {isGuest ? (
                <button
                  type="button"
                  onClick={() => onRequireAuth?.()}
                  className="min-h-[52px] w-full sm:w-auto sm:min-w-[280px] px-7 py-3.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#1D4ED8] dark:border-[#60A5FA] font-black text-sm sm:text-base tracking-wide shadow-[0_4px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>ফ্রি সাইন-আপ করে Boss Fight খেলো →</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startBattle}
                  className="min-h-[52px] w-full sm:w-auto sm:min-w-[260px] px-8 py-3.5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#1D4ED8] dark:border-[#60A5FA] font-black text-base tracking-wider uppercase shadow-[0_4px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Swords className="w-5 h-5" />
                  <span>START FIGHT</span>
                </button>
              )}

              <button
                type="button"
                onClick={scrollBackToChapter}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[#2563EB] cursor-pointer py-1"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Back to chapter</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* ── ACTIVE BATTLE SCREEN (Clean, One Question at a Time, No Timer) ── */}
        {phase === "battle" && currentQuestion && (
          <div className="space-y-4">
            {/* Boss Health Bar */}
            <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-bold">
                <span className="inline-flex items-center gap-1.5 text-[#BE123C] dark:text-[#FCA5A5]">
                  <Shield className="w-4 h-4" />
                  {boss.name} · HP
                </span>
                <span className="text-[var(--ink-heading)]">
                  {bossHp}% · Q {currentIdx + 1}/{deck.length} · Score {hits}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Boss health"
                aria-valuenow={bossHp}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-3 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#EF4444] via-[#F97316] to-[#F59E0B] transition-all duration-300"
                  style={{ width: `${bossHp}%` }}
                />
              </div>
            </div>

            <p className="text-sm sm:text-base font-bold text-[var(--ink-heading)] leading-snug">
              {currentQuestion.question}
            </p>

            <QuestionRenderer
              key={`${currentQuestion.id}-boss-${attemptNum}`}
              question={currentQuestion}
              answered={answered}
              selectedAnswer={selectedAnswer}
              shuffleOptions
              onAnswer={handleAnswer}
            />

            <AnimatePresence>
              {answered && (
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "rounded-xl border p-3.5 space-y-2.5",
                    lastCorrect
                      ? "bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#A7F3D0]"
                      : "bg-[#FFF1F2] dark:bg-[#7F1D1D]/35 border-[#FECDD3]",
                  )}
                >
                  <p
                    className={cn(
                      "text-xs font-extrabold flex items-center gap-1.5",
                      lastCorrect
                        ? "text-[#065F46] dark:text-[#6EE7B7]"
                        : "text-[#9F1239] dark:text-[#FCA5A5]",
                    )}
                  >
                    {lastCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Direct Hit! Boss HP −10%</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Missed! Boss HP unchanged</span>
                      </>
                    )}
                  </p>
                  <p className="text-xs sm:text-sm text-[#0F172A] dark:text-[#E2E8F0] leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextOrFinish}
                      className="min-h-[42px] inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm shadow-[0_2px_0_0_#1E3A8A] active:translate-y-[1px] active:shadow-none cursor-pointer"
                    >
                      <span>
                        {currentIdx < deck.length - 1
                          ? "Next Question"
                          : "See Boss Result"}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ── RESULT SCREEN ── */}
        {phase === "result" && outcome && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-5"
          >
            {outcome.passed ? (
              <div className="rounded-2xl bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#A7F3D0] p-5 space-y-3 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-white dark:bg-[#0F172A] border border-[#A7F3D0] flex items-center justify-center shadow-xs">
                  <Trophy className="w-7 h-7 text-[#059669]" />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {outcome.xpAwarded > 0 ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#2563EB] text-white font-mono text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5" />+{outcome.xpAwarded}{" "}
                      XP EARNED
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] font-mono text-xs font-bold">
                      Already Conquered · 0 Extra XP
                    </span>
                  )}
                  {outcome.badge && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-3 py-1 rounded-full border font-mono text-xs font-bold",
                        BADGE_STYLE[outcome.badge].classes,
                      )}
                    >
                      <Award className="w-3.5 h-3.5" />
                      {BADGE_STYLE[outcome.badge].emoji}{" "}
                      {BADGE_STYLE[outcome.badge].label}
                    </span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#065F46] dark:text-[#6EE7B7]">
                  {boss.name} Defeated! ({outcome.correctCount}/
                  {outcome.totalCount})
                </h3>
                <p className="text-xs sm:text-sm text-[#0F172A] dark:text-[#E2E8F0]">
                  চমৎকার! তুমি এই চ্যাপ্টারের Boss-কে পরাজিত করেছো। তোমার XP ও
                  Quest Map আপডেট হয়েছে।
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#FFF1F2] dark:bg-[#7F1D1D]/35 border border-[#FECDD3] p-5 space-y-2 text-center">
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#9F1239] dark:text-[#FCA5A5]">
                  Almost There! ({outcome.correctCount}/{outcome.totalCount})
                </h3>
                <p className="text-xs sm:text-sm text-[#0F172A] dark:text-[#E2E8F0]">
                  {boss.name}-কে হারাতে কমপক্ষে {BOSS_PASS_MARK}/
                  {outcome.totalCount} টি সঠিক উত্তর প্রয়োজন। নিচের ব্যাখ্যাগুলো
                  দেখে আবার চেষ্টা করো (+0 XP এই রাউন্ডে)।
                </p>
              </div>
            )}

            {/* Full Answer Review on Loss */}
            {!outcome.passed && (
              <div className="space-y-2.5">
                <p className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Answer Review &amp; Explanations
                </p>
                {deck.map((q, idx) => {
                  const sub = submissions[idx];
                  const ok = Boolean(sub?.isCorrect);
                  return (
                    <div
                      key={q.id}
                      className={cn(
                        "rounded-xl border p-3 text-xs space-y-1",
                        ok
                          ? "bg-[#ECFDF5]/70 dark:bg-[#064E3B]/25 border-[#A7F3D0]"
                          : "bg-[var(--surface-subtle)] border-[#FECDD3]",
                      )}
                    >
                      <p className="font-bold text-[var(--ink-heading)] flex items-center gap-1.5">
                        {ok ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-[#E11D48] shrink-0" />
                        )}
                        <span>
                          Q{idx + 1}. {q.question}
                        </span>
                      </p>
                      <p className="text-[var(--ink-body)] leading-relaxed pl-5">
                        {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={startBattle}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>
                  {outcome.passed
                    ? "Replay for Higher Badge"
                    : "Try Again (Fresh Shuffle)"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPhase("intro")}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-xs font-bold text-[var(--ink-heading)] hover:border-[#2563EB] cursor-pointer"
              >
                Boss Start Screen
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
