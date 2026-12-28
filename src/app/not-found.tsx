import Link from "next/link";
import { Compass, ArrowLeft, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="relative overflow-hidden bg-[var(--surface)] border border-[#CBD5E1] dark:border-[var(--border)] rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.10)] max-w-md w-full mx-auto">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#0284C7] via-[#2563EB] to-[#06B6D4]" />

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
            <span className="inline-flex items-center px-2.5 py-1 rounded-full border font-mono text-[11px] font-bold tracking-wider uppercase bg-[#E0F2FE] border-[#BAE6FD] text-[#0369A1]">
              CSRECALL • 404 NOT FOUND
            </span>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center shrink-0 mt-0.5">
              <Compass className="w-6 h-6 text-[#0284C7]" strokeWidth={2.25} />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--ink-heading)] leading-snug tracking-tight">
                পেইজটি খুঁজে পাওয়া যায়নি
              </h1>
              <p className="text-xs sm:text-sm font-medium text-[var(--ink-muted)] mt-1 leading-relaxed">
                The page or chapter you&apos;re looking for doesn&apos;t exist
                or may have moved.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <Link
              href="/"
              className="min-h-[46px] w-full px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[2px] active:shadow-none transition-all inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>হোমে ফিরে যান (Back to Home)</span>
            </Link>
            <Link
              href="/chapter/chapter-1"
              className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F7FF] dark:bg-[var(--surface-muted)] border border-[#CBD5E1] dark:border-[var(--border)] text-[#1D4ED8] dark:text-[#60A5FA] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Browse Free Chapters 1–2</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
