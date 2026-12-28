"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Zap,
  CheckCircle2,
  XCircle,
  Flame,
  ArrowRight,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import type {
  ChallengeAnswerPayload,
  ChallengeQuestion,
} from "@/lib/challengeTypes";
import { isTopicCompleted } from "@/lib/topicUtils";
import { useGameStore } from "@/stores/gameStore";
import { QuestionRenderer } from "./QuestionRenderer";
import { cn } from "@/lib/utils";

interface QuickChallengeCardProps {
  chapterId: string;
  topicId: string;
  questions: ChallengeQuestion[];
  hasNextTopic?: boolean;
  onNextTopic?: () => void;
}

export function QuickChallengeCard({
  chapterId,
  topicId,
  questions,
  hasNextTopic = false,
  onNextTopic,
}: QuickChallengeCardProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const completedTopics = useGameStore((s) => s.completedTopics);
  const completeTopic = useGameStore((s) => s.completeTopic);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] =
    useState<ChallengeAnswerPayload | null>(null);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [attemptSeed, setAttemptSeed] = useState(0);

  const currentQuestion = questions[currentIdx];
  const topicDone = isTopicCompleted(completedTopics, chapterId, topicId);

  const scrollToLesson = useCallback(() => {
    const anchor = currentQuestion?.lessonAnchor || `topic-${topicId}`;
    const el = document.getElementById(anchor);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.classList.add("ring-2", "ring-[#2563EB]", "ring-offset-2");
    window.setTimeout(() => {
      el.classList.remove("ring-2", "ring-[#2563EB]", "ring-offset-2");
    }, 1400);
  }, [currentQuestion?.lessonAnchor, topicId]);

  if (!questions || questions.length === 0 || !currentQuestion) return null;

  function handleAnswer(answer: ChallengeAnswerPayload, isCorrect: boolean) {
    if (answered || !currentQuestion) return;
    setSelectedAnswer(answer);
    setAnswered(true);
    setWasCorrect(isCorrect);

    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((prev) => {
        const next = prev + 1;
        setMaxStreak((m) => Math.max(m, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  }

  function handleContinue() {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
      setAnswered(false);
      setSelectedAnswer(null);
      setWasCorrect(false);
    } else {
      // Completing the topic's Quick Challenge marks the topic done in sidebar & progress
      completeTopic(topicId, chapterId);
      setFinished(true);
    }
  }

  function handleReplay() {
    setCurrentIdx(0);
    setAnswered(false);
    setSelectedAnswer(null);
    setWasCorrect(false);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setFinished(false);
    setAttemptSeed((n) => n + 1);
  }

  return (
    <div
      aria-label="Quick Challenge"
      className="relative overflow-hidden rounded-2xl border border-[#BFD7EA] dark:border-[#1E3A5F] bg-[#F8FBFF] dark:bg-[#0D1E36] p-4 sm:p-5 space-y-4"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E0F2FE] dark:bg-[#0C4A6E]/60 border border-[#BAE6FD] dark:border-[#0284C7]/50 text-[#0369A1] dark:text-[#7DD3FC] font-mono text-[11px] font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 fill-current" />
            QUICK CHALLENGE
          </span>
          {topicDone && !finished && (
            <span className="text-[10px] font-mono font-bold text-[#047857] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] dark:border-[#10B981]/40 px-2 py-0.5 rounded-full">
              Completed · Replay Free
            </span>
          )}
        </div>

        {/* Progress Dots */}
        <div
          aria-label={`Question ${currentIdx + 1} of ${questions.length}`}
          className="flex items-center gap-1.5"
        >
          {questions.map((q, i) => (
            <span
              key={q.id}
              className={cn(
                "h-2 rounded-full transition-all",
                finished || i < currentIdx
                  ? "w-2 bg-[#10B981]"
                  : i === currentIdx
                    ? "w-5 bg-[#2563EB]"
                    : "w-2 bg-[#CBD5E1] dark:bg-[#334155]",
              )}
            />
          ))}
        </div>
      </div>

      {/* Finished Summary */}
      {finished ? (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-[var(--surface)] border border-[#A7F3D0] dark:border-[#10B981]/40 p-4 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-[#059669]" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-extrabold text-[var(--ink-heading)]">
                  Challenge Complete!
                </h4>
                <p className="text-xs font-semibold text-[var(--ink-muted)]">
                  স্কোর: {score} / {questions.length}
                  {maxStreak >= 2 && (
                    <span className="ml-2 inline-flex items-center gap-0.5 text-[#D97706] dark:text-[#FCD34D]">
                      <Flame className="w-3.5 h-3.5 fill-current" />
                      {maxStreak} streak
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleReplay}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-xs font-bold text-[var(--ink-heading)] hover:border-[#2563EB] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>
              {hasNextTopic && onNextTopic && (
                <button
                  type="button"
                  onClick={onNextTopic}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs shadow-[0_2px_0_0_#1E3A8A] active:translate-y-[1px] active:shadow-none cursor-pointer transition-all"
                >
                  <span>Next topic</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      ) : (
        /* Active Question */
        <div
          key={`${currentQuestion.id}-${attemptSeed}`}
          className="space-y-3.5"
        >
          <p className="text-sm sm:text-[15.5px] font-bold text-[var(--ink-heading)] leading-snug">
            {currentQuestion.question}
          </p>

          <QuestionRenderer
            question={currentQuestion}
            answered={answered}
            selectedAnswer={selectedAnswer}
            onAnswer={handleAnswer}
          />

          {/* Instant Feedback Panel */}
          <AnimatePresence>
            {answered && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "rounded-xl border p-3.5 space-y-2.5",
                  wasCorrect
                    ? "bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#A7F3D0] dark:border-[#10B981]/50"
                    : "bg-[#FFF1F2] dark:bg-[#7F1D1D]/35 border-[#FECDD3] dark:border-[#EF4444]/40",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs font-extrabold",
                      wasCorrect
                        ? "text-[#065F46] dark:text-[#6EE7B7]"
                        : "text-[#9F1239] dark:text-[#FCA5A5]",
                    )}
                  >
                    {wasCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>সঠিক উত্তর!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>ঠিক হলো না — ব্যাখ্যা দেখো</span>
                      </>
                    )}
                  </span>

                  {wasCorrect && streak >= 2 && (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] font-mono text-[10px] font-bold">
                      <Flame className="w-3 h-3 fill-current" />
                      {streak}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#0F172A] dark:text-[#E2E8F0] leading-relaxed">
                  {currentQuestion.explanation}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {!wasCorrect ? (
                    <button
                      type="button"
                      onClick={scrollToLesson}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] dark:text-[#93C5FD] hover:underline underline-offset-4 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>See this in the lesson</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={handleContinue}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs shadow-[0_2px_0_0_#1E3A8A] active:translate-y-[1px] active:shadow-none cursor-pointer transition-all"
                  >
                    <span>
                      {currentIdx < questions.length - 1
                        ? "Next Question"
                        : "Finish Challenge"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
