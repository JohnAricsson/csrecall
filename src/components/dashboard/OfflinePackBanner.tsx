import { MessageCircle } from "lucide-react";
import { WHATSAPP_OFFLINE_PACK_URL } from "@/lib/constants";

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
            Optional Offline PDF • মাত্র ৳200
          </span>

          <h2 className="text-sm sm:text-base lg:text-[17px] font-black text-[var(--ink-heading)] leading-snug tracking-tight">
            মাত্র ২০০ টাকায় অপশনাল ২টি PDF প্যাক — ৫০০ ইন্টারভিউ প্রশ্ন + CS
            Recall Visual Ebook (অধ্যায় ১–১২)
          </h2>

          <p className="text-xs sm:text-[13px] font-medium text-[var(--ink-muted)] leading-relaxed max-w-2xl">
            ওয়েবসাইটে সব ১২টি অধ্যায় ১০০% ফ্রি — তবে ইন্টারনেট ছাড়াই প্রিন্ট
            বা অফলাইনে পড়ার জন্য অপশনাল ২টি PDF (৫৩-পেজ ইন্টারভিউ গাইড ও ১২
            অধ্যায়ের ভিজ্যুয়াল হ্যান্ডবুক)।
          </p>
        </div>

        {/* Right: WhatsApp CTA + partner credit */}
        <div className="flex flex-col items-stretch md:items-center shrink-0 gap-1">
          <a
            href={WHATSAPP_OFFLINE_PACK_URL}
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
