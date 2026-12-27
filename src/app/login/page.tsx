"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Layers,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ShieldAlert,
  BookOpen,
  Zap,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

const ForgotPasswordModal = dynamic(
  () =>
    import("@/components/auth/ForgotPasswordModal").then(
      (m) => m.ForgotPasswordModal,
    ),
  { ssr: false },
);

const MARQUEE_ITEMS = [
  "⚡ DATA STRUCTURES & ALGORITHMS",
  "🏗️ SOFTWARE DESIGN",
  "🧩 OOP & DESIGN PATTERNS",
  "🗄️ DATABASES & SQL",
  "🌐 APIs & WEB DEVELOPMENT",
  "🔐 AUTHENTICATION & SECURITY",
  "🧪 TESTING & DEBUGGING",
  "🚀 GIT & CI/CD",
];

function getPasswordStrength(pw: string): {
  score: number;
  label: string;
  barClass: string;
} {
  if (!pw) return { score: 0, label: "", barClass: "bg-transparent" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score++;

  if (score <= 1) return { score: 1, label: "Weak", barClass: "bg-[#EF4444]" };
  if (score === 2) return { score: 2, label: "Fair", barClass: "bg-[#F59E0B]" };
  if (score === 3) return { score: 3, label: "Good", barClass: "bg-[#06B6D4]" };
  return { score: 4, label: "Strong", barClass: "bg-[#10B981]" };
}

export default function LoginPage() {
  const router = useRouter();
  const reducedMotion = Boolean(useReducedMotion());
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<"signin" | "register">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [touchedEmail, setTouchedEmail] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Email verification states
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [isUnverified, setIsUnverified] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState("");

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);

  useEffect(() => {
    emailInputRef.current?.focus();
  }, [tab]);

  const emailInvalid =
    touchedEmail && email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const pwStrength = getPasswordStrength(password);

  function handleKeyEvent(e: React.KeyboardEvent<HTMLInputElement>) {
    if (typeof e.getModifierState === "function") {
      setCapsLockOn(e.getModifierState("CapsLock"));
    }
  }

  async function handleCredentials(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsUnverified(false);
    setResendFeedback("");
    setLoading(true);

    try {
      if (tab === "register") {
        const res = await fetch("/api/user/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = (await res.json()) as {
          error?: string;
          ok?: boolean;
          requiresVerification?: boolean;
        };
        if (!res.ok) {
          setError(data.error ?? "Registration failed.");
          setLoading(false);
          return;
        }

        setRegistrationSuccess(true);
        setRegisteredEmail(email);
        setTab("signin");
        setPassword("");
        setLoading(false);
        return;
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        const isUnverifiedAccount =
          result.error === "unverified_email" ||
          (result as { code?: string })?.code === "unverified_email" ||
          result.url?.includes("code=unverified_email");

        if (isUnverifiedAccount) {
          setIsUnverified(true);
          setError(
            "আপনার ইমেইলটি এখনও ভেরিফাই করা হয়নি। অনুগ্রহ করে ইনবক্স চেক করুন।",
          );
        } else {
          setIsUnverified(false);
          setError("Invalid email or password.");
        }
      } else {
        setLoginSuccess(true);
        setTimeout(() => {
          router.push("/profile");
          router.refresh();
        }, 650);
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    if (!email.trim()) return;
    setResending(true);
    setResendFeedback("");

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (res.ok) {
        setResendFeedback(
          data.message ||
            "নতুন ভেরিফিকেশন লিংক পাঠানো হয়েছে! অনুগ্রহ করে আপনার ইনবক্স চেক করুন।",
        );
      } else {
        setResendFeedback(data.error || "ভেরিফিকেশন লিংক পাঠাতে ব্যর্থ হয়েছে।");
      }
    } catch {
      setResendFeedback("সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন।");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto py-6 sm:py-10 px-4 sm:px-6 overflow-x-hidden">
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* ── Left Column: Why Join Showcase (Existing 3 Cards + Ticker + Fact Row) ── */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-6 space-y-5"
        >
          <div>
            <div className="inline-flex items-center gap-2 bg-[#F59E0B] text-[#090D16] border-2 border-[#090D16] px-2.5 py-1 rounded-lg text-[11px] font-mono font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#090D16]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.svg"
                alt="CSRecall"
                width={20}
                height={20}
                className="w-5 h-5 rounded bg-white object-contain border border-[#090D16]"
              />
              <span>CSRECALL LAB</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-[#090D16] dark:text-[#F8FAFC] tracking-tight leading-[1.1] mt-3">
              CS CONCEPTS MADE VISUAL
              <br />
              <span className="inline-block bg-[#F59E0B] px-3.5 py-1 mt-1.5 border-2 border-[#090D16] shadow-[3px_3px_0px_0px_#090D16] rounded-xl text-[#090D16] text-xl sm:text-2xl font-black">
                RECALL FASTER
              </span>
            </h1>

            <p className="text-[#0F172A] dark:text-[#E2E8F0] font-semibold text-sm sm:text-base leading-relaxed max-w-lg mt-3 border-l-[3px] border-[#1D4ED8] pl-3.5">
              কোর সিএসই কনসেপ্ট, ইন্টারভিউ ট্র্যাপস ও ফ্ল্যাশকার্ড রিভিশন — সব
              এক জায়গায়। প্রগ্রেস ট্র্যাক করুন ও ফ্রিতে শুরু করুন।
            </p>
          </div>

          {/* 3 Staggered Animated Trap-Defused / Flashcard Cards (Existing Content) */}
          <div className="space-y-2.5 max-w-lg">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, x: -16 }}
              animate={
                reducedMotion
                  ? { opacity: 1, x: 0 }
                  : { opacity: 1, x: 0, y: [0, -3, 0] }
              }
              transition={{
                opacity: { duration: 0.25 },
                y: { repeat: Infinity, duration: 4.2, ease: "easeInOut" },
              }}
              className="py-2.5 px-3.5 rounded-2xl bg-[var(--surface)] border-2 border-[#090D16] dark:border-[#3B82F6]/50 shadow-[3px_3px_0px_0px_#090D16] flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-[#EF4444] border-2 border-[#090D16] flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#F59E0B] text-[#090D16] border border-[#090D16] text-[10px] font-mono font-black">
                    ⚡ +15 XP
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[#1E293B] dark:text-[#CBD5E1] uppercase">
                    Trap Defused
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] font-bold text-[#090D16] dark:text-[#F8FAFC] mt-0.5 truncate">
                  Defused: JavaScript Event Loop Trap
                </p>
              </div>
              <span className="text-[#090D16] bg-[#10B981] px-2 py-0.5 rounded border border-[#090D16] text-[10px] font-mono font-black shrink-0">
                ✓ Defused
              </span>
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, x: -16 }}
              animate={
                reducedMotion
                  ? { opacity: 1, x: 0 }
                  : { opacity: 1, x: 0, y: [0, -4, 0] }
              }
              transition={{
                opacity: { duration: 0.25, delay: 0.1 },
                y: {
                  repeat: Infinity,
                  duration: 4.8,
                  ease: "easeInOut",
                  delay: 0.6,
                },
              }}
              className="py-2.5 px-3.5 rounded-2xl bg-[var(--surface)] border-2 border-[#090D16] dark:border-[#3B82F6]/50 shadow-[3px_3px_0px_0px_#090D16] flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-[#F59E0B] border-2 border-[#090D16] flex items-center justify-center shrink-0 text-lg">
                🪤
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="bg-[#FEF2F2] text-[#B91C1C] border border-[#EF4444] font-mono font-black text-[10px] px-2 py-0.5 rounded">
                    TRAP DEFUSAL
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[#1E293B] dark:text-[#CBD5E1] uppercase">
                    OOP &amp; CONCURRENCY
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] font-bold text-[#090D16] dark:text-[#F8FAFC] mt-0.5 truncate">
                  Shallow vs Deep Copy Trap
                </p>
              </div>
              <span className="bg-[#10B981] text-[#090D16] border border-[#090D16] font-mono font-black text-[10px] px-2 py-0.5 rounded shrink-0">
                Defused (+20 XP)
              </span>
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, x: -16 }}
              animate={
                reducedMotion
                  ? { opacity: 1, x: 0 }
                  : { opacity: 1, x: 0, y: [0, -3, 0] }
              }
              transition={{
                opacity: { duration: 0.25, delay: 0.2 },
                y: {
                  repeat: Infinity,
                  duration: 4.4,
                  ease: "easeInOut",
                  delay: 1.2,
                },
              }}
              className="py-2.5 px-3.5 rounded-2xl bg-[var(--surface)] border-2 border-[#090D16] dark:border-[#3B82F6]/50 shadow-[3px_3px_0px_0px_#090D16] flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-[#2563EB] border-2 border-[#090D16] flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] border border-[#2563EB] text-[10px] font-mono font-black">
                    🃏 Flashcard
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[#1E293B] dark:text-[#CBD5E1] uppercase">
                    OS Internals
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] font-bold text-[#090D16] dark:text-[#F8FAFC] mt-0.5 truncate">
                  Difference between Process and Thread?
                </p>
              </div>
              <span className="text-[11px] font-mono font-black text-[#1D4ED8] dark:text-[#60A5FA] shrink-0">
                Review →
              </span>
            </motion.div>
          </div>

          {/* What You Unlock Row (Existing Facts Only) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-lg">
            {[
              { icon: BookOpen, label: "12 Chapters", color: "text-[#10B981]" },
              { icon: Layers, label: "Flashcards", color: "text-[#F59E0B]" },
              { icon: ShieldAlert, label: "Traps Arena", color: "text-[#EF4444]" },
              { icon: Zap, label: "XP Progress", color: "text-[#2563EB]" },
            ].map((feat) => (
              <div
                key={feat.label}
                className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[var(--surface)]/90 border border-[var(--border)] text-[11px] font-bold text-[#090D16] dark:text-[#F8FAFC]"
              >
                <feat.icon className={cn("w-3.5 h-3.5 shrink-0", feat.color)} />
                <span className="truncate">{feat.label}</span>
              </div>
            ))}
          </div>

          {/* Existing Marquee Ticker */}
          <div className="overflow-hidden rounded-xl border-2 border-[#090D16] bg-[#090D16] py-1.5 shadow-[3px_3px_0px_0px_#090D16] max-w-lg">
            <motion.div
              animate={reducedMotion ? undefined : { x: [0, -750] }}
              transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
              className="flex items-center gap-4 whitespace-nowrap text-[10px] font-mono font-black text-[#F59E0B] uppercase tracking-wider"
            >
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-2 py-0.5 px-2"
                >
                  {item}
                  <span className="text-slate-500">/</span>
                </span>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* ── Right Column: Clean Arcade Auth Card ── */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.08 }}
          className="lg:col-span-6 w-full max-w-md mx-auto"
        >
          <div className="relative overflow-hidden rounded-3xl bg-[var(--surface)] border-2 border-[#090D16] dark:border-[#3B82F6]/50 shadow-[0_12px_30px_-10px_rgba(15,23,42,0.22),4px_4px_0px_0px_#090D16] p-5 sm:p-6">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#F59E0B]" />

            {/* Arcade Login Success Overlay */}
            <AnimatePresence>
              {loginSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 z-20 bg-[var(--surface)]/95 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 space-y-3"
                >
                  <motion.div
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 360, damping: 20 }}
                    className="w-16 h-16 rounded-2xl bg-[#10B981] border-2 border-[#090D16] shadow-[3px_3px_0px_0px_#090D16] flex items-center justify-center"
                  >
                    <CheckCircle2 className="w-9 h-9 text-[#090D16]" strokeWidth={2.5} />
                  </motion.div>
                  <h2 className="text-xl font-black text-[var(--ink-heading)]">
                    Welcome Back, Player!
                  </h2>
                  <p className="text-xs font-mono text-[var(--ink-muted)]">
                    Loading your Quest Map &amp; XP...
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sliding Sign In / Create Account Toggle */}
            <div className="relative grid grid-cols-2 p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] mb-4">
              {(["signin", "register"] as const).map((t) => {
                const active = tab === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTab(t);
                      setError("");
                      setIsUnverified(false);
                      setRegistrationSuccess(false);
                    }}
                    className={cn(
                      "relative min-h-[40px] py-2 px-3 rounded-lg text-xs sm:text-sm font-black transition-colors cursor-pointer",
                      active ? "text-white" : "text-[#1E293B] dark:text-[#CBD5E1]",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-tab-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-lg bg-[#2563EB] border border-[#090D16] shadow-[0_2px_0_0_#090D16]"
                      />
                    )}
                    <span className="relative z-10">
                      {t === "signin" ? "🔑 Sign In" : "✨ Create Account"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Registration Success Banner */}
            {registrationSuccess && (
              <div className="mb-4 p-3.5 bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#10B981] rounded-xl space-y-1">
                <p className="text-xs font-black text-[#047857] dark:text-[#6EE7B7] flex items-center gap-1.5">
                  <span>🎉</span>
                  <span>অ্যাকাউন্ট তৈরি হয়েছে!</span>
                </p>
                <p className="text-xs font-medium text-[var(--ink-body)] leading-relaxed">
                  <strong>{registeredEmail}</strong> ঠিকানায় ভেরিফিকেশন লিঙ্ক
                  পাঠানো হয়েছে। দয়া করে ইনবক্স চেক করে ইমেইল ভেরিফাই করুন, তারপর
                  লগইন করুন।
                </p>
              </div>
            )}

            {/* Google Sign-In First */}
            <button
              type="button"
              onClick={() => void signIn("google", { callbackUrl: "/profile" })}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-subtle)] text-[var(--ink-heading)] border-2 border-[#090D16] dark:border-[#3B82F6]/50 shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none font-black text-sm cursor-pointer transition-all"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-[var(--border)]" />
              <span className="text-[#1E293B] dark:text-[#CBD5E1] text-[10px] font-mono font-bold uppercase tracking-wider">
                or with email
              </span>
              <div className="flex-1 h-px bg-[var(--border)]" />
            </div>

            {/* Email / Password Form with Floating Labels */}
            <form onSubmit={handleCredentials} className="space-y-3.5">
              {tab === "register" && (
                <div className="relative">
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder=" "
                    className="peer w-full h-12 pt-4 pb-1 px-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--ink-heading)] font-medium text-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                  />
                  <label
                    htmlFor="auth-name"
                    className="pointer-events-none absolute left-3.5 top-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#93C5FD] transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-xs peer-placeholder-shown:text-[#0F172A] dark:peer-placeholder-shown:text-[#CBD5E1] peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#1D4ED8]"
                  >
                    Full Name
                  </label>
                </div>
              )}

              <div>
                <div className="relative">
                  <input
                    ref={emailInputRef}
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouchedEmail(true)}
                    required
                    placeholder=" "
                    className={cn(
                      "peer w-full h-12 pt-4 pb-1 px-3.5 rounded-xl border bg-[var(--surface-subtle)] text-[var(--ink-heading)] font-medium text-sm focus:outline-none focus:ring-2 transition-all",
                      emailInvalid
                        ? "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20"
                        : "border-[var(--border-strong)] focus:border-[#2563EB] focus:ring-[#2563EB]/20",
                    )}
                  />
                  <label
                    htmlFor="auth-email"
                    className="pointer-events-none absolute left-3.5 top-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#93C5FD] transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-xs peer-placeholder-shown:text-[#0F172A] dark:peer-placeholder-shown:text-[#CBD5E1] peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#1D4ED8]"
                  >
                    Email Address
                  </label>
                </div>
                {emailInvalid && (
                  <p className="mt-1 text-[11px] font-semibold text-[#EF4444]">
                    Please enter a valid email address.
                  </p>
                )}
              </div>

              <div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPw ? "text" : "password"}
                    autoComplete={
                      tab === "register" ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyUp={handleKeyEvent}
                    onKeyDown={handleKeyEvent}
                    required
                    placeholder=" "
                    className="peer w-full h-12 pt-4 pb-1 px-3.5 pr-11 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--ink-heading)] font-medium text-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                  />
                  <label
                    htmlFor="auth-password"
                    className="pointer-events-none absolute left-3.5 top-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#93C5FD] transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-xs peer-placeholder-shown:text-[#0F172A] dark:peer-placeholder-shown:text-[#CBD5E1] peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-[#1D4ED8]"
                  >
                    {tab === "register" ? "Password (min 8 chars)" : "Password"}
                  </label>
                  <button
                    type="button"
                    aria-label={showPw ? "Hide password" : "Show password"}
                    onClick={() => setShowPw((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#1E293B] dark:text-[#CBD5E1] hover:text-[#090D16] dark:hover:text-white cursor-pointer"
                  >
                    {showPw ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Caps Lock Hint + Forgot Password Row */}
                <div className="flex items-center justify-between mt-1.5 min-h-[18px]">
                  {capsLockOn ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B45309] dark:text-[#FCD34D]">
                      <AlertTriangle className="w-3 h-3" />
                      Caps Lock is ON
                    </span>
                  ) : (
                    <span />
                  )}

                  {tab === "signin" && (
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>

                {/* Password Strength Meter (Create Account only) */}
                {tab === "register" && password.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((seg) => (
                        <div
                          key={seg}
                          className={cn(
                            "h-1.5 rounded-full transition-colors",
                            seg <= pwStrength.score
                              ? pwStrength.barClass
                              : "bg-[var(--border)]",
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] font-mono font-bold text-[#1E293B] dark:text-[#CBD5E1]">
                      Strength: {pwStrength.label}
                    </p>
                  </div>
                )}
              </div>

              {/* Error Feedback */}
              {error && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-xl bg-[#FEF2F2] dark:bg-[#7F1D1D]/35 border border-[#EF4444] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-bold"
                >
                  ⚠️ {error}
                </div>
              )}

              {/* Unverified Resend Helper */}
              {isUnverified && (
                <div className="p-3 bg-[#FFFBEB] dark:bg-[#78350F]/35 border border-[#F59E0B] rounded-xl space-y-2">
                  <p className="text-xs font-bold text-[var(--ink-heading)] leading-snug">
                    📩 আপনার ইনবক্স চেক করুন বা নতুন ভেরিফিকেশন লিঙ্ক চেয়ে
                    পাঠান:
                  </p>
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resending}
                    className="w-full min-h-[38px] text-xs font-black text-[#090D16] bg-[#F59E0B] hover:bg-[#D97706] border border-[#090D16] rounded-lg py-1.5 px-3 cursor-pointer"
                  >
                    {resending
                      ? "পাঠানো হচ্ছে…"
                      : "নতুন ভেরিফিকেশন লিঙ্ক পাঠান"}
                  </button>
                  {resendFeedback && (
                    <p className="text-[11px] font-bold text-[#047857] dark:text-[#6EE7B7]">
                      {resendFeedback}
                    </p>
                  )}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white border-2 border-[#090D16] dark:border-[#60A5FA] shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none font-black text-sm uppercase tracking-wider cursor-pointer transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      {tab === "signin" ? "Signing in..." : "Creating..."}
                    </span>
                  </>
                ) : tab === "signin" ? (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Account</span>
                  </>
                )}
              </button>
            </form>

            {/* Clear Guest Mode Option */}
            <div className="mt-4 pt-3.5 border-t border-[var(--border)] text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1E293B] dark:text-[#CBD5E1] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors"
              >
                <span>Continue as guest (Chapters 1–2 are free)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        defaultEmail={email}
      />
    </div>
  );
}
