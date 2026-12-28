export const XP_REWARDS = {
  TOPIC_COMPLETED: 10,
  FLASHCARD_MASTERED: 15,
  TRAP_DEFUSED: 15,
  CHAPTER_COMPLETED: 100,
  BOSS_FIGHT_WIN: 100,
  DAILY_WARMUP: 10,
};

export const BADGE_REQUIREMENTS = {
  NOVICE_CODER: { xp: 1000, name: "Novice Coder" },
  TRAP_DEFUSER: { traps: 50, name: "Trap Defuser" },
  MEMORY_ENGINE: { flashcards: 100, name: "Memory Engine" },
  SYSTEM_ARCHITECT: { chapters: 5, name: "System Architect" },
  INTERVIEW_GRANDMASTER: { xp: 10000, name: "Interview Grandmaster" },
};

export interface LevelTier {
  level: number;
  title: string;
  minXp: number;
}

export const LEVEL_TIERS: LevelTier[] = [
  { level: 1, title: "CS Freshman", minXp: 0 },
  { level: 2, title: "Syntax Explorer", minXp: 500 },
  { level: 3, title: "Pointer Apprentice", minXp: 1000 },
  { level: 4, title: "Algorithm Builder", minXp: 2000 },
  { level: 5, title: "System Debugger", minXp: 3500 },
  { level: 6, title: "Trap Defuser", minXp: 5000 },
  { level: 7, title: "Architecture Specialist", minXp: 7500 },
  { level: 8, title: "Interview Grandmaster", minXp: 10000 },
];

export interface LevelInfo {
  level: number;
  title: string;
  currentXp: number;
  currentTierMin: number;
  nextTierMin: number | null;
  xpToNext: number;
  progressPercent: number;
}

export function getLevelInfo(rawXp: number): LevelInfo {
  const xp = Math.max(0, Math.floor(rawXp || 0));
  let idx = 0;
  for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_TIERS[i]!.minXp) {
      idx = i;
      break;
    }
  }
  const current = LEVEL_TIERS[idx]!;
  const next = LEVEL_TIERS[idx + 1] ?? null;

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      currentXp: xp,
      currentTierMin: current.minXp,
      nextTierMin: null,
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
    currentTierMin: current.minXp,
    nextTierMin: next.minXp,
    xpToNext: next.minXp - xp,
    progressPercent: Math.min(
      100,
      Math.max(0, Math.round((gained / span) * 100)),
    ),
  };
}
