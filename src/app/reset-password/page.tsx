"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Loader2,
} from "lucide-react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const isInvalidLink = !token.trim() || !email.trim();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (isInvalidLink) {
      setError("লিংকটি সঠিক নয় বা মেয়াদোত্তীর্ণ।");
      return;
    }

    if (newPassword.length < 8) {
      setError("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("উভয় পাসওয়ার্ড মিলছে না।");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, email, newPassword }),
      });

      const data = (await res.json()) as { error?: string; message?: string };

      if (!res.ok) {
        setError(data.error || "পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।");
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      }
    } catch {
      setError("কোনো সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  const topRailClass = success
    ? "from-[#10B981] via-[#06B6D4] to-[#2563EB]"
    : isInvalidLink
      ? "from-[#EF4444] via-[#F59E0B] to-[#0284C7]"
      : "from-[#0284C7] via-[#2563EB] to-[#06B6D4]";

  const badgeLabel = success
    ? "CSRECALL • PASSWORD UPDATED"
    : isInvalidLink
      ? "CSRECALL • INVALID LINK"
      : "CSRECALL • PASSWORD RESET";

  const badgeStyle = success
    ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
    : isInvalidLink
      ? "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]"
      : "bg-[#E0F2FE] border-[#BAE6FD] text-[#0369A1]";

  return (
    <div className="relative overflow-hidden bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.10)] max-w-md w-full mx-auto">
      {/* Top Sky-Blue / Cyan Accent Bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${topRailClass}`} />

      <div className="p-6 sm:p-8 space-y-6">
        {/* Brand Emblem & Status Badge */}
        <div className="space-y-4">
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

          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center shrink-0 mt-0.5">
              <KeyRound className="w-5 h-5 text-[#0284C7]" strokeWidth={2.25} />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--ink-heading)] leading-snug tracking-tight">
                নতুন পাসওয়ার্ড দিন
              </h1>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] font-medium mt-1 leading-relaxed">
                আপনার অ্যাকাউন্টের জন্য একটি শক্তিশালী নতুন পাসওয়ার্ড তৈরি
                করুন।
              </p>
            </div>
          </div>

          {email && (
            <div className="text-xs font-medium text-[#1E293B] bg-[#F0F7FF] border border-[#BFD7EA] rounded-xl px-3.5 py-2 truncate">
              Target Account:{" "}
              <span className="font-bold text-[#090D16]">{email}</span>
            </div>
          )}
        </div>

        {/* Invalid / Expired Link Banner */}
        {isInvalidLink && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] space-y-2">
              <div className="flex items-center gap-2 text-[#9F1239] font-bold text-sm">
                <AlertTriangle className="w-5 h-5 shrink-0 text-[#E11D48]" />
                <span>লিংকটি সঠিক নয় বা মেয়াদোত্তীর্ণ।</span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-[#1E293B] leading-relaxed">
                Please request a new password reset link from the sign-in page
                (reset links remain valid for 1 hour).
              </p>
            </div>

            <Link
              href="/login"
              className="min-h-[46px] w-full px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2"
            >
              <span>নতুন লিংক অনুরোধ করুন (Sign In)</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        )}

        {/* Success State */}
        {success ? (
          <div className="space-y-5">
            <div className="p-4 sm:p-5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-2">
              <div className="flex items-center gap-2.5 font-extrabold text-base text-[#065F46]">
                <CheckCircle2
                  className="w-5 h-5 text-[#059669] shrink-0"
                  strokeWidth={2.5}
                />
                <span>পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!</span>
              </div>
              <p className="text-[#0F172A] text-xs sm:text-sm font-medium leading-relaxed">
                ২ সেকেন্ডের মধ্যে লগইন পেজে নিয়ে যাওয়া হচ্ছে…
              </p>
            </div>

            <Link
              href="/login"
              className="min-h-[46px] w-full px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2"
            >
              <span>সরাসরি লগইন করুন (Sign In)</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        ) : (
          /* New Password Form */
          !isInvalidLink && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="reset-new-password"
                  className="block text-xs font-bold text-[var(--ink-heading)] uppercase tracking-wider"
                >
                  নতুন পাসওয়ার্ড
                </label>
                <div className="relative">
                  <input
                    id="reset-new-password"
                    type={showPw ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Min. 8 characters • কমপক্ষে ৮ অক্ষর"
                    className="min-h-[46px] w-full px-3.5 py-2.5 pr-11 rounded-xl border border-[#CBD5E1] dark:border-[var(--border)] bg-white dark:bg-[var(--surface-muted)] text-[#0F172A] dark:text-[var(--ink-body)] font-medium text-sm placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#090D16] p-1 cursor-pointer"
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-bold text-[var(--ink-heading)] uppercase tracking-wider"
                >
                  নিশ্চিত করুন
                </label>
                <div className="relative">
                  <input
                    id="reset-confirm-password"
                    type={showConfirmPw ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Re-enter password • পুনরায় লিখুন"
                    className="min-h-[46px] w-full px-3.5 py-2.5 pr-11 rounded-xl border border-[#CBD5E1] dark:border-[var(--border)] bg-white dark:bg-[var(--surface-muted)] text-[#0F172A] dark:text-[var(--ink-body)] font-medium text-sm placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#090D16] p-1 cursor-pointer"
                    aria-label={
                      showConfirmPw
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPw ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="px-3.5 py-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-[#9F1239] text-xs sm:text-sm font-semibold leading-relaxed">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="min-h-[48px] w-full px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-bold text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>আপডেট হচ্ছে…</span>
                  </>
                ) : (
                  <>
                    <span>পাসওয়ার্ড আপডেট করুন</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </>
                )}
              </button>
            </form>
          )
        )}

        <div className="pt-3 border-t border-[#E2E8F0] dark:border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#1E293B] dark:text-[var(--ink-muted)]">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 py-1 hover:text-[#1D4ED8] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>লগইন-এ ফিরে যান</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 py-1 text-[#1D4ED8] hover:underline underline-offset-4"
          >
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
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
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
