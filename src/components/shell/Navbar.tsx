"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { LogIn, User, Flame, Search, Sun, Moon } from "lucide-react";
import { useSession } from "next-auth/react";
import { useGameStore } from "@/stores/gameStore";
import { getLevelInfo } from "@/lib/gameConstants";
import { useTheme } from "./ThemeProvider";
import type { SearchEntry } from "./CommandPalette";
import { cn } from "@/lib/utils";

const CommandPalette = dynamic(
  () => import("./CommandPalette").then((m) => m.CommandPalette),
  { ssr: false },
);

interface NavbarProps {
  searchIndex?: SearchEntry[];
}

export function Navbar({ searchIndex = [] }: NavbarProps) {
  const { data: session, status } = useSession();
  const xp = useGameStore((s) => s.xp);
  const streakDays = useGameStore((s) => s.streakDays);
  const levelInfo = getLevelInfo(xp);
  const { theme, toggleTheme } = useTheme();

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const next = window.scrollY > 20;
        setScrolled((prev) => (prev === next ? prev : next));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Warm the lazy CommandPalette chunk during browser idle time so Ctrl+K opens instantly
  useEffect(() => {
    if (searchIndex.length === 0) return;
    const warm = () => {
      void import("./CommandPalette");
    };
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warm, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(warm, 1200);
    return () => clearTimeout(t);
  }, [searchIndex.length]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-200",
          scrolled ? "py-1.5" : "py-2.5 sm:py-3",
        )}
      >
        <div className="max-w-[1400px] mx-auto px-3.5 sm:px-6 lg:px-8">
          <div
            className={cn(
              "bg-[var(--surface-elevated)] backdrop-blur-md border border-[var(--border)] rounded-2xl w-full flex items-center justify-between gap-2 transition-all duration-200",
              scrolled
                ? "px-3 py-1.5 sm:px-5 sm:py-2 shadow-[var(--shadow-card)]"
                : "px-3.5 py-2 sm:px-6 sm:py-2.5 shadow-[var(--shadow-card)]",
            )}
          >
            {/* Brand Logo */}
            <Link
              href="/"
              className="flex items-center gap-2.5 font-black text-sm sm:text-lg text-[var(--ink-heading)] hover:text-[#2563EB] transition-colors cursor-pointer group shrink-0"
            >
              <div
                className={cn(
                  "rounded-xl bg-white border border-[#090D16] dark:border-[#60A5FA] flex items-center justify-center shadow-[0_2px_0_0_#090D16] group-hover:scale-105 transition-all shrink-0 overflow-hidden",
                  scrolled
                    ? "w-8 h-8 sm:w-9 sm:h-9"
                    : "w-9 h-9 sm:w-10 sm:h-10",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo.png"
                  alt="CSRecall"
                  width={40}
                  height={40}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="tracking-tight text-base sm:text-xl font-black text-[var(--ink-heading)]">
                  CS
                  <span className="text-[#2563EB] dark:text-[#60A5FA]">
                    RECALL
                  </span>
                </span>
                <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] border border-[var(--border)] text-[#2563EB] dark:text-[#67E8F9] text-[10px] font-mono font-bold uppercase tracking-wider">
                  CSE LAB
                </span>
              </div>
            </Link>

            {/* Right controls: Quick Search + Theme Toggle + Player Vitals / Auth */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Ctrl/Cmd+K Search Trigger */}
              {searchIndex.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search chapters and topics (Ctrl+K)"
                  className="inline-flex items-center gap-2 h-9 px-2.5 sm:px-3 rounded-xl bg-[var(--surface-subtle)] hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A5F] border border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink-heading)] text-xs font-medium transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#67E8F9]" />
                  <span className="hidden md:inline">Search...</span>
                  <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[10px] font-mono font-bold">
                    ⌘K
                  </kbd>
                </button>
              )}

              {/* Light / Dark Mode Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === "dark"
                    ? "Switch to light mode"
                    : "Switch to dark mode"
                }
                className="w-9 h-9 rounded-xl bg-[var(--surface-subtle)] hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A5F] border border-[var(--border)] flex items-center justify-center text-[var(--ink-heading)] transition-colors cursor-pointer"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-[#F59E0B]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#2563EB]" />
                )}
              </button>

              {/* Auth / Player Vitals */}
              {status === "loading" ? (
                <div className="w-20 sm:w-28 h-9 bg-[var(--surface-subtle)] animate-pulse rounded-xl border border-[var(--border)] shrink-0" />
              ) : session?.user ? (
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {streakDays > 0 && (
                    <div className="px-2 py-1 text-[11px] font-black h-9 flex items-center shrink-0 border border-[#F59E0B] rounded-xl bg-[#FFFBEB] dark:bg-[#78350F]/40 text-[#090D16] dark:text-[#FCD34D] gap-1 max-[400px]:hidden">
                      <Flame className="w-3.5 h-3.5 text-[#EF4444] fill-[#EF4444] shrink-0" />
                      <span>{streakDays}d</span>
                    </div>
                  )}

                  {/* Compact XP Pill with Mini Level Progress Bar */}
                  <div
                    title={`${levelInfo.title} — ${levelInfo.xpToNext > 0 ? `${levelInfo.xpToNext} XP to next level` : "Max Level"}`}
                    className="px-2.5 py-1 text-[11px] sm:text-xs font-black h-9 flex items-center shrink-0 border border-[#090D16] rounded-xl bg-[#F59E0B] text-[#090D16] shadow-[0_2px_0_0_#090D16] gap-2"
                  >
                    <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-wide">
                      LV.{levelInfo.level}
                    </span>
                    <span className="font-mono">⚡ {xp}</span>
                    <span className="hidden lg:inline-block w-12 h-1.5 rounded-full bg-[#090D16]/20 overflow-hidden">
                      <span
                        className="block h-full bg-[#090D16] rounded-full transition-all duration-300"
                        style={{ width: `${levelInfo.progressPercent}%` }}
                      />
                    </span>
                  </div>

                  <Link
                    href="/profile"
                    className="px-2.5 py-1 text-xs font-bold h-9 flex items-center shrink-0 border border-[var(--border)] rounded-xl max-w-[96px] sm:max-w-none truncate bg-[var(--surface-subtle)] hover:border-[#2563EB] text-[var(--ink-heading)] gap-1.5 cursor-pointer transition-colors"
                  >
                    <div className="w-5 h-5 rounded-full bg-[#10B981]/20 border border-[#10B981] flex items-center justify-center shrink-0">
                      <User className="w-3 h-3 text-[#047857] dark:text-[#6EE7B7]" />
                    </div>
                    <span className="truncate max-w-[52px] sm:max-w-[96px]">
                      {session.user.name?.split(" ")[0] || "Player"}
                    </span>
                  </Link>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 sm:px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm border border-[#090D16] dark:border-[#60A5FA] shadow-[0_2px_0_0_#090D16] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
                >
                  <LogIn
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                    strokeWidth={2.5}
                  />
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {searchOpen && (
        <CommandPalette
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          entries={searchIndex}
        />
      )}
    </>
  );
}
