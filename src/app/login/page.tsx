"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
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
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { sanitizeRelativeCallbackUrl } from "@/lib/authOrigin";
import { ConsoleMascot } from "@/components/auth/ConsoleMascot";

const ForgotPasswordModal = dynamic(
  () =>
    import("@/components/auth/ForgotPasswordModal").then(
      (m) => m.ForgotPasswordModal,
    ),
  { ssr: false },
);

const PlayerLoginBackdrop = dynamic(
  () =>
    import("@/components/auth/PlayerLoginBackdrop").then(
      (m) => m.PlayerLoginBackdrop,
    ),
  { ssr: false },
);

const MOBILE_COLLECTIBLES = [
  {
    badge: "⚡ +15 XP",
    badgeClass: "bg-[#F59E0B] text-[#090D16] border-[#090D16]",
    title: "Defused: JavaScript Event Loop Trap",
    tag: "Trap Defused",
  },
  {
    badge: "🪤 +20 XP",
    badgeClass: "bg-[#10B981] text-[#090D16] border-[#090D16]",
    title: "Shallow vs Deep Copy Trap",
    tag: "OOP & Concurrency",
  },
  {
    badge: "🃏 Flashcard",
    badgeClass: "bg-[#EFF6FF] text-[#1D4ED8] border-[#2563EB]",
    title: "Difference between Process and Thread?",
    tag: "OS Internals",
  },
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
  const [fieldFocused, setFieldFocused] = useState(false);
  const [error, setError] = useState("");
  const [shakeCount, setShakeCount] = useState(0);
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

  useEffect(() => {
    if (!showForgotModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowForgotModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showForgotModal]);

  const emailInvalid =
    touchedEmail &&
    email.length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const pwStrength = getPasswordStrength(password);

  function handleKeyEvent(e: React.KeyboardEvent<HTMLInputElement>) {
    if (typeof e.getModifierState === "function") {
      setCapsLockOn(e.getModifierState("CapsLock"));
    }
  }

  function triggerError(msg: string) {
    setError(msg);
    setShakeCount((c) => c + 1);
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
          triggerError(data.error ?? "Registration failed.");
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
          triggerError(
            "আপনার ইমেইলটি এখনও ভেরিফাই করা হয়নি। অনুগ্রহ করে ইনবক্স চেক করুন।",
          );
        } else {
          setIsUnverified(false);
          triggerError("Invalid email or password.");
        }
      } else {
        setLoginSuccess(true);
        if (!reducedMotion) {
          void import("canvas-confetti").then(({ default: confetti }) => {
            confetti({
              particleCount: 55,
              spread: 65,
              origin: { y: 0.55 },
              colors: ["#2563EB", "#F59E0B", "#10B981", "#06B6D4"],
              disableForReducedMotion: true,
            });
          });
        }
        setTimeout(() => {
          const params =
            typeof window !== "undefined"
              ? new URLSearchParams(window.location.search)
              : null;
          const nextPath = sanitizeRelativeCallbackUrl(
            params?.get("callbackUrl"),
            "/profile",
          );
          router.push(nextPath);
          router.refresh();
        }, 650);
      }
    } catch {
      triggerError("Something went wrong. Try again.");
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
    <div className="relative w-full min-h-[calc(100vh-140px)] flex flex-col items-center justify-center py-6 sm:py-10 px-4 sm:px-6 overflow-x-hidden">
      {/* Lazy-loaded desktop orbiting collectible cards with slow mouse parallax */}
      <PlayerLoginBackdrop />

      <div className="relative z-10 w-full max-w-[460px] mx-auto flex flex-col items-center space-y-5">
        {/* ── Compact Centered Headline Above the Console ── */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="text-center space-y-2.5 px-1"
        >
          <h1 className="text-2xl sm:text-3xl font-black text-[#090D16] dark:text-[#F8FAFC] tracking-tight leading-[1.15]">
            CS CONCEPTS MADE VISUAL
            <span className="block mt-1.5">
              <span className="inline-block bg-[#2563EB] px-3 py-0.5 border border-[#1D4ED8] dark:border-[#60A5FA] shadow-[0_3px_0_0_#1E3A8A] rounded-xl text-white text-lg sm:text-xl font-black">
                RECALL FASTER
              </span>
            </span>
          </h1>

          <p className="text-[#0F172A] dark:text-[#E2E8F0] font-medium text-xs sm:text-sm leading-[1.7] max-w-md mx-auto">
            সব ১২টি চ্যাপ্টার সম্পূর্ণ ফ্রি — কোর সিএসই কনসেপ্ট, ইন্টারভিউ
            ট্র্যাপস ও ফ্ল্যাশকার্ড রিভিশন এক জায়গায়। ফ্রি অ্যাকাউন্টে সাইন ইন
            করে সব চ্যাপ্টার আনলক করুন।
          </p>
        </motion.div>

        {/* ── Mobile / Tablet Horizontal Auto-Scrolling Collectible Strip (< xl) ── */}
        <div
          aria-hidden="true"
          className="xl:hidden w-full overflow-hidden py-0.5"
        >
          <motion.div
            animate={reducedMotion ? undefined : { x: ["0%", "-50%"] }}
            transition={{ repeat: Infinity, duration: 22, ease: "linear" }}
            className="flex items-center gap-2.5 w-max"
          >
            {[...MOBILE_COLLECTIBLES, ...MOBILE_COLLECTIBLES].map((card, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--surface)]/95 border border-[#CBD5E1] dark:border-[#3B82F6]/40 shadow-sm shrink-0"
              >
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded border text-[9px] font-mono font-black shrink-0",
                    card.badgeClass,
                  )}
                >
                  {card.badge}
                </span>
                <span className="text-[11px] font-bold text-[#090D16] dark:text-[#F8FAFC] whitespace-nowrap">
                  {card.title}
                </span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* ── Centered Arcade Console Card (max-w-[460px]) ── */}
        <motion.div
          key={`console-${shakeCount}`}
          initial={
            shakeCount > 0 && !reducedMotion
              ? { x: 0 }
              : reducedMotion
                ? false
                : { opacity: 0, y: 18 }
          }
          animate={
            shakeCount > 0 && !reducedMotion
              ? { x: [0, -8, 8, -5, 5, 0], opacity: 1, y: 0 }
              : { x: 0, opacity: 1, y: 0 }
          }
          transition={
            shakeCount > 0
              ? { duration: 0.3 }
              : { duration: 0.3, ease: "easeOut" }
          }
          className="relative w-full overflow-hidden rounded-3xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[#60A5FA]/50 shadow-[0_20px_48px_-14px_rgba(15,23,42,0.22)]"
        >
          {/* Top Sky-Blue / Cyan Accent Bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#0284C7] via-[#2563EB] to-[#06B6D4]" />

          {/* Top Console Header */}
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#0F172A] text-white border-b border-[#1E293B]">
            <div className="flex items-center gap-2 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.svg"
                alt="CSRecall"
                width={24}
                height={24}
                className="w-6 h-6 rounded-md bg-white object-contain border border-[#334155] shrink-0"
              />
              <ConsoleMascot focused={fieldFocused} />
              <span className="font-mono font-black text-xs tracking-widest uppercase text-white truncate">
                PLAYER LOGIN
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#1E293B] border border-[#334155] text-[10px] font-mono font-black text-[#F59E0B] tracking-wider shrink-0">
              <span>PRESS START</span>
              <span
                aria-hidden="true"
                className={cn(
                  "inline-block w-1.5 h-3 bg-[#F59E0B]",
                  !reducedMotion && "animate-pulse",
                )}
              />
            </div>
          </div>

          {/* Arcade Login Success Overlay */}
          <AnimatePresence>
            {loginSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 z-20 bg-[var(--surface)]/95 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 space-y-3"
              >
                <motion.div
                  initial={reducedMotion ? false : { scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 360, damping: 20 }}
                  className="w-16 h-16 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] shadow-sm flex items-center justify-center"
                >
                  <CheckCircle2
                    className="w-9 h-9 text-[#059669]"
                    strokeWidth={2.5}
                  />
                </motion.div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] font-mono font-bold text-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                  PLAYER READY
                </span>
                <h2 className="text-xl font-black text-[#090D16] dark:text-[#F8FAFC]">
                  Welcome Back, Player!
                </h2>
                <p className="text-xs font-mono font-bold text-[#1E293B] dark:text-[#CBD5E1]">
                  Loading your Quest Map &amp; XP...
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Console Body */}
          <div className="p-5 sm:p-6">
            {/* Sliding Mode Switch: Returning Player (Sign In) / New Player (Create Account) */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="relative grid grid-cols-2 p-1 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border)] mb-4"
            >
              {(
                [
                  { id: "signin", label: "Returning Player", sub: "Sign In" },
                  { id: "register", label: "New Player", sub: "Create Account" },
                ] as const
              ).map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setTab(item.id);
                      setError("");
                      setIsUnverified(false);
                      setRegistrationSuccess(false);
                    }}
                    className={cn(
                      "relative min-h-[48px] py-1.5 px-2.5 rounded-xl transition-colors cursor-pointer flex flex-col items-center justify-center leading-tight",
                      active
                        ? "text-white"
                        : "text-[#1E293B] dark:text-[#CBD5E1] hover:text-[#090D16] dark:hover:text-white",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="player-login-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-[#2563EB] border border-[#1D4ED8] shadow-[0_2px_0_0_#1E3A8A]"
                      />
                    )}
                    <span className="relative z-10 text-xs sm:text-[13px] font-black">
                      {item.label}
                    </span>
                    <span
                      className={cn(
                        "relative z-10 text-[10px] font-mono font-bold",
                        active
                          ? "text-[#DBEAFE]"
                          : "text-[#1E293B] dark:text-[#94A3B8]",
                      )}
                    >
                      {item.sub}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Registration Success Banner */}
            {registrationSuccess && (
              <div className="mb-4 p-3.5 bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#10B981] rounded-xl space-y-2">
                <p className="text-xs font-black text-[#047857] dark:text-[#6EE7B7] flex items-center gap-1.5">
                  <span>🎉</span>
                  <span>অ্যাকাউন্ট তৈরি হয়েছে!</span>
                </p>
                <p className="text-xs font-medium text-[#0F172A] dark:text-[#E2E8F0] leading-relaxed">
                  <strong>{registeredEmail}</strong> ঠিকানায় ভেরিফিকেশন লিঙ্ক
                  পাঠানো হয়েছে। দয়া করে ইনবক্স চেক করে ইমেইল ভেরিফাই করুন, তারপর
                  লগইন করুন।
                </p>
                <p className="text-[11px] font-bold text-[#92400E] dark:text-[#FCD34D] bg-[#FFFBEB] dark:bg-[#78350F]/45 border border-[#F59E0B]/70 rounded-lg px-2.5 py-1.5 leading-snug">
                  ⚠️ Check your Spam / Junk folder if you don&apos;t see the
                  verification email. (ইনবক্সে না পেলে Spam ফোল্ডার চেক করুন।)
                </p>
              </div>
            )}

            {/* Google Sign-In First */}
            <button
              type="button"
              onClick={() => {
                const params =
                  typeof window !== "undefined"
                    ? new URLSearchParams(window.location.search)
                    : null;
                const safeCallback = sanitizeRelativeCallbackUrl(
                  params?.get("callbackUrl"),
                  "/profile",
                );
                void signIn("google", { callbackUrl: safeCallback });
              }}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-[var(--surface)] hover:bg-[#F8FAFC] dark:hover:bg-[var(--surface-subtle)] text-[#090D16] dark:text-[#F8FAFC] border border-[#CBD5E1] dark:border-[#60A5FA]/50 shadow-sm hover:border-[#94A3B8] active:translate-y-[1px] font-bold text-sm cursor-pointer transition-all"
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

            {/* Email / Password Form with Smooth Mode Transition */}
            <form onSubmit={handleCredentials} className="space-y-3.5">
              <AnimatePresence initial={false}>
                {tab === "register" && (
                  <motion.div
                    key="name-field"
                    initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    <div className="relative pt-0.5">
                      <input
                        id="auth-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onFocus={() => setFieldFocused(true)}
                        onBlur={() => setFieldFocused(false)}
                        placeholder=" "
                        className="peer w-full h-12 pt-4 pb-1 px-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[#090D16] dark:text-[#F8FAFC] font-medium text-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/25 transition-all"
                      />
                      <label
                        htmlFor="auth-name"
                        className="pointer-events-none absolute left-3.5 top-2 text-[10px] font-mono font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#93C5FD] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-placeholder-shown:text-[#0F172A] dark:peer-placeholder-shown:text-[#CBD5E1] peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-[#1D4ED8]"
                      >
                        Full Name
                      </label>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <div className="relative">
                  <input
                    ref={emailInputRef}
                    id="auth-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFieldFocused(true)}
                    onBlur={() => {
                      setTouchedEmail(true);
                      setFieldFocused(false);
                    }}
                    required
                    placeholder=" "
                    className={cn(
                      "peer w-full h-12 pt-4 pb-1 px-3.5 rounded-xl border bg-[var(--surface-subtle)] text-[#090D16] dark:text-[#F8FAFC] font-medium text-sm focus:outline-none focus:ring-2 transition-all",
                      emailInvalid
                        ? "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/25"
                        : "border-[var(--border-strong)] focus:border-[#2563EB] focus:ring-[#2563EB]/25",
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
                  <p className="mt-1 text-[11px] font-semibold text-[#DC2626] dark:text-[#FCA5A5]">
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
                    onFocus={() => setFieldFocused(true)}
                    onBlur={() => setFieldFocused(false)}
                    onKeyUp={handleKeyEvent}
                    onKeyDown={handleKeyEvent}
                    required
                    placeholder=" "
                    className="peer w-full h-12 pt-4 pb-1 px-3.5 pr-11 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[#090D16] dark:text-[#F8FAFC] font-medium text-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/25 transition-all"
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

              {/* Friendly Error State */}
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
                  <p className="text-xs font-bold text-[#090D16] dark:text-[#F8FAFC] leading-snug">
                    📩 আপনার ইনবক্স বা <strong>Spam / Junk</strong> ফোল্ডার চেক
                    করুন, অথবা নতুন ভেরিফিকেশন লিঙ্ক পাঠান:
                  </p>
                  <p className="text-[11px] font-semibold text-[#92400E] dark:text-[#FCD34D]">
                    Check your Spam folder if you don&apos;t see the
                    verification email.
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

              {/* Primary Submit Button with Thick Pressed Edge */}
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white border border-[#1D4ED8] dark:border-[#60A5FA] shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none font-bold text-sm uppercase tracking-wider cursor-pointer transition-all"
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

            {/* Clear Secondary Button for Guest Mode */}
            <div className="mt-3.5 pt-3.5 border-t border-[var(--border)]">
              <Link
                href="/"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--surface-subtle)] hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A5F] text-[#090D16] dark:text-[#F8FAFC] border border-[var(--border-strong)] hover:border-[#2563EB] font-bold text-xs sm:text-sm transition-colors"
              >
                <span>Continue as guest (Chapters 1–2 are free)</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* ── 4 Small Icon Badges Under the Console ── */}
        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {[
            { icon: BookOpen, label: "12 Chapters", color: "text-[#10B981]" },
            { icon: Layers, label: "Flashcards", color: "text-[#F59E0B]" },
            { icon: ShieldAlert, label: "Traps Arena", color: "text-[#EF4444]" },
            { icon: Zap, label: "XP Progress", color: "text-[#2563EB]" },
          ].map((feat) => (
            <div
              key={feat.label}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-[var(--surface)]/90 border border-[var(--border)] text-[11px] font-bold text-[#090D16] dark:text-[#F8FAFC]"
            >
              <feat.icon className={cn("w-3.5 h-3.5 shrink-0", feat.color)} />
              <span className="truncate">{feat.label}</span>
            </div>
          ))}
        </div>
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
