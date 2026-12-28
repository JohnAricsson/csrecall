"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldAlert, Layers } from "lucide-react";

/**
 * Lazy-loaded floating collectible cards orbiting behind/around the centered
 * PLAYER LOGIN console on desktop (xl+). Follows mouse slowly via rAF parallax,
 * disabled on touch devices and prefers-reduced-motion.
 */
export function PlayerLoginBackdrop() {
  const reducedMotion = Boolean(useReducedMotion());
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.innerWidth < 1280) return;

    let rafId = 0;
    let tx = 0;
    let ty = 0;

    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * -18;
      ty = (e.clientY / window.innerHeight - 0.5) * -14;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          if (layerRef.current) {
            layerRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
          }
        });
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden xl:block absolute inset-0 overflow-hidden select-none z-0"
    >
      {/* Calm radial spotlight behind the centered console */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[680px] rounded-full opacity-40 dark:opacity-20"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.7) 0%, rgba(56,189,248,0.18) 45%, transparent 72%)",
        }}
      />

      <div
        ref={layerRef}
        className="relative max-w-6xl mx-auto h-full will-change-transform transition-transform duration-300 ease-out"
      >
        {/* Collectible 1: Top-Left */}
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 5.2, ease: "easeInOut" }}
          className="absolute top-[16%] left-2 w-72 -rotate-6 opacity-90 dark:opacity-85 py-2.5 px-3.5 rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[#3B82F6]/40 shadow-[0_12px_28px_rgba(15,23,42,0.12)] flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5 text-[#DC2626]" strokeWidth={2.25} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] text-[9px] font-mono font-bold">
                +15 XP
              </span>
              <span className="text-[9px] font-mono font-bold text-[#1E293B] dark:text-[#CBD5E1] uppercase">
                Trap Defused
              </span>
            </div>
            <p className="text-xs font-bold text-[#090D16] dark:text-[#F8FAFC] mt-0.5 truncate">
              Defused: JavaScript Event Loop Trap
            </p>
          </div>
        </motion.div>

        {/* Collectible 2: Top-Right */}
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, 9, 0] }}
          transition={{
            repeat: Infinity,
            duration: 5.8,
            ease: "easeInOut",
            delay: 0.7,
          }}
          className="absolute top-[24%] right-2 w-72 rotate-6 opacity-90 dark:opacity-85 py-2.5 px-3.5 rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[#3B82F6]/40 shadow-[0_12px_28px_rgba(15,23,42,0.12)] flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center shrink-0 text-lg">
            🪤
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] font-mono font-bold text-[9px] px-1.5 py-0.5 rounded">
                TRAP DEFUSAL
              </span>
              <span className="bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] font-mono font-bold text-[9px] px-1.5 py-0.5 rounded">
                +20 XP
              </span>
            </div>
            <p className="text-xs font-bold text-[#090D16] dark:text-[#F8FAFC] mt-0.5 truncate">
              Shallow vs Deep Copy Trap
            </p>
          </div>
        </motion.div>

        {/* Collectible 3: Bottom-Left */}
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, -7, 0] }}
          transition={{
            repeat: Infinity,
            duration: 5.5,
            ease: "easeInOut",
            delay: 1.3,
          }}
          className="absolute bottom-[14%] left-6 w-72 rotate-3 opacity-90 dark:opacity-85 py-2.5 px-3.5 rounded-2xl bg-[var(--surface)] border border-[#CBD5E1] dark:border-[#3B82F6]/40 shadow-[0_12px_28px_rgba(15,23,42,0.12)] flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[#2563EB]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] text-[9px] font-mono font-bold">
                🃏 Flashcard
              </span>
              <span className="text-[9px] font-mono font-bold text-[#1E293B] dark:text-[#CBD5E1] uppercase">
                OS Internals
              </span>
            </div>
            <p className="text-xs font-bold text-[#090D16] dark:text-[#F8FAFC] mt-0.5 truncate">
              Difference between Process and Thread?
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
