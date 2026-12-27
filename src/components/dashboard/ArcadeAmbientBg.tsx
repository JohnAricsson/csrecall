"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Animated sky/cyan gradient mesh + mouse-following parallax geometric shapes.
 * Strictly GPU transform-only, disabled on narrow screens & prefers-reduced-motion,
 * and pauses CSS animations when the browser tab is hidden.
 */
export function ArcadeAmbientBg() {
  const layerSlowRef = useRef<HTMLDivElement | null>(null);
  const layerFastRef = useRef<HTMLDivElement | null>(null);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isNarrow = window.innerWidth < 1024;
    if (reduced || isNarrow) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    function onMove(e: PointerEvent) {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          if (layerSlowRef.current) {
            layerSlowRef.current.style.transform = `translate3d(${(targetX * -14).toFixed(1)}px, ${(targetY * -10).toFixed(1)}px, 0)`;
          }
          if (layerFastRef.current) {
            layerFastRef.current.style.transform = `translate3d(${(targetX * 22).toFixed(1)}px, ${(targetY * 16).toFixed(1)}px, 0)`;
          }
        });
      }
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={
        tabHidden
          ? "pointer-events-none fixed inset-0 overflow-hidden -z-10 select-none [&_*]:[animation-play-state:paused]"
          : "pointer-events-none fixed inset-0 overflow-hidden -z-10 select-none"
      }
    >
      {/* Slowly moving gradient mesh blobs */}
      <div
        className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full opacity-45 dark:opacity-25 animate-cyan-wave"
        style={{
          background:
            "radial-gradient(circle, rgba(6, 182, 212, 0.52) 0%, rgba(37, 99, 235, 0.14) 45%, transparent 72%)",
        }}
      />
      <div
        className="absolute top-[28%] -right-28 w-[560px] h-[560px] rounded-full opacity-40 dark:opacity-22 animate-cyan-wave-reverse"
        style={{
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.5) 0%, rgba(16, 185, 129, 0.12) 48%, transparent 72%)",
        }}
      />
      <div
        className="hidden md:block absolute -bottom-24 left-[32%] w-[460px] h-[460px] rounded-full opacity-35 dark:opacity-20 animate-arcade-drift-slow"
        style={{
          background:
            "radial-gradient(circle, rgba(245, 158, 11, 0.24) 0%, rgba(56, 189, 248, 0.12) 50%, transparent 72%)",
        }}
      />

      {/* Parallax Layer 1 (Slow): Floating translucent geometric shapes */}
      <div
        ref={layerSlowRef}
        className="hidden lg:block absolute inset-0 transition-transform duration-300 ease-out will-change-transform"
      >
        {/* Top-left floating hexagon */}
        <svg
          width="120"
          height="120"
          viewBox="0 0 120 120"
          className="absolute top-24 left-8 opacity-40 dark:opacity-25 animate-arcade-drift"
          fill="none"
        >
          <polygon
            points="60,8 106,34 106,86 60,112 14,86 14,34"
            fill="#FFFFFF"
            fillOpacity="0.35"
            stroke="#2563EB"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <polygon
            points="60,26 88,42 88,78 60,94 32,78 32,42"
            fill="#06B6D4"
            fillOpacity="0.18"
          />
        </svg>

        {/* Bottom-right low-poly crystal */}
        <svg
          width="116"
          height="116"
          viewBox="0 0 116 116"
          className="absolute bottom-24 right-10 opacity-45 dark:opacity-25 animate-arcade-drift-slow"
          fill="none"
        >
          <polygon points="58,10 98,54 58,106 18,54" fill="#2563EB" fillOpacity="0.18" />
          <polygon points="58,10 98,54 58,54" fill="#FFFFFF" fillOpacity="0.45" />
          <polygon points="58,54 98,54 58,106" fill="#06B6D4" fillOpacity="0.28" />
        </svg>
      </div>

      {/* Parallax Layer 2 (Faster): Outer margin pulsing nodes & floating cube */}
      <div
        ref={layerFastRef}
        className="hidden xl:block absolute inset-0 transition-transform duration-200 ease-out will-change-transform"
      >
        {/* Right-top rounded isometric cube */}
        <svg
          width="96"
          height="96"
          viewBox="0 0 96 96"
          className="absolute top-28 right-8 opacity-50 dark:opacity-30"
          fill="none"
        >
          <polygon points="48,10 82,28 48,46 14,28" fill="#F59E0B" fillOpacity="0.35" />
          <polygon points="14,28 48,46 48,84 14,66" fill="#FFFFFF" fillOpacity="0.45" />
          <polygon points="82,28 48,46 48,84 82,66" fill="#2563EB" fillOpacity="0.24" />
        </svg>

        {/* Left-bottom pulsing circuit nodes */}
        <svg
          width="130"
          height="130"
          viewBox="0 0 130 130"
          className="absolute bottom-28 left-6 opacity-55 dark:opacity-35"
          fill="none"
        >
          <path
            d="M20 30 H88 V86 H112"
            stroke="#0284C7"
            strokeOpacity="0.32"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <circle cx="20" cy="30" r="6" fill="#10B981" className="animate-cyan-pulse" />
          <circle
            cx="88"
            cy="30"
            r="5"
            fill="#2563EB"
            className="animate-cyan-pulse"
            style={{ animationDelay: "1.6s" }}
          />
          <circle
            cx="88"
            cy="86"
            r="6"
            fill="#F59E0B"
            className="animate-cyan-pulse"
            style={{ animationDelay: "3.1s" }}
          />
        </svg>
      </div>

      {/* Bottom translucent drifting cyan horizon waves */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="hidden md:block absolute bottom-0 left-[-4%] w-[108%] h-28 sm:h-36 opacity-50 dark:opacity-20 animate-cyan-wave"
      >
        <path
          d="M0,78 C240,34 480,118 720,76 C960,34 1200,114 1440,70 L1440,160 L0,160 Z"
          fill="#67E8F9"
          fillOpacity="0.38"
        />
      </svg>
      <svg
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        className="hidden md:block absolute bottom-0 left-[-4%] w-[108%] h-24 sm:h-28 opacity-45 dark:opacity-15 animate-cyan-wave-reverse"
      >
        <path
          d="M0,88 C300,124 600,40 900,82 C1140,114 1320,56 1440,78 L1440,140 L0,140 Z"
          fill="#38BDF8"
          fillOpacity="0.34"
        />
      </svg>
    </div>
  );
}
