"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { CheckCircle2, Shuffle, Flame } from "lucide-react";
import type { Chapter, Flashcard } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { toBengaliDigits } from "@/lib/topicUtils";
import { useGameStore } from "@/stores/gameStore";

function getFlashcards(chapter: Chapter): Flashcard[] {
  for (const section of chapter.sections) {
    for (const topic of section.topics) {
      if (
        topic.id === "topic-15" &&
        topic.flashcards &&
        topic.flashcards.length > 0
      ) {
        return topic.flashcards;
      }
    }
  }
  return chapter.sections.flatMap((s) =>
    s.topics.flatMap((t) => t.flashcards ?? []),
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center p-6 bg-[var(--surface)] border border-[var(--border)] rounded-2xl max-w-md mx-auto">
      <span className="text-5xl">🃏</span>
      <h2 className="font-black text-2xl text-[var(--ink-heading)]">
        No Flashcards Yet
      </h2>
      <p className="text-[var(--ink-muted)] font-medium text-sm">
        There are no practice cards currently available for this chapter.
      </p>
    </div>
  );
}

interface PracticeModeProps {
  chapter: Chapter;
}

export function PracticeMode({ chapter }: PracticeModeProps) {
  const baseCards = useMemo(() => getFlashcards(chapter), [chapter]);
  const [deck, setDeck] = useState<Flashcard[]>(baseCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionStreak, setSessionStreak] = useState(0);

  const masteredFlashcardIds = useGameStore((s) => s.masteredFlashcardIds);
  const masterFlashcard = useGameStore((s) => s.masterFlashcard);

  const totalCards = deck.length;

  const handleFlip = useCallback(() => setIsFlipped((prev) => !prev), []);

  const handlePrevious = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.min(totalCards - 1, prev + 1));
  }, [totalCards]);

  function handleShuffle() {
    const copy = [...deck];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j]!, copy[i]!];
    }
    setDeck(copy);
    setCurrentIndex(0);
    setIsFlipped(false);
  }

  // Keyboard shortcuts: ArrowLeft / ArrowRight / Space
  useEffect(() => {
    if (totalCards === 0) return;
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowRight") handleNext();
      else if (e.key === "ArrowLeft") handlePrevious();
      else if (e.key === " ") {
        e.preventDefault();
        handleFlip();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [totalCards, handleNext, handlePrevious, handleFlip]);

  if (totalCards === 0) {
    return <EmptyState />;
  }

  const currentCard = deck[currentIndex]!;
  const canonicalCardId = `${chapter.id}::${currentCard.id}`;
  const isMastered =
    masteredFlashcardIds.includes(canonicalCardId) ||
    masteredFlashcardIds.includes(currentCard.id);

  function handleMaster() {
    masterFlashcard(canonicalCardId);
    setSessionStreak((s) => s + 1);
  }

  return (
    <div className="max-w-2xl mx-auto pt-1 sm:pt-6 pb-4 space-y-3.5 sm:space-y-5">
      {/* Top deck status & shuffle */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--ink-heading)] whitespace-nowrap">
            {toBengaliDigits(currentIndex + 1)} / {toBengaliDigits(totalCards)}
          </span>
          {sessionStreak > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFFBEB] dark:bg-[#78350F]/45 border border-[#F59E0B] text-xs font-mono font-black text-[#B45309] dark:text-[#FCD34D] whitespace-nowrap">
              <Flame className="w-3.5 h-3.5 text-[#EF4444] fill-[#EF4444]" />
              {sessionStreak}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleShuffle}
          className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-subtle)] border border-[var(--border)] text-xs font-bold text-[var(--ink-heading)] cursor-pointer transition-colors shrink-0"
        >
          <Shuffle className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
          <span>Shuffle</span>
        </button>
      </div>

      {/* ── 3D Tap-to-Flip Card (Viewport-fit on 360-430px) ── */}
      <div
        onClick={handleFlip}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleFlip();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Tap to flip card"
        className="relative w-full mx-auto min-h-[260px] h-[clamp(260px,42dvh,350px)] sm:h-[360px] [perspective:1000px] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-2xl"
      >
        <div
          style={{
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
            transformStyle: "preserve-3d",
          }}
          className={cn(
            "relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d]",
            isFlipped && "[transform:rotateY(180deg)]",
          )}
        >
          {/* Front Face (Question) */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 w-full h-full [backface-visibility:hidden] bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-2xl p-4 sm:p-8 flex flex-col justify-between select-none overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#2563EB]" />

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="bg-[#EFF6FF] dark:bg-[#1E3A8A]/45 text-[#2563EB] dark:text-[#93C5FD] font-mono font-black text-[11px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-lg border border-[#BFDBFE] dark:border-[#3B82F6]/40 uppercase tracking-wider">
                QUESTION
              </span>
              <span className="text-[11px] font-mono font-bold bg-[var(--surface-subtle)] text-[var(--ink-muted)] px-2.5 py-1 rounded-md border border-[var(--border)]">
                <span className="sm:hidden">Tap to flip</span>
                <span className="hidden sm:inline">Space / Tap 🔄</span>
              </span>
            </div>

            <div className="my-auto flex items-center justify-center text-center px-1 sm:px-6 overflow-y-auto">
              <p className="text-base sm:text-xl md:text-2xl font-black text-[var(--ink-heading)] text-center leading-snug">
                {currentCard.question}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-[var(--ink-muted)] pt-2 border-t border-[var(--border)]">
              <span className="truncate">⚡ উত্তর দেখতে কার্ডে ট্যাপ করুন</span>
              <span className="text-[#2563EB] dark:text-[#60A5FA] font-black shrink-0">
                ফ্লিপ করুন 👆
              </span>
            </div>
          </div>

          {/* Back Face (Answer) */}
          <div
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] bg-[var(--surface-subtle)] text-[var(--ink-body)] border border-[#10B981] shadow-[var(--shadow-card)] rounded-2xl p-4 sm:p-8 flex flex-col justify-between select-none overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#10B981]" />

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#6EE7B7] font-mono font-black text-[11px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-lg border border-[#A7F3D0] dark:border-[#10B981]/40 uppercase tracking-wider">
                ✓ সঠিক উত্তর
              </span>
              <span className="text-[11px] font-mono font-bold bg-[var(--surface)] text-[var(--ink-muted)] px-2.5 py-1 rounded-md border border-[var(--border)]">
                {toBengaliDigits(currentIndex + 1)} /{" "}
                {toBengaliDigits(totalCards)}
              </span>
            </div>

            <div className="my-auto flex items-center justify-center text-center px-1 sm:px-6 overflow-y-auto">
              <p className="text-[15px] sm:text-lg md:text-xl font-bold text-[var(--ink-heading)] text-center leading-relaxed">
                {currentCard.answer}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-[var(--ink-muted)] pt-2 border-t border-[var(--border)]">
              <span className="truncate">প্রশ্ন দেখতে আবার ট্যাপ করুন 🔄</span>
              <span className="text-[#047857] dark:text-[#6EE7B7] font-black shrink-0">
                ← / → নেভিগেট
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Dots */}
      <div className="flex items-center justify-center gap-1.5 flex-wrap px-2">
        {deck.slice(0, 20).map((card, i) => {
          const cardMastered =
            masteredFlashcardIds.includes(`${chapter.id}::${card.id}`) ||
            masteredFlashcardIds.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              aria-label={`Go to card ${i + 1}`}
              onClick={() => {
                setIsFlipped(false);
                setCurrentIndex(i);
              }}
              className={cn(
                "h-2 rounded-full transition-all cursor-pointer",
                i === currentIndex
                  ? "w-6 bg-[#2563EB]"
                  : cardMastered
                    ? "w-2 bg-[#10B981]"
                    : "w-2 bg-[var(--border-strong)]",
              )}
            />
          );
        })}
      </div>

      {/* Controls & Mastery (Single balanced row on 360px+) */}
      <div className="grid grid-cols-[auto_1fr_auto] sm:flex items-center justify-center gap-2 sm:gap-3.5">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={handlePrevious}
          className="min-h-[42px] sm:min-h-[44px] bg-[var(--surface)] hover:bg-[var(--surface-subtle)] disabled:opacity-40 disabled:cursor-not-allowed text-[var(--ink-heading)] font-bold text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-xl border border-[var(--border)] transition-colors cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
        >
          <span>←</span>
          <span>পূর্ববর্তী</span>
        </button>

        <button
          type="button"
          disabled={isMastered}
          onClick={handleMaster}
          className={cn(
            "min-h-[42px] sm:min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl border font-black text-[11px] sm:text-sm flex items-center justify-center gap-1 sm:gap-1.5 transition-all whitespace-nowrap",
            isMastered
              ? "bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#047857] dark:text-[#6EE7B7] border-[#A7F3D0] dark:border-[#10B981]/40 cursor-default"
              : "bg-[#10B981] hover:bg-[#059669] text-[#090D16] border-[#090D16] shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none cursor-pointer",
          )}
        >
          <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={2.5} />
          <span>{isMastered ? "মাস্টার্ড ✓" : "মনে আছে (+১৫ XP)"}</span>
        </button>

        <button
          type="button"
          disabled={currentIndex === totalCards - 1}
          onClick={handleNext}
          className="min-h-[42px] sm:min-h-[44px] bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-xs sm:text-sm px-3 sm:px-5 py-2 rounded-xl border border-[#090D16] dark:border-[#60A5FA] shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
        >
          <span>পরবর্তী</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
