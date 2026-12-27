"use client";

import { memo } from "react";

interface ChapterDiagramProps {
  chapterNumber: number;
  isLocked?: boolean;
}

/**
 * Compact Light-Grid SVG educational diagrams for all 12 CSRecall chapters.
 * Uses the Barqix-inspired accent palette: indigo-violet (#2563EB), cyan-teal (#10B981),
 * coral-orange (#EF4444), amber (#F59E0B), and dark ink (#0F223D).
 */
export const ChapterDiagram = memo(function ChapterDiagram({
  chapterNumber,
  isLocked = false,
}: ChapterDiagramProps) {
  const stroke = isLocked ? "#94A3B8" : "#0F223D";
  const amber = isLocked ? "#CBD5E1" : "#F59E0B";
  const teal = isLocked ? "#CBD5E1" : "#10B981";
  const violet = isLocked ? "#CBD5E1" : "#2563EB";
  const coral = isLocked ? "#CBD5E1" : "#EF4444";
  const lightFill = "#FFFFFF";

  switch (chapterNumber) {
    case 1:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <rect x="64" y="4" width="52" height="17" rx="4" fill={violet} fillOpacity="0.14" stroke={violet} strokeWidth="1.5" />
          <text x="90" y="15.5" textAnchor="middle" fontSize="8" fontWeight="700" fill={stroke}>Class</text>
          <path d="M90 21 V29 M46 29 H134 M46 29 V35 M134 29 V35" stroke={stroke} strokeOpacity="0.55" strokeWidth="1.4" fill="none" />
          <rect x="20" y="35" width="52" height="15" rx="4" fill={amber} fillOpacity="0.18" stroke={amber} strokeWidth="1.4" />
          <text x="46" y="45.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={stroke}>Obj A</text>
          <rect x="108" y="35" width="52" height="15" rx="4" fill={teal} fillOpacity="0.16" stroke={teal} strokeWidth="1.4" />
          <text x="134" y="45.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={stroke}>Obj B</text>
        </svg>
      );

    case 2:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <rect x="12" y="17" width="28" height="20" rx="3" fill={violet} fillOpacity="0.14" stroke={violet} strokeWidth="1.5" />
          <text x="26" y="30" textAnchor="middle" fontSize="8" fontWeight="700" fill={stroke}>01</text>
          <path d="M40 27 H54" stroke={amber} strokeWidth="1.5" />
          <polygon points="54,23 60,27 54,31" fill={amber} />
          <rect x="60" y="17" width="28" height="20" rx="3" fill={amber} fillOpacity="0.18" stroke={amber} strokeWidth="1.5" />
          <text x="74" y="30" textAnchor="middle" fontSize="8" fontWeight="700" fill={stroke}>02</text>
          <path d="M88 27 H104" stroke={teal} strokeWidth="1.5" />
          <circle cx="122" cy="17" r="8.5" fill={teal} fillOpacity="0.16" stroke={teal} strokeWidth="1.5" />
          <circle cx="152" cy="15" r="7.5" fill={violet} fillOpacity="0.14" stroke={violet} strokeWidth="1.5" />
          <circle cx="138" cy="40" r="8.5" fill={coral} fillOpacity="0.16" stroke={coral} strokeWidth="1.5" />
          <line x1="130" y1="16" x2="144" y2="15" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="127" y1="24" x2="133" y2="32" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="149" y1="22" x2="143" y2="32" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.2" />
        </svg>
      );

    case 3:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <rect x="24" y="33" width="16" height="16" rx="2" fill={teal} fillOpacity="0.24" stroke={teal} strokeWidth="1.3" />
          <rect x="46" y="25" width="16" height="24" rx="2" fill={teal} fillOpacity="0.24" stroke={teal} strokeWidth="1.3" />
          <rect x="68" y="17" width="16" height="32" rx="2" fill={violet} fillOpacity="0.22" stroke={violet} strokeWidth="1.3" />
          <rect x="90" y="9" width="16" height="40" rx="2" fill={amber} fillOpacity="0.28" stroke={amber} strokeWidth="1.5" />
          <rect x="112" y="21" width="16" height="28" rx="2" fill={coral} fillOpacity="0.22" stroke={coral} strokeWidth="1.3" />
          <rect x="134" y="13" width="16" height="36" rx="2" fill={violet} fillOpacity="0.22" stroke={violet} strokeWidth="1.3" />
          <path d="M98 2 L94 7 H102 Z" fill={amber} />
          <line x1="18" y1="49" x2="162" y2="49" stroke={stroke} strokeOpacity="0.35" strokeWidth="1.2" />
        </svg>
      );

    case 4:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <rect x="28" y="4" width="124" height="46" rx="6" fill={amber} fillOpacity="0.14" stroke={amber} strokeWidth="1.4" strokeDasharray="4 2" />
          <rect x="42" y="11" width="96" height="32" rx="4" fill={violet} fillOpacity="0.14" stroke={violet} strokeWidth="1.5" />
          <rect x="56" y="18" width="68" height="18" rx="3" fill={lightFill} stroke={teal} strokeWidth="1.5" />
          <text x="90" y="30" textAnchor="middle" fontSize="8" fontWeight="700" fill={stroke}>{"<div>"}</text>
        </svg>
      );

    case 5:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <rect x="24" y="12" width="44" height="34" rx="4" fill={lightFill} stroke={stroke} strokeOpacity="0.55" strokeWidth="1.4" />
          <rect x="29" y="33" width="34" height="9" rx="2" fill={violet} fillOpacity="0.22" stroke={violet} strokeWidth="1" />
          <rect x="29" y="21" width="34" height="9" rx="2" fill={amber} fillOpacity="0.28" stroke={amber} strokeWidth="1" />
          <text x="46" y="9" textAnchor="middle" fontSize="6.5" fontWeight="700" fill={stroke}>STACK</text>
          <path d="M88 27 A17 17 0 1 1 116 40" fill="none" stroke={teal} strokeWidth="2.1" />
          <polygon points="85,28 90,21 93,29" fill={teal} />
          <text x="108" y="30" textAnchor="middle" fontSize="7" fontWeight="700" fill={stroke}>LOOP</text>
          <rect x="134" y="20" width="28" height="16" rx="3" fill={coral} fillOpacity="0.16" stroke={coral} strokeWidth="1.4" />
          <text x="148" y="30.5" textAnchor="middle" fontSize="7" fontWeight="700" fill={stroke}>Q</text>
        </svg>
      );

    case 6:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <rect x="66" y="4" width="48" height="16" rx="4" fill={teal} fillOpacity="0.16" stroke={teal} strokeWidth="1.5" />
          <text x="90" y="15" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={stroke}>{"<App/>"}</text>
          <path d="M90 20 V28 M40 28 H140 M40 28 V35 M90 28 V35 M140 28 V35" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.3" fill="none" />
          <rect x="20" y="35" width="40" height="14" rx="3" fill={violet} fillOpacity="0.16" stroke={violet} strokeWidth="1.4" />
          <rect x="70" y="35" width="40" height="14" rx="3" fill={amber} fillOpacity="0.2" stroke={amber} strokeWidth="1.4" />
          <rect x="120" y="35" width="40" height="14" rx="3" fill={coral} fillOpacity="0.16" stroke={coral} strokeWidth="1.4" />
        </svg>
      );

    case 7:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <rect x="16" y="13" width="38" height="28" rx="4" fill={violet} fillOpacity="0.14" stroke={violet} strokeWidth="1.5" />
          <text x="35" y="30" textAnchor="middle" fontSize="7" fontWeight="700" fill={stroke}>Client</text>
          <path d="M58 21 H120" stroke={amber} strokeWidth="1.5" strokeDasharray="3 2" />
          <polygon points="120,17 126,21 120,25" fill={amber} />
          <rect x="78" y="13" width="24" height="12" rx="2" fill={amber} fillOpacity="0.2" stroke={amber} strokeWidth="1.2" />
          <path d="M122 35 H60" stroke={teal} strokeWidth="1.5" />
          <polygon points="60,31 54,35 60,39" fill={teal} />
          <rect x="126" y="13" width="38" height="28" rx="4" fill={teal} fillOpacity="0.16" stroke={teal} strokeWidth="1.5" />
          <text x="145" y="30" textAnchor="middle" fontSize="7" fontWeight="700" fill={stroke}>Server</text>
        </svg>
      );

    case 8:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <g stroke={stroke} strokeWidth="1" opacity="0.3">
            <line x1="42" y1="15" x2="90" y2="11" />
            <line x1="42" y1="15" x2="90" y2="27" />
            <line x1="42" y1="39" x2="90" y2="27" />
            <line x1="42" y1="39" x2="90" y2="43" />
            <line x1="90" y1="11" x2="138" y2="27" />
            <line x1="90" y1="27" x2="138" y2="27" />
            <line x1="90" y1="43" x2="138" y2="27" />
          </g>
          <circle cx="42" cy="15" r="6.5" fill={teal} fillOpacity="0.2" stroke={teal} strokeWidth="1.4" />
          <circle cx="42" cy="39" r="6.5" fill={teal} fillOpacity="0.2" stroke={teal} strokeWidth="1.4" />
          <circle cx="90" cy="11" r="6.5" fill={violet} fillOpacity="0.18" stroke={violet} strokeWidth="1.4" />
          <circle cx="90" cy="27" r="6.5" fill={violet} fillOpacity="0.18" stroke={violet} strokeWidth="1.4" />
          <circle cx="90" cy="43" r="6.5" fill={violet} fillOpacity="0.18" stroke={violet} strokeWidth="1.4" />
          <circle cx="138" cy="27" r="8.5" fill={amber} fillOpacity="0.24" stroke={amber} strokeWidth="1.6" />
        </svg>
      );

    case 9:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <g stroke={stroke} strokeOpacity="0.45" strokeWidth="1.4">
            <line x1="80" y1="5" x2="80" y2="11" />
            <line x1="90" y1="5" x2="90" y2="11" />
            <line x1="100" y1="5" x2="100" y2="11" />
            <line x1="80" y1="43" x2="80" y2="49" />
            <line x1="90" y1="43" x2="90" y2="49" />
            <line x1="100" y1="43" x2="100" y2="49" />
          </g>
          <rect x="66" y="11" width="48" height="32" rx="6" fill={violet} fillOpacity="0.14" stroke={violet} strokeWidth="1.6" />
          <rect x="74" y="18" width="32" height="18" rx="3" fill={amber} fillOpacity="0.22" stroke={amber} strokeWidth="1.3" />
          <text x="90" y="30" textAnchor="middle" fontSize="8" fontWeight="800" fill={stroke}>CPU</text>
          <path d="M22 21 H60 M22 33 H60 M120 21 H158 M120 33 H158" stroke={teal} strokeWidth="1.3" strokeDasharray="3 2" />
        </svg>
      );

    case 10:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <path d="M90 5 L116 13 V27 C116 39 104 46 90 50 C76 46 64 39 64 27 V13 Z" fill={coral} fillOpacity="0.14" stroke={coral} strokeWidth="1.6" />
          <rect x="81" y="24" width="18" height="14" rx="3" fill={amber} fillOpacity="0.22" stroke={amber} strokeWidth="1.4" />
          <path d="M85 24 V20 A5 5 0 0 1 95 20 V24" fill="none" stroke={stroke} strokeWidth="1.4" />
          <circle cx="90" cy="30" r="2" fill={stroke} />
          <line
            x1="22"
            y1="27"
            x2="54"
            y2="27"
            stroke={teal}
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
          <line
            x1="126"
            y1="27"
            x2="158"
            y2="27"
            stroke={teal}
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
        </svg>
      );

    case 11:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <line x1="28" y1="17" x2="152" y2="17" stroke={teal} strokeWidth="2" />
          <path d="M56 17 C70 17, 70 39, 84 39 H112 C126 39, 126 17, 140 17" fill="none" stroke={violet} strokeWidth="2" />
          <circle cx="32" cy="17" r="4.5" fill={lightFill} stroke={teal} strokeWidth="1.6" />
          <circle cx="56" cy="17" r="4.5" fill={amber} stroke={stroke} strokeWidth="1.2" />
          <circle cx="88" cy="39" r="4.5" fill={violet} stroke={stroke} strokeWidth="1.2" />
          <circle cx="112" cy="39" r="4.5" fill={violet} stroke={stroke} strokeWidth="1.2" />
          <circle cx="140" cy="17" r="5" fill={coral} stroke={stroke} strokeWidth="1.2" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 180 54" className="w-full h-13" aria-hidden="true">
          <rect x="20" y="9" width="56" height="36" rx="4" fill={lightFill} stroke={amber} strokeWidth="1.5" />
          <rect x="20" y="9" width="56" height="11" rx="3" fill={amber} fillOpacity="0.22" stroke={amber} strokeWidth="1.2" />
          <line x1="20" y1="29" x2="76" y2="29" stroke={stroke} strokeWidth="0.9" opacity="0.25" />
          <line x1="20" y1="37" x2="76" y2="37" stroke={stroke} strokeWidth="0.9" opacity="0.25" />
          <path d="M76 27 H104" stroke={teal} strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="90" cy="27" r="3.5" fill={teal} />
          <rect x="104" y="9" width="56" height="36" rx="4" fill={lightFill} stroke={violet} strokeWidth="1.5" />
          <rect x="104" y="9" width="56" height="11" rx="3" fill={violet} fillOpacity="0.2" stroke={violet} strokeWidth="1.2" />
          <line x1="104" y1="29" x2="160" y2="29" stroke={stroke} strokeWidth="0.9" opacity="0.25" />
          <line x1="104" y1="37" x2="160" y2="37" stroke={stroke} strokeWidth="0.9" opacity="0.25" />
        </svg>
      );
  }
});
