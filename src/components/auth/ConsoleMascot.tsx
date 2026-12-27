"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface ConsoleMascotProps {
  /** Blinks when any input field is focused */
  focused: boolean;
}

/**
 * Tiny cartoon arcade bomb mascot in the console bezel.
 * Eyes follow pointer via transform only; blinks on field focus.
 */
export function ConsoleMascot({ focused }: ConsoleMascotProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (!focused || reducedMotion) return;
    const t1 = setTimeout(() => setBlinking(true), 20);
    const t2 = setTimeout(() => setBlinking(false), 180);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [focused, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let rafId = 0;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2.4;
      const ny = (e.clientY / window.innerHeight - 0.5) * 1.8;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          setPupil({ x: nx, y: ny });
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
    <svg
      width="24"
      height="24"
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Fuse & Spark */}
      <path
        d="M16 7 C17 4, 21 3, 23 5"
        stroke="#F59E0B"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="24" cy="5" r="2.2" fill="#FBBF24" />
      {/* Body */}
      <circle
        cx="16"
        cy="19"
        r="10.5"
        fill="#1E293B"
        stroke="#60A5FA"
        strokeWidth="2"
      />
      {/* Eyes */}
      {blinking ? (
        <>
          <line
            x1="10.5"
            y1="18.5"
            x2="14.5"
            y2="18.5"
            stroke="#F8FAFC"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="17.5"
            y1="18.5"
            x2="21.5"
            y2="18.5"
            stroke="#F8FAFC"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="12.5" cy="18.5" r="2.8" fill="#F8FAFC" />
          <circle cx="19.5" cy="18.5" r="2.8" fill="#F8FAFC" />
          <g
            style={{
              transform: `translate3d(${pupil.x.toFixed(1)}px, ${pupil.y.toFixed(1)}px, 0)`,
            }}
          >
            <circle cx="12.5" cy="18.5" r="1.25" fill="#090D16" />
            <circle cx="19.5" cy="18.5" r="1.25" fill="#090D16" />
          </g>
        </>
      )}
    </svg>
  );
}
