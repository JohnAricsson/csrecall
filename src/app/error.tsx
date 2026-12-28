"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, AlertTriangle, ArrowLeft } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Next.js App Router global error boundary.
 * Must be a Client Component — `reset` is a client-side callback.
 */
export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("[CSRecall] Global error:", error);
  }, [error]);

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="relative overflow-hidden bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.10)] max-w-md w-full mx-auto">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#EF4444] via-[#F59E0B] to-[#0284C7]" />

        <div className="p-6 sm:p-8 space-y-6">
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
            <span className="inline-flex items-center px-2.5 py-1 rounded-full border font-mono text-[11px] font-bold tracking-wider uppercase bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]">
              CSRECALL • UNEXPECTED ERROR
            </span>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle
                className="w-6 h-6 text-[#E11D48]"
                strokeWidth={2.5}
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--ink-heading)] leading-snug tracking-tight">
                কিছু একটা সমস্যা হয়েছে
              </h1>
              <p className="text-xs sm:text-sm font-medium text-[var(--ink-muted)] mt-1 leading-relaxed">
                Something went wrong while loading this page. Your progress and
                XP are safe — try reloading below.
              </p>
            </div>
          </div>

          {process.env.NODE_ENV === "development" && error.message && (
            <pre className="p-3.5 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239] text-xs text-left overflow-auto max-h-40">
              {error.message}
            </pre>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={reset}
              className="min-h-[46px] flex-1 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" strokeWidth={2.5} />
              <span>আবার চেষ্টা করুন (Retry)</span>
            </button>
            <Link
              href="/"
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] dark:bg-[var(--surface-muted)] border border-[#CBD5E1] dark:border-[var(--border)] text-[#1E293B] dark:text-[var(--ink-body)] font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
