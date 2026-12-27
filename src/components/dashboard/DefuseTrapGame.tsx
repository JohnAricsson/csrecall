"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Zap,
  Flame,
  Trophy,
  Scissors,
  ArrowRight,
  RotateCcw,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { DAILY_WARMUP_POOL, type DailyWarmupItem } from "@/lib/dailyWarmup";
import { cn } from "@/lib/utils";

const ROUND_SECONDS = 15;
const ROUNDS_PER_SESSION = 3;

const WIRE_THEMES = [
  {
    name: "Red",
    keyNum: "1",
    wireHex: "#EF4444",
    pillBg: "bg-[#EF4444] text-white",
    border: "border-[#EF4444]/60 hover:border-[#EF4444]",
    tint: "bg-[#FEF2F2] dark:bg-[#7F1D1D]/25",
  },
  {
    name: "Blue",
    keyNum: "2",
    wireHex: "#2563EB",
    pillBg: "bg-[#2563EB] text-white",
    border: "border-[#2563EB]/60 hover:border-[#2563EB]",
    tint: "bg-[#EFF6FF] dark:bg-[#1E3A8A]/25",
  },
  {
    name: "Yellow",
    keyNum: "3",
    wireHex: "#F59E0B",
    pillBg: "bg-[#F59E0B] text-[#090D16]",
    border: "border-[#F59E0B]/70 hover:border-[#F59E0B]",
    tint: "bg-[#FFFBEB] dark:bg-[#78350F]/25",
  },
  {
    name: "Green",
    keyNum: "4",
    wireHex: "#10B981",
    pillBg: "bg-[#10B981] text-[#090D16]",
    border: "border-[#10B981]/60 hover:border-[#10B981]",
    tint: "bg-[#ECFDF5] dark:bg-[#064E3B]/25",
  },
];

// Only use existing MCQ items that have at least 2 options (1 right + >=1 wrong)
const ELIGIBLE_QUESTIONS: DailyWarmupItem[] = DAILY_WARMUP_POOL.filter(
  (item) => Array.isArray(item.options) && item.options.length >= 2,
);

function pickSessionDeck(): DailyWarmupItem[] {
  const pool = [...ELIGIBLE_QUESTIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, Math.min(ROUNDS_PER_SESSION, pool.length));
}

/** Optional tiny Web Audio synth beep (strictly OFF by default, zero external assets) */
function playTone(freq: number, duration = 0.09, type: OscillatorType = "sine") {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore audio context restrictions
  }
}

type Phase = "idle" | "playing" | "won" | "lost" | "summary";

export function DefuseTrapGame({
  onStartQuest,
}: {
  onStartQuest?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const reducedMotion = Boolean(useReducedMotion());

  const [phase, setPhase] = useState<Phase>("idle");
  const [deck, setDeck] = useState<DailyWarmupItem[]>(() =>
    ELIGIBLE_QUESTIONS.slice(0, ROUNDS_PER_SESSION),
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  // Local visual-only gamification state (never persisted to DB/store)
  const [localXp, setLocalXp] = useState(0);
  const [defusedCount, setDefusedCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [cutWireIdx, setCutWireIdx] = useState<number | null>(null);
  const [xpPopText, setXpPopText] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  // Cartoon eye tracking on idle/playing
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  const currentItem = deck[roundIdx] ?? ELIGIBLE_QUESTIONS[0]!;
  const totalRounds = deck.length;
  const timeFraction = Math.max(0, Math.min(1, timeLeft / ROUND_SECONDS));
  const pressurePct = Math.round((1 - timeFraction) * 100);

  // Cursor-following cartoon eyes (desktop only, reduced-motion safe)
  useEffect(() => {
    if (reducedMotion || (phase !== "idle" && phase !== "playing")) return;
    function onMove(e: PointerEvent) {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + 88;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 220));
      setEyeOffset({ x: dx * 3.2, y: dy * 2.5 });
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [phase, reducedMotion]);

  // 15-second fuse countdown
  useEffect(() => {
    if (phase !== "playing" || paused) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          clearInterval(id);
          setTimedOut(true);
          setCombo(0);
          setPhase("lost");
          if (soundOn) playTone(160, 0.22, "sawtooth");
          return 0;
        }
        return +(prev - 0.1).toFixed(1);
      });
    }, 100);
    return () => clearInterval(id);
  }, [phase, paused, soundOn]);

  const startSession = useCallback(() => {
    setDeck(pickSessionDeck());
    setRoundIdx(0);
    setLocalXp(0);
    setDefusedCount(0);
    setCombo(0);
    setCutWireIdx(null);
    setTimedOut(false);
    setPaused(false);
    setTimeLeft(ROUND_SECONDS);
    setPhase("playing");
    if (soundOn) playTone(520, 0.08, "triangle");
  }, [soundOn]);

  const handleCutWire = useCallback(
    (wireIdx: number) => {
      if (phase !== "playing") return;
      setCutWireIdx(wireIdx);
      setTimedOut(false);

      if (wireIdx === currentItem.correctIndex) {
        const nextCombo = combo + 1;
        const earned = 10 * nextCombo;
        setCombo(nextCombo);
        setDefusedCount((c) => c + 1);
        setLocalXp((x) => x + earned);
        setXpPopText(
          nextCombo > 1 ? `+${earned} XP (${nextCombo}×)` : `+${earned} XP`,
        );
        setPhase("won");
        if (soundOn) playTone(740, 0.14, "triangle");

        if (!reducedMotion) {
          void import("canvas-confetti").then(({ default: confetti }) => {
            confetti({
              particleCount: 55,
              spread: 65,
              origin: { y: 0.45, x: 0.72 },
              colors: ["#2563EB", "#10B981", "#F59E0B", "#06B6D4"],
              disableForReducedMotion: true,
            });
          });
        }
        setTimeout(() => setXpPopText(null), 1600);
      } else {
        setCombo(0);
        setPhase("lost");
        if (soundOn) playTone(180, 0.18, "sawtooth");
      }
    },
    [phase, currentItem.correctIndex, combo, soundOn, reducedMotion],
  );

  const handleNextRound = useCallback(() => {
    if (roundIdx + 1 >= totalRounds) {
      setPhase("summary");
    } else {
      setRoundIdx((i) => i + 1);
      setCutWireIdx(null);
      setTimedOut(false);
      setPaused(false);
      setTimeLeft(ROUND_SECONDS);
      setPhase("playing");
    }
  }, [roundIdx, totalRounds]);

  // Keyboard 1–4 wire shortcuts during active round
  useEffect(() => {
    if (phase !== "playing") return;
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const num = Number.parseInt(e.key, 10);
      if (num >= 1 && num <= currentItem.options.length) {
        e.preventDefault();
        handleCutWire(num - 1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, currentItem.options.length, handleCutWire]);

  const ringRadius = 17;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - timeFraction);

  return (
    <div ref={cardRef} className="relative pt-3 pb-4 sm:px-2">
      {/* Floating Local XP Pop */}
      <AnimatePresence>
        {xpPopText && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.85 }}
            animate={{ opacity: 1, y: -6, scale: 1 }}
            exit={{ opacity: 0, y: -22 }}
            className="absolute -top-1 right-4 z-30 px-3 py-1 rounded-full bg-[#F59E0B] text-[#090D16] border border-[#090D16] shadow-[0_3px_0_0_#090D16] font-mono font-black text-xs"
          >
            ⚡ {xpPopText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glass Console Container */}
      <motion.div
        animate={
          phase === "lost" && !reducedMotion
            ? { x: [0, -7, 7, -5, 5, -2, 2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.36 }}
        className="relative z-10 bg-[var(--surface-elevated)] backdrop-blur-md border-2 border-[#090D16]/15 dark:border-[#3B82F6]/35 shadow-[0_24px_50px_-16px_rgba(15,23,42,0.28)] rounded-3xl overflow-hidden w-full"
      >
        {/* Top Console Header: Title, Local XP Bar, Combo, Pause, Sound */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[var(--surface-subtle)] border-b border-[var(--border)]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-md bg-[#EF4444] text-white font-mono font-black text-[10px] uppercase tracking-wider shrink-0">
              DEFUSE THE TRAP
            </span>
            {phase !== "idle" && phase !== "summary" && (
              <span className="text-[11px] font-mono font-bold text-[var(--ink-muted)] shrink-0">
                R{roundIdx + 1}/{totalRounds}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Local cosmetic XP & combo */}
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[11px] font-mono font-black text-[var(--ink-heading)]">
              <Zap className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />
              <span>{localXp}</span>
              {combo > 1 && (
                <span className="inline-flex items-center text-[#EF4444]">
                  <Flame className="w-3 h-3 fill-[#EF4444]" />
                  {combo}×
                </span>
              )}
            </div>

            {phase === "playing" && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Resume timer" : "Pause timer"}
                title={paused ? "Resume timer" : "Pause timer"}
                className="w-8 h-8 rounded-lg bg-[var(--surface)] hover:border-[#2563EB] border border-[var(--border)] flex items-center justify-center text-[var(--ink-heading)] cursor-pointer transition-colors"
              >
                {paused ? (
                  <Play className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Pause className="w-3.5 h-3.5" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
              title={soundOn ? "Sound ON" : "Sound OFF"}
              className="w-8 h-8 rounded-lg bg-[var(--surface)] hover:border-[#2563EB] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)] cursor-pointer transition-colors"
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 text-[#2563EB]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Local Cosmetic XP Bar Strip */}
        <div className="h-1 w-full bg-[var(--surface-subtle)]">
          <div
            className="h-full bg-gradient-to-r from-[#F59E0B] via-[#10B981] to-[#2563EB] transition-all duration-300"
            style={{ width: `${Math.min(100, (defusedCount / totalRounds) * 100)}%` }}
          />
        </div>

        {/* ── STATE 1: IDLE (Wobbling Cartoon Bomb + Cursor Eyes + Tap to Start) ── */}
        {phase === "idle" && (
          <div className="p-6 sm:p-7 flex flex-col items-center text-center space-y-4">
            {/* Cartoon Bomb SVG with cursor-following eyes & wiggling wires */}
            <motion.div
              animate={
                reducedMotion
                  ? undefined
                  : { rotate: [-2.5, 2.5, -2.5], y: [0, -4, 0] }
              }
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="relative"
            >
              <svg
                width="148"
                height="132"
                viewBox="0 0 148 132"
                fill="none"
                aria-hidden="true"
              >
                {/* Rope fuse + spark */}
                <path
                  d="M74 30 C76 14, 96 10, 108 18"
                  stroke="#D97706"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle
                  cx="110"
                  cy="19"
                  r="6"
                  fill="#F59E0B"
                  className={reducedMotion ? "" : "animate-pulse"}
                />
                <circle cx="110" cy="19" r="3" fill="#FEF08A" />
                {/* Bomb collar */}
                <rect
                  x="62"
                  y="28"
                  width="24"
                  height="11"
                  rx="3"
                  fill="#334155"
                  stroke="#090D16"
                  strokeWidth="2"
                />
                {/* Bomb body */}
                <circle
                  cx="74"
                  cy="74"
                  r="38"
                  fill="#0F172A"
                  stroke="#090D16"
                  strokeWidth="2.5"
                />
                {/* Glossy highlight */}
                <ellipse
                  cx="58"
                  cy="56"
                  rx="8"
                  ry="4.5"
                  transform="rotate(-32 58 56)"
                  fill="#FFFFFF"
                  fillOpacity="0.18"
                />
                {/* Cartoon eyes that follow cursor */}
                <circle cx="62" cy="70" r="7.5" fill="#FFFFFF" />
                <circle cx="86" cy="70" r="7.5" fill="#FFFFFF" />
                <circle
                  cx={62 + eyeOffset.x}
                  cy={70 + eyeOffset.y}
                  r="3.5"
                  fill="#090D16"
                />
                <circle
                  cx={86 + eyeOffset.x}
                  cy={70 + eyeOffset.y}
                  r="3.5"
                  fill="#090D16"
                />
                {/* Cheeky grin */}
                <path
                  d="M65 86 Q74 92 83 86"
                  stroke="#67E8F9"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* 4 Colored Wires at Bottom */}
                <path d="M46 106 Q36 120 26 124" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
                <path d="M64 111 Q60 122 54 128" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
                <path d="M84 111 Q88 122 94 128" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
                <path d="M102 106 Q112 120 122 124" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </motion.div>

            <div className="space-y-1.5">
              <h3 className="text-xl sm:text-2xl font-black text-[var(--ink-heading)] tracking-tight">
                Can You Defuse 3 CSE Traps?
              </h3>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-sm mx-auto leading-relaxed">
                প্রতিটি প্রশ্নে ১৫ সেকেন্ড সময়। সঠিক তারটি কেটে বোমাটি ডিফিউজ
                করুন — কীবোর্ড <kbd className="px-1 py-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)] font-mono text-[11px]">1–4</kbd> বা ট্যাপ করে খেলুন!
              </p>
            </div>

            <motion.button
              type="button"
              onClick={startSession}
              whileHover={reducedMotion ? undefined : { scale: 1.03 }}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              className="min-h-[48px] px-7 py-3 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] shadow-[0_4px_0_0_#090D16] active:translate-y-[2px] active:shadow-none font-black text-sm sm:text-base uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
            >
              <Scissors className="w-4 h-4 text-[#F59E0B]" />
              <span>Tap to Start</span>
            </motion.button>
          </div>
        )}

        {/* ── STATE 2 & 3: PLAYING / WON / LOST ── */}
        {(phase === "playing" || phase === "won" || phase === "lost") && (
          <div className="p-4 sm:p-5 space-y-3.5">
            {/* Fuse Rope + Countdown Ring + Interview Pressure Meter */}
            <div className="flex items-center gap-3">
              {/* Countdown Ring or Static Bar */}
              <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
                <svg className="w-11 h-11 -rotate-90" viewBox="0 0 42 42">
                  <circle
                    cx="21"
                    cy="21"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    className="text-[#E2E8F0] dark:text-[#1E3A5F]"
                  />
                  <circle
                    cx="21"
                    cy="21"
                    r={ringRadius}
                    fill="none"
                    stroke={
                      phase === "won"
                        ? "#10B981"
                        : timeLeft <= 5
                          ? "#EF4444"
                          : "#F59E0B"
                    }
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <span className="absolute font-mono font-black text-xs text-[var(--ink-heading)]">
                  {Math.ceil(timeLeft)}
                </span>
              </div>

              {/* Real-time Fuse Rope + Traveling Spark */}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[var(--ink-muted)]">
                  <span>
                    {phase === "won"
                      ? "✓ FUSE CUT"
                      : phase === "lost"
                        ? "💨 Boom... just kidding!"
                        : paused
                          ? "PAUSED"
                          : "FUSE BURNING"}
                  </span>
                  <span>PRESSURE {pressurePct}%</span>
                </div>
                <div className="relative h-3 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-100",
                      phase === "won"
                        ? "bg-[#10B981]"
                        : timeLeft <= 5
                          ? "bg-[#EF4444]"
                          : "bg-gradient-to-r from-[#F59E0B] to-[#EF4444]",
                    )}
                    style={{ width: `${Math.max(4, timeFraction * 100)}%` }}
                  />
                  {phase === "playing" && !paused && !reducedMotion && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#FEF08A] ring-2 ring-[#F59E0B]"
                      style={{
                        left: `calc(${Math.max(2, timeFraction * 100)}% - 6px)`,
                      }}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Bomb Screen: Question + Optional Code + Win/Smoke Banner */}
            <div className="rounded-2xl bg-[#0F172A] border border-[#1E293B] p-3.5 sm:p-4 text-[#F8FAFC] space-y-2.5">
              {phase === "won" && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#10B981]/20 border border-[#10B981] text-[#6EE7B7] text-xs font-mono font-black">
                  <Trophy className="w-4 h-4 text-[#F59E0B]" />
                  <span>DEFUSED! +10 XP {combo > 1 ? `(${combo}× COMBO)` : ""}</span>
                </div>
              )}

              {phase === "lost" && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EF4444]/20 border border-[#EF4444] text-[#FCA5A5] text-xs font-mono font-black">
                  <span>💨</span>
                  <span>
                    {timedOut
                      ? "Time out! Boom... just kidding"
                      : "Wrong wire! Boom... just kidding"}
                  </span>
                </div>
              )}

              <p className="text-sm sm:text-[15px] font-bold leading-snug text-white">
                {currentItem.prompt}
              </p>

              {currentItem.code && (
                <pre className="bg-[#090D16] border border-[#334155] rounded-lg p-2.5 font-mono text-[11px] sm:text-xs text-[#67E8F9] overflow-x-auto leading-relaxed">
                  <code>{currentItem.code}</code>
                </pre>
              )}
            </div>

            {/* 4 Colored Wires (Real Accessible Buttons, 44px+, Wrapped Bangla+English) */}
            <div className="grid grid-cols-1 gap-2">
              {currentItem.options.map((opt, idx) => {
                const wire = WIRE_THEMES[idx % WIRE_THEMES.length]!;
                const isCut = cutWireIdx === idx;
                const isCorrectWire = idx === currentItem.correctIndex;
                const resolved = phase === "won" || phase === "lost";

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={resolved}
                    onClick={() => handleCutWire(idx)}
                    aria-label={`Wire ${wire.keyNum} (${wire.name}): ${opt}`}
                    className={cn(
                      "w-full min-h-[46px] text-left px-3 py-2.5 rounded-xl border transition-all flex items-center gap-2.5 cursor-pointer",
                      resolved && isCorrectWire
                        ? "bg-[#ECFDF5] dark:bg-[#064E3B]/45 border-[#10B981] ring-2 ring-[#10B981] text-[var(--ink-heading)]"
                        : resolved && isCut && !isCorrectWire
                          ? "bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 border-[#EF4444] opacity-80 text-[var(--ink-muted)] line-through"
                          : cn(
                              wire.tint,
                              wire.border,
                              "text-[var(--ink-heading)] hover:-translate-y-0.5",
                            ),
                    )}
                  >
                    {/* Colored Wire Key Pill */}
                    <span
                      className={cn(
                        "w-7 h-7 rounded-lg font-mono font-black text-xs flex items-center justify-center shrink-0",
                        resolved && isCorrectWire
                          ? "bg-[#10B981] text-[#090D16]"
                          : wire.pillBg,
                      )}
                    >
                      {isCut ? (
                        <Scissors className="w-3.5 h-3.5" />
                      ) : (
                        wire.keyNum
                      )}
                    </span>

                    {/* Option Label (wraps cleanly for Bangla + English) */}
                    <span className="text-xs sm:text-sm font-bold leading-snug break-words flex-1">
                      {opt}
                    </span>

                    {resolved && isCorrectWire && (
                      <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation + Next Trap CTA after round ends */}
            {(phase === "won" || phase === "lost") && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3 pt-1"
              >
                <div className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] p-3 text-xs sm:text-sm text-[var(--ink-body)] leading-relaxed">
                  <strong className="text-[var(--ink-heading)] mr-1">
                    ব্যাখ্যা:
                  </strong>
                  {currentItem.explanation}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[var(--ink-muted)]">
                    Defused {defusedCount}/{roundIdx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] dark:border-[#60A5FA] shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {roundIdx + 1 >= totalRounds
                        ? "See Results"
                        : "Next Trap"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* ── STATE 4: 3-ROUND SUMMARY ── */}
        {phase === "summary" && (
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFFBEB] dark:bg-[#78350F]/45 border border-[#F59E0B] flex items-center justify-center text-3xl">
              {defusedCount === totalRounds ? "🏆" : defusedCount > 0 ? "🛡️" : "💨"}
            </div>

            <div className="space-y-1">
              <h3 className="text-xl sm:text-2xl font-black text-[var(--ink-heading)]">
                You defused {defusedCount}/{totalRounds}. Start the full quest
              </h3>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
                Demo score: <strong className="font-mono text-[#F59E0B]">+{localXp} XP</strong> (local preview — sign in to save real progress)
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
              <a
                href="#quest-map"
                onClick={onStartQuest}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-[#090D16] shadow-[0_3px_0_0_#090D16] font-black text-xs sm:text-sm cursor-pointer"
              >
                <span>Start Quest</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              <Link
                href="/chapter/chapter-1?mode=learn"
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] hover:border-[#2563EB] text-[var(--ink-heading)] border border-[var(--border)] font-bold text-xs sm:text-sm"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Start Free Chapter 1</span>
              </Link>
            </div>

            <button
              type="button"
              onClick={startSession}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[#2563EB] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Play 3 More Traps</span>
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
