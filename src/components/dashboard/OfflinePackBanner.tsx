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
      className="w-full max-w-5xl mx-auto mt-3 mb-4 sm:mt-4 sm:mb-5"
    >
      <div className="bg-[#2A0A0E]/95 border-[3px] border-black ring-1 ring-inset ring-[#FFD400]/25 shadow-[4px_4px_0px_0px_#000] sm:shadow-[5px_5px_0px_0px_#000] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 backdrop-blur-xs">
        {/* Left: Offer copy */}
        <div className="flex flex-col items-start gap-2 min-w-0">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[#FFD400] text-black border-2 border-black text-[11px] sm:text-xs font-black tracking-wide shadow-[2px_2px_0px_0px_#000]">
            Offline Pack • মাত্র ৳200
          </span>

          <h2 className="text-base sm:text-lg lg:text-xl font-black text-[#FFF8E7] leading-snug tracking-tight">
            মাত্র ২০০ টাকায় ২টি PDF প্যাক — ৫০০ টি ইন্টারভিউ প্রশ্নব্যাংক + ফুল
            CS Recall অফলাইন গাইড
          </h2>

          <p className="text-xs sm:text-sm font-medium text-[#E8D8D8] leading-relaxed max-w-2xl">
            সবকিছু অফলাইনে পড়ার মতো কমপ্লিট প্যাক: ৫৩-পেজ স্টার-রেটেড ৫০০ টি
            ইন্টারভিউ প্রশ্নব্যাংক ও ২০০ পেজের ফুল CS Recall হ্যান্ডবুক একসাথে।
          </p>
        </div>

        {/* Right: WhatsApp CTA + partner credit */}
        <div className="flex flex-col items-stretch md:items-center shrink-0 gap-1.5">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-black border-[3px] border-black font-black text-sm sm:text-base shadow-[3px_3px_0px_0px_#000] hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap cursor-pointer"
          >
            <MessageCircle
              className="w-4 h-4 sm:w-5 sm:h-5 text-black shrink-0"
              strokeWidth={2.5}
            />
            <span>WhatsApp Inbox →</span>
          </a>

          <p className="text-[11px] font-semibold text-[#C9B5B5] text-center">
            In partnership with Barqix Academy
          </p>
        </div>
      </div>
    </div>
  );
}
