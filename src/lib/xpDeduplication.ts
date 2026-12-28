import { XP_REWARDS } from "./gameConstants";
import {
  BOSS_PASS_MARK,
  getBossBadgePrefix,
  getBossClearedKey,
  getStoredBossBadge,
  isBossCleared,
  isHigherBadge,
} from "./challengeEngine";
import type { BossBadgeTier } from "./challengeTypes";

export interface ProgressRecord {
  xp: number;
  streak: number;
  completedChapters: string[];
  completedTopics: string[];
  defusedTraps: string[];
  masteredFlashcards: string[];
}

export type RewardAction =
  | { type: "completeTopic"; topicKey: string }
  | {
      type: "completeBossFight";
      chapterId: string;
      correctCount: number;
      badge: BossBadgeTier | null;
    }
  | { type: "defuseTrap"; trapKey: string }
  | { type: "masterFlashcard"; flashcardKey: string }
  | { type: "completeChapter"; chapterId: string }
  | { type: "dailyWarmup"; dateKey: string };

export function sanitizeTopicKey(topic: string): string {
  if (!topic) return "";
  return topic.includes("::") ? topic : `chapter-1::${topic}`;
}

export function sanitizeTopicsList(topics: string[]): string[] {
  return Array.from(new Set(topics.filter(Boolean).map(sanitizeTopicKey)));
}

/**
 * Pure, deterministic, idempotent reward engine.
 * Guarantees that page refresh, repeated clicks, reopening completed activities,
 * or retrying the same daily warmup / quick challenge / boss fight never awards duplicate XP.
 */
export function applyIdempotentReward(
  current: ProgressRecord,
  action: RewardAction,
): { mutated: boolean; xpAwarded: number; next: ProgressRecord } {
  const next: ProgressRecord = {
    xp: current.xp ?? 0,
    streak: current.streak ?? 0,
    completedChapters: Array.from(new Set(current.completedChapters || [])),
    completedTopics: sanitizeTopicsList(current.completedTopics || []),
    defusedTraps: Array.from(new Set(current.defusedTraps || [])),
    masteredFlashcards: Array.from(new Set(current.masteredFlashcards || [])),
  };

  switch (action.type) {
    case "completeTopic": {
      const key = sanitizeTopicKey(action.topicKey.trim());
      if (!key || next.completedTopics.includes(key)) {
        return { mutated: false, xpAwarded: 0, next };
      }
      next.completedTopics.push(key);
      next.xp += XP_REWARDS.TOPIC_COMPLETED;
      return { mutated: true, xpAwarded: XP_REWARDS.TOPIC_COMPLETED, next };
    }

    case "completeBossFight": {
      const chapterId = action.chapterId.trim();
      if (!chapterId || action.correctCount < BOSS_PASS_MARK) {
        return { mutated: false, xpAwarded: 0, next };
      }

      const alreadyCleared = isBossCleared(
        next.completedTopics,
        next.completedChapters,
        chapterId,
      );
      const bossKey = getBossClearedKey(chapterId);
      const existingBadge = getStoredBossBadge(next.completedTopics, chapterId);
      const shouldUpgradeBadge = isHigherBadge(action.badge, existingBadge);

      let mutated = false;
      let xpAwarded = 0;

      // Record bossCleared flag FIRST before awarding XP
      if (!next.completedTopics.includes(bossKey)) {
        next.completedTopics.push(bossKey);
        mutated = true;
      }
      if (!next.completedChapters.includes(chapterId)) {
        next.completedChapters.push(chapterId);
        mutated = true;
      }

      if (!alreadyCleared) {
        next.xp += XP_REWARDS.BOSS_FIGHT_WIN;
        xpAwarded = XP_REWARDS.BOSS_FIGHT_WIN;
        mutated = true;
      }

      if (shouldUpgradeBadge && action.badge) {
        const badgePrefix = getBossBadgePrefix(chapterId);
        next.completedTopics = next.completedTopics.filter(
          (entry) => !entry.startsWith(badgePrefix),
        );
        next.completedTopics.push(`${badgePrefix}${action.badge}`);
        mutated = true;
      }

      return { mutated, xpAwarded, next };
    }

    case "defuseTrap": {
      const key = action.trapKey.trim();
      if (!key || next.defusedTraps.includes(key)) {
        return { mutated: false, xpAwarded: 0, next };
      }
      next.defusedTraps.push(key);
      next.xp += XP_REWARDS.TRAP_DEFUSED;
      return { mutated: true, xpAwarded: XP_REWARDS.TRAP_DEFUSED, next };
    }

    case "masterFlashcard": {
      const key = action.flashcardKey.trim();
      if (!key || next.masteredFlashcards.includes(key)) {
        return { mutated: false, xpAwarded: 0, next };
      }
      next.masteredFlashcards.push(key);
      next.xp += XP_REWARDS.FLASHCARD_MASTERED;
      return { mutated: true, xpAwarded: XP_REWARDS.FLASHCARD_MASTERED, next };
    }

    case "completeChapter": {
      const key = action.chapterId.trim();
      if (!key || next.completedChapters.includes(key)) {
        return { mutated: false, xpAwarded: 0, next };
      }
      next.completedChapters.push(key);
      next.xp += XP_REWARDS.CHAPTER_COMPLETED;
      return { mutated: true, xpAwarded: XP_REWARDS.CHAPTER_COMPLETED, next };
    }

    case "dailyWarmup": {
      const cleanDate = action.dateKey.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
        return { mutated: false, xpAwarded: 0, next };
      }
      const key = `daily::${cleanDate}`;
      if (next.completedTopics.includes(key)) {
        return { mutated: false, xpAwarded: 0, next };
      }
      next.completedTopics.push(key);
      next.xp += XP_REWARDS.DAILY_WARMUP;
      return { mutated: true, xpAwarded: XP_REWARDS.DAILY_WARMUP, next };
    }
  }
}

/**
 * Safely merges a general sync payload without letting arbitrary client XP
 * overwrite server-validated milestones, while preserving existing user XP.
 */
export function mergeProgressSync(
  existing: ProgressRecord,
  incoming: {
    streakDays: number;
    completedChapterIds: string[];
    completedTopics: string[];
    defusedTraps: string[];
    masteredFlashcards: string[];
  },
): ProgressRecord {
  const existingChapters = new Set(existing.completedChapters || []);
  const existingTopics = new Set(
    sanitizeTopicsList(existing.completedTopics || []),
  );
  const existingTraps = new Set(existing.defusedTraps || []);
  const existingCards = new Set(existing.masteredFlashcards || []);

  let addedXp = 0;

  for (const ch of incoming.completedChapterIds || []) {
    if (ch && !existingChapters.has(ch)) {
      existingChapters.add(ch);
      if (!existingTopics.has(getBossClearedKey(ch))) {
        addedXp += XP_REWARDS.CHAPTER_COMPLETED;
      }
    }
  }

  for (const rawTopic of incoming.completedTopics || []) {
    const key = sanitizeTopicKey(rawTopic);
    if (key && !existingTopics.has(key)) {
      existingTopics.add(key);
      if (
        key.startsWith("boss::") ||
        key.startsWith("bossBadge::") ||
        key.startsWith("qc::")
      ) {
        // Boss XP is strictly awarded via server-graded completeBossFight; Quick Challenges award 0 XP
        continue;
      } else if (key.startsWith("daily::")) {
        addedXp += XP_REWARDS.DAILY_WARMUP;
      } else {
        addedXp += XP_REWARDS.TOPIC_COMPLETED;
      }
    }
  }

  for (const tr of incoming.defusedTraps || []) {
    if (tr && !existingTraps.has(tr)) {
      existingTraps.add(tr);
      addedXp += XP_REWARDS.TRAP_DEFUSED;
    }
  }

  for (const fc of incoming.masteredFlashcards || []) {
    if (fc && !existingCards.has(fc)) {
      existingCards.add(fc);
      addedXp += XP_REWARDS.FLASHCARD_MASTERED;
    }
  }

  return {
    xp: (existing.xp ?? 0) + addedXp,
    streak: Math.max(existing.streak ?? 0, incoming.streakDays ?? 0),
    completedChapters: Array.from(existingChapters),
    completedTopics: Array.from(existingTopics),
    defusedTraps: Array.from(existingTraps),
    masteredFlashcards: Array.from(existingCards),
  };
}
