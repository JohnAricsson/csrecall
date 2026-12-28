"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, CheckCircle2, ArrowLeft, ArrowRight, Loader2, X } from "lucide-react";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultEmail?: string;
}

export function ForgotPasswordModal({
  isOpen,
  onClose,
  defaultEmail = "",
}: ForgotPasswordModalProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error || "অনুরোধ সম্পন্ন করা যায়নি।");
      } else {
        setSubmittedEmail(email.trim());
        setSuccess(true);
      }
    } catch {
      setError("নেটওয়ার্ক ত্রুটি। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setSuccess(false);
    setError("");
    onClose();
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-password-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090D16]/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-md"
          >
            <div className="relative overflow-hidden bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.22)]">
              {/* Top Sky-Blue / Cyan Accent Bar */}
              <div
                className={`h-1.5 w-full bg-gradient-to-r ${
                  success
                    ? "from-[#10B981] via-[#06B6D4] to-[#2563EB]"
                    : "from-[#0284C7] via-[#2563EB] to-[#06B6D4]"
                }`}
              />

              <div className="p-6 sm:p-7 space-y-5">
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center shrink-0">
                      <Mail
                        className="w-5 h-5 text-[#0284C7]"
                        strokeWidth={2.25}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3
                        id="forgot-password-title"
                        className="font-extrabold text-xl text-[var(--ink-heading)] leading-snug tracking-tight"
                      >
                        পাসওয়ার্ড রিসেট
                      </h3>
                      <p className="text-xs font-medium text-[var(--ink-muted)] mt-0.5 leading-snug">
                        আপনার ইমেইলে একটি নিরাপদ রিসেট লিংক পাঠানো হবে
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close modal"
                    className="w-8 h-8 rounded-lg border border-transparent hover:border-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-white/10 flex items-center justify-center text-[#475569] hover:text-[#090D16] transition-colors shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {success ? (
                  /* Mint / Emerald Confirmation State */
                  <div className="space-y-5">
                    <div className="p-4 sm:p-5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-start gap-3">
                      <CheckCircle2
                        className="w-5 h-5 text-[#059669] shrink-0 mt-0.5"
                        strokeWidth={2.5}
                      />
                      <div className="space-y-1.5 min-w-0">
                        <p className="font-extrabold text-sm sm:text-base text-[#065F46]">
                          ইমেইল চেক করুন!
                        </p>
                        <p className="text-xs sm:text-sm font-medium text-[#0F172A] leading-relaxed break-words">
                          <span className="font-bold text-[#090D16] underline underline-offset-2 break-all">
                            {submittedEmail}
                          </span>{" "}
                          ঠিকানায় একটি পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।
                          লিংকটির মেয়াদ ১ ঘণ্টা।
                        </p>
                        <p className="text-xs font-semibold text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-2.5 py-1.5 leading-relaxed">
                          ইনবক্সে না পেলে Spam / Junk ফোল্ডার চেক করুন। (Check
                          your Spam folder if you don&apos;t see it.)
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleClose}
                      className="min-h-[46px] w-full px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 shrink-0" />
                      <span>লগইন-এ ফিরে যান</span>
                    </button>
                  </div>
                ) : (
                  /* Email Form */
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="forgot-password-email"
                        className="block text-xs font-bold text-[var(--ink-heading)] uppercase tracking-wider"
                      >
                        আপনার অ্যাকাউন্ট ইমেইল
                      </label>
                      <input
                        id="forgot-password-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        className="min-h-[46px] w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[var(--border)] bg-white dark:bg-[var(--surface-muted)] text-[#0F172A] dark:text-[var(--ink-body)] font-medium text-sm placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] transition-colors"
                      />
                    </div>

                    {error && (
                      <div className="px-3.5 py-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-[#9F1239] text-xs sm:text-sm font-semibold leading-relaxed">
                        {error}
                      </div>
                    )}

                    <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleClose}
                        className="min-h-[44px] sm:flex-1 px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] dark:bg-[var(--surface-muted)] border border-[#CBD5E1] dark:border-[var(--border)] text-[#1E293B] dark:text-[var(--ink-body)] font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>বাতিল</span>
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="min-h-[44px] sm:flex-[1.4] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-bold text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>পাঠানো হচ্ছে…</span>
                          </>
                        ) : (
                          <>
                            <span>রিসেট লিংক পাঠান</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
