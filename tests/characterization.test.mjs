import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// Mirrors src/lib/gameConstants.ts getLevelInfo
const LEVEL_TIERS = [
  { level: 1, title: "CS Freshman", minXp: 0 },
  { level: 2, title: "Syntax Explorer", minXp: 500 },
  { level: 3, title: "Pointer Apprentice", minXp: 1000 },
  { level: 4, title: "Algorithm Builder", minXp: 2000 },
  { level: 5, title: "System Debugger", minXp: 3500 },
  { level: 6, title: "Trap Defuser", minXp: 5000 },
  { level: 7, title: "Architecture Specialist", minXp: 7500 },
  { level: 8, title: "Interview Grandmaster", minXp: 10000 },
];

function getLevelInfo(rawXp) {
  const xp = Math.max(0, Math.floor(rawXp || 0));
  let idx = 0;
  for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_TIERS[i].minXp) {
      idx = i;
      break;
    }
  }
  const current = LEVEL_TIERS[idx];
  const next = LEVEL_TIERS[idx + 1] ?? null;
  if (!next) {
    return {
      level: current.level,
      title: current.title,
      currentXp: xp,
      xpToNext: 0,
      progressPercent: 100,
    };
  }
  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  return {
    level: current.level,
    title: current.title,
    currentXp: xp,
    xpToNext: next.minXp - xp,
    progressPercent: Math.min(100, Math.max(0, Math.round((gained / span) * 100))),
  };
}

// Mirrors src/stores/gameStore.ts updateStreak
function nextStreak(lastActiveDateStr, streakDays, today, yesterday) {
  if (lastActiveDateStr === today) return { streakDays, lastActiveDateStr };
  const updated = lastActiveDateStr === yesterday ? streakDays + 1 : 1;
  return { streakDays: updated, lastActiveDateStr: today };
}

// Mirrors 4-Bit Binary Lab conversion
function bitsToDecimal(bits) {
  return bits.reduce((acc, b, idx) => acc + (b ? 1 << (3 - idx) : 0), 0);
}

test("getLevelInfo calculates level tiers, boundaries, and clamping accurately", () => {
  assert.deepEqual(getLevelInfo(-50), {
    level: 1,
    title: "CS Freshman",
    currentXp: 0,
    xpToNext: 500,
    progressPercent: 0,
  });

  assert.equal(getLevelInfo(250).progressPercent, 50);
  assert.equal(getLevelInfo(499).level, 1);
  assert.equal(getLevelInfo(500).level, 2);
  assert.equal(getLevelInfo(500).title, "Syntax Explorer");
  assert.equal(getLevelInfo(1000).level, 3);
  assert.equal(getLevelInfo(10000).level, 8);
  assert.equal(getLevelInfo(12000).progressPercent, 100);
  assert.equal(getLevelInfo(12000).xpToNext, 0);
});

test("streak progression increments on consecutive day, no-ops same day, resets on gap", () => {
  assert.deepEqual(nextStreak("2026-12-27", 4, "2026-12-27", "2026-12-26"), {
    streakDays: 4,
    lastActiveDateStr: "2026-12-27",
  });
  assert.deepEqual(nextStreak("2026-12-26", 4, "2026-12-27", "2026-12-26"), {
    streakDays: 5,
    lastActiveDateStr: "2026-12-27",
  });
  assert.deepEqual(nextStreak("2026-12-20", 4, "2026-12-27", "2026-12-26"), {
    streakDays: 1,
    lastActiveDateStr: "2026-12-27",
  });
  assert.deepEqual(nextStreak(null, 0, "2026-12-27", "2026-12-26"), {
    streakDays: 1,
    lastActiveDateStr: "2026-12-27",
  });
});

test("4-bit Binary Lab bit-to-decimal conversion covers 0..15 accurately", () => {
  assert.equal(bitsToDecimal([0, 0, 0, 0]), 0);
  assert.equal(bitsToDecimal([0, 0, 0, 1]), 1);
  assert.equal(bitsToDecimal([0, 1, 0, 1]), 5);
  assert.equal(bitsToDecimal([1, 0, 1, 0]), 10);
  assert.equal(bitsToDecimal([1, 1, 1, 1]), 15);
});

test("brand logo assets exist in /public and logo.svg has explicit viewBox", () => {
  const pubDir = path.join(process.cwd(), "public");
  const svgPath = path.join(pubDir, "logo.svg");
  const pngPath = path.join(pubDir, "logo.png");
  assert.ok(fs.existsSync(svgPath), "public/logo.svg must exist");
  assert.ok(fs.existsSync(pngPath), "public/logo.png must exist");
  const svg = fs.readFileSync(svgPath, "utf8");
  assert.ok(
    svg.includes('viewBox="0 0 2048 2048"'),
    "public/logo.svg must include viewBox for crisp scaling",
  );
});
