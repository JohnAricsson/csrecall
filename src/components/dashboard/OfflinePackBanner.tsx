import { MessageCircle } from "lucide-react";

const WHATSAPP_BUSINESS_NUMBER = "8801618620213";
const WHATSAPP_MESSAGE =
  "হ্যালো! আমি ২০০ টাকার ২টি PDF প্যাক (CSRecall Interview Vault — ৫০০ ইন্টারভিউ + ফুল CS Recall অফলাইন গাইড) নিতে চাই।";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export function OfflinePackBanner() {
  return (
    <div
      role="region"
      aria-label="Offline PDF Pack Offer"
      className="w-full mt-4 mb-5"
    >
      <div className="relative overflow-hidden bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3.5">
        {/* Subtle amber-to-emerald top strip */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#F59E0B] via-[#10B981] to-[#2563EB]" />

        {/* Left: Offer copy */}
        <div className="flex flex-col items-start gap-1.5 min-w-0 pt-0.5">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#F59E0B] text-[#090D16] border border-[#090D16] text-[10px] sm:text-[11px] font-mono font-black tracking-wide">
            Offline Pack • মাত্র ৳200
          </span>

          <h2 className="text-sm sm:text-base lg:text-[17px] font-black text-[var(--ink-heading)] leading-snug tracking-tight">
            মাত্র ২০০ টাকায় ২টি PDF প্যাক — ৫০০ ইন্টারভিউ + ফুল CS Recall অফলাইন
            গাইড
          </h2>

          <p className="text-xs sm:text-[13px] font-medium text-[var(--ink-muted)] leading-relaxed max-w-2xl">
            সবকিছু অফলাইনে পড়ার মতো কমপ্লিট প্যাক: ৫৩-পেজ স্টার-রেটেড ইন্টারভিউ
            গাইড ও ফুল CS Recall হ্যান্ডবুক একসাথে।
          </p>
        </div>

        {/* Right: WhatsApp CTA + partner credit */}
        <div className="flex flex-col items-stretch md:items-center shrink-0 gap-1">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-[#090D16] border border-[#090D16] font-black text-xs sm:text-sm shadow-[0_3px_0_0_#090D16] hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap cursor-pointer"
          >
            <MessageCircle
              className="w-4 h-4 text-[#090D16] shrink-0"
              strokeWidth={2.5}
            />
            <span>WhatsApp Inbox →</span>
          </a>

          <p className="text-[10px] sm:text-[11px] font-semibold text-[var(--ink-muted)] text-center">
            In partnership with Barqix Academy
          </p>
        </div>
      </div>
    </div>
  );
}
