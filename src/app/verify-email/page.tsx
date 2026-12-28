"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  MailCheck,
  Send,
  Loader2,
} from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const isMissingParams = !token || !email;
  const [status, setStatus] = useState<
    "verifying" | "success" | "alreadyVerified" | "error"
  >(isMissingParams ? "error" : "verifying");
  const [errorMessage, setErrorMessage] = useState(
    isMissingParams ? "ভেরিফিকেশন লিংকটি অসম্পূর্ণ বা অবৈধ।" : "",
  );
  const [resendEmail, setResendEmail] = useState(email);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendMsg, setResendMsg] = useState("");

  useEffect(() => {
    if (!token || !email) {
      return;
    }

    let isMounted = true;

    async function verify() {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, email }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          alreadyVerified?: boolean;
          error?: string;
          message?: string;
        };

        if (!isMounted) return;

        if (res.ok) {
          if (data.alreadyVerified) {
            setStatus("alreadyVerified");
          } else {
            setStatus("success");
          }
        } else {
          setStatus("error");
          setErrorMessage(
            data.error || "ভেরিফিকেশন ব্যর্থ হয়েছে বা লিংকের মেয়াদ শেষ।",
          );
        }
      } catch {
        if (!isMounted) return;
        setStatus("error");
        setErrorMessage(
          "সার্ভারে যোগাযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
        );
      }
    }

    void verify();

    return () => {
      isMounted = false;
    };
  }, [token, email]);

  async function handleResend(e: React.FormEvent) {
    e.preventDefault();
    if (!resendEmail.trim()) return;

    setResendLoading(true);
    setResendMsg("");
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resendEmail.trim() }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        alreadyVerified?: boolean;
        error?: string;
        message?: string;
      };

      if (res.ok) {
        setResendSuccess(true);
        setResendMsg(
          data.alreadyVerified
            ? "আপনার অ্যাকাউন্ট ইতোমধ্যে ভেরিফাইড! আপনি সরাসরি লগইন করতে পারেন।"
            : "নতুন ভেরিফিকেশন লিংক পাঠানো হয়েছে! অনুগ্রহ করে আপনার ইনবক্স বা Spam ফোল্ডার চেক করুন।",
        );
      } else {
        setResendMsg(data.error || "লিংক পাঠাতে ব্যর্থ হয়েছে।");
      }
    } catch {
      setResendMsg("সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setResendLoading(false);
    }
  }

  const isVerifiedState = status === "success" || status === "alreadyVerified";

  const topRailClass = isVerifiedState
    ? "from-[#10B981] via-[#06B6D4] to-[#2563EB]"
    : status === "error"
      ? "from-[#EF4444] via-[#F59E0B] to-[#0284C7]"
      : "from-[#0284C7] via-[#2563EB] to-[#06B6D4]";

  const badgeLabel = isVerifiedState
    ? "CSRECALL • EMAIL VERIFIED"
    : status === "error"
      ? "CSRECALL • VERIFICATION ISSUE"
      : "CSRECALL • VERIFYING EMAIL";

  const badgeStyle = isVerifiedState
    ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
    : status === "error"
      ? "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]"
      : "bg-[#E0F2FE] border-[#BAE6FD] text-[#0369A1]";

  return (
    <div className="relative overflow-hidden bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.10)] max-w-md w-full mx-auto">
      {/* Top Sky-Blue / Cyan Accent Bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${topRailClass}`} />

      <div className="p-6 sm:p-8 space-y-6">
        {/* Brand Emblem & Status Badge */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-8 h-8 rounded-xl bg-white border border-[#CBD5E1] flex items-center justify-center shadow-xs shrink-0 overflow-hidden p-0.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.svg"
              alt="CSRecall"
              width={28}
              height={28}
              className="w-full h-full object-contain"
            />
          </div>
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full border font-mono text-[11px] font-bold tracking-wider uppercase ${badgeStyle}`}
          >
            {badgeLabel}
          </span>
        </div>

        {/* Loading State */}
        {status === "verifying" && (
          <div className="text-center py-8 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center">
              <Loader2
                className="w-7 h-7 animate-spin text-[#0284C7]"
                strokeWidth={2.5}
              />
            </div>
            <div className="space-y-1">
              <h1 className="text-xl font-extrabold text-[var(--ink-heading)]">
                ইমেইল যাচাই করা হচ্ছে…
              </h1>
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                Verifying your account link, please wait a moment.
              </p>
            </div>
          </div>
        )}

        {/* Success & Already Verified States */}
        {isVerifiedState && (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center shrink-0">
                <CheckCircle2
                  className="w-6 h-6 text-[#059669]"
                  strokeWidth={2.5}
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--ink-heading)] leading-snug tracking-tight">
                  {status === "alreadyVerified"
                    ? "ইতোমধ্যে ভেরিফাইড!"
                    : "ইমেইল ভেরিফিকেশন সফল!"}
                </h1>
              </div>
            </div>

            <div className="p-4 bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl space-y-2">
              <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
                আপনার ইমেইল সফলভাবে নিশ্চিত হয়েছে। এখন আপনার অ্যাকাউন্ট দিয়ে
                লগইন করুন।
              </p>
              <p className="text-xs font-medium text-[#1E293B] leading-relaxed">
                লগইন করলেই CSRecall-এর সব ১২টি CSE অধ্যায়, ফ্ল্যাশকার্ড ও
                ইন্টারভিউ ট্র্যাপস ১০০% ফ্রিতে অ্যাক্সেস করতে পারবেন।
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/login")}
              className="min-h-[48px] w-full px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>লগইন করুন (Sign In)</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            </button>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#1E293B] dark:text-[var(--ink-muted)]">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 py-1.5 hover:text-[#1D4ED8] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </Link>
              <Link
                href="/chapter/chapter-1"
                className="inline-flex items-center gap-1.5 py-1.5 text-[#1D4ED8] hover:underline underline-offset-4"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Browse Free Chapters 1–2</span>
              </Link>
            </div>
          </div>
        )}

        {/* Error & Resend State */}
        {status === "error" && (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] flex items-center justify-center shrink-0">
                <AlertTriangle
                  className="w-6 h-6 text-[#E11D48]"
                  strokeWidth={2.5}
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--ink-heading)] leading-snug tracking-tight">
                  ভেরিফিকেশন ব্যর্থ
                </h1>
              </div>
            </div>

            <div className="p-4 bg-[#FFF1F2] border border-[#FECDD3] rounded-xl text-sm font-semibold text-[#9F1239] leading-relaxed break-words">
              {errorMessage}
            </div>

            {/* Resend Verification Form */}
            <div className="bg-[#F8FAFC] dark:bg-[var(--surface-muted)] border border-[#CBD5E1] dark:border-[var(--border)] rounded-xl p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-heading)] flex items-center gap-1.5">
                <MailCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>নতুন ভেরিফিকেশন লিংক চান?</span>
              </p>

              <p className="text-xs font-semibold text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3 py-2 leading-relaxed">
                Check your Spam / Junk folder if you don&apos;t see the
                verification email. (ইনবক্সে না পেলে Spam ফোল্ডার চেক করুন।)
              </p>

              <form onSubmit={handleResend} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  placeholder="আপনার ইমেইল লিখুন (you@example.com)"
                  className="min-h-[44px] w-full px-3.5 py-2.5 bg-white dark:bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] rounded-xl text-sm font-medium text-[#0F172A] dark:text-[var(--ink-body)] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                />
                <button
                  type="submit"
                  disabled={resendLoading}
                  className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-bold text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {resendLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>পাঠানো হচ্ছে…</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>নতুন লিংক পাঠান (Resend Link)</span>
                    </>
                  )}
                </button>
              </form>

              {resendMsg && (
                <p
                  className={`text-xs font-semibold p-3 rounded-lg border leading-relaxed ${
                    resendSuccess
                      ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
                      : "bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]"
                  }`}
                >
                  {resendMsg}
                </p>
              )}
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#1E293B] dark:text-[var(--ink-muted)]">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 py-1.5 hover:text-[#1D4ED8] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 py-1.5 text-[#1D4ED8] hover:underline underline-offset-4"
              >
                <span>Sign In →</span>
              </Link>
              <Link
                href="/chapter/chapter-1"
                className="inline-flex items-center gap-1.5 py-1.5 text-[#1D4ED8] hover:underline underline-offset-4"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Browse Free Chapters 1–2</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-10 sm:py-14">
      <Suspense
        fallback={
          <div className="relative overflow-hidden bg-[var(--surface)] border border-[#CBD5E1] rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.10)] max-w-md w-full mx-auto">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#0284C7] via-[#2563EB] to-[#06B6D4]" />
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-[#1E293B]">
                লোড হচ্ছে… (Loading…)
              </p>
            </div>
          </div>
        }
      >
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
