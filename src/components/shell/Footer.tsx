"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp, MessageCircle, ExternalLink } from "lucide-react";

const WHATSAPP_BUSINESS_NUMBER = "8801618620213";
const WHATSAPP_MESSAGE =
  "হ্যালো! আমি ২০০ টাকার ২টি PDF প্যাক (CSRecall Interview Vault — ৫০০ ইন্টারভিউ + ফুল CS Recall অফলাইন গাইড) নিতে চাই।";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

const QUICK_LINKS = [
  { label: "Quest Map", href: "/#quest-map" },
  { label: "Chapter 1 (Free)", href: "/chapter/chapter-1" },
  { label: "Algorithm Race", href: "/#algorithm-race" },
  { label: "Daily Warmup", href: "/#daily-warmup" },
  { label: "Binary Lab", href: "/#daily-warmup" },
  { label: "Sign In", href: "/login" },
];

const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com/JohnAricsson" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/johnaricsson1/" },
  { label: "Portfolio", href: "https://johnaricsson.vercel.app/" },
];

export function Footer() {
  return (
    <footer className="w-full mt-14 bg-[#0B1B36] text-[#F8FAFC] border-t-[3px] border-[#090D16]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
        {/* Multi-column Top Band */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-white/15">
          {/* Column 1: Brand + Socials */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white border-2 border-[#090D16] shadow-[2px_2px_0px_0px_#090D16] flex items-center justify-center shrink-0 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo.svg"
                  alt="CSRecall"
                  width={40}
                  height={40}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-black text-xl tracking-tight text-white">
                CS<span className="text-[#67E8F9]">RECALL</span>
              </span>
            </div>

            <p className="text-[#CBD5E1] text-sm leading-relaxed max-w-sm">
              Interactive CSE Learning Platform — সেমিস্টার পড়াশোনা, ভিজ্যুয়াল
              প্র্যাকটিস ও টেকনিক্যাল ইন্টারভিউ প্রস্তুতির কমপ্লিট ওয়ার্কস্পেস।
            </p>

            {/* Social Buttons with Hover Lift */}
            <nav aria-label="Creator links" className="flex flex-wrap gap-2 pt-1">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-[#2563EB] text-white border border-white/15 hover:border-[#60A5FA] font-bold text-xs transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="w-3 h-3 opacity-75" />
                </a>
              ))}
            </nav>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-mono font-black uppercase tracking-widest text-[#F59E0B]">
              Quick Links
            </h3>
            <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm font-semibold text-[#E2E8F0] hover:text-[#67E8F9] transition-colors inline-flex items-center gap-1.5"
                  >
                    <span className="text-[#2563EB]">›</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Prominent Offline Pack Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#13294B] border-2 border-[#090D16] shadow-[4px_4px_0px_0px_#090D16] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#F59E0B] text-[#090D16] border border-[#090D16] text-[11px] font-mono font-black">
                  Offline Pack • মাত্র ৳200
                </span>
                <span className="text-[11px] font-semibold text-[#CBD5E1]">
                  In partnership with Barqix Academy
                </span>
              </div>

              <h3 className="text-sm sm:text-base font-black text-white leading-snug">
                মাত্র ২০০ টাকায় ২টি PDF প্যাক — ৫০০ ইন্টারভিউ + ফুল CS Recall
                অফলাইন গাইড
              </h3>

              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                সবকিছু অফলাইনে পড়ার মতো কমপ্লিট প্যাক: ৫৩-পেজ স্টার-রেটেড
                ইন্টারভিউ গাইড ও ফুল CS Recall হ্যান্ডবুক একসাথে।
              </p>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-[#090D16] border-2 border-[#090D16] font-black text-xs sm:text-sm shadow-[0_3px_0_0_#090D16] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                <span>WhatsApp Inbox →</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Back-to-Top Bar */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#CBD5E1]">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-3 text-center sm:text-left">
            <p className="font-semibold text-white">
              © 2026 CSRecall. All rights reserved.
            </p>
            <span className="hidden sm:inline opacity-40">•</span>
            <p>Built for Bangladeshi CSE Students &amp; Fresh Graduates</p>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-[#F59E0B] text-white hover:text-[#090D16] border border-white/15 font-mono font-bold text-xs transition-colors cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span>Back to Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
