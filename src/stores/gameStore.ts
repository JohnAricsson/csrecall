import { create } from "zustand";
import { XP_REWARDS } from "@/lib/gameConstants";
import {
  isTopicCompleted,
  isTrapDefused,
  getCanonicalTrapId,
} from "@/lib/topicUtils";
import {
  evaluateBossSubmission,
  getBossBadgePrefix,
  getBossClearedKey,
  getStoredBossBadge,
  isBossCleared,
  isHigherBadge,
} from "@/lib/challengeEngine";
import type {
  BossBadgeTier,
  BossSubmissionItem,
  ChallengeQuestion,
} from "@/lib/challengeTypes";

export const GUEST_STORAGE_KEY = "csrecall_guest_progress_v1";

export interface BossFightOutcome {
  passed: boolean;
  correctCount: number;
  totalCount: number;
  badge: BossBadgeTier | null;
  xpAwarded: number;
  alreadyConquered: boolean;
}

export interface GameState {
  xp: number;
  streakDays: number;
  lastActiveDateStr: string | null;
  completedChapterIds: string[];
  completedTopics: string[];
  defusedTrapIds: string[];
  masteredFlashcardIds: string[];
  isHydrated: boolean;
  isGuestMode: boolean;

  // Actions
  completeTopic: (id: string, chapterId?: string) => void;
  recordBossFightResult: (
    chapterId: string,
    chapterQuestions: ChallengeQuestion[],
    answers: BossSubmissionItem[],
  ) => BossFightOutcome;
  completeDailyWarmup: (dateKey: string) => void;
  masterFlashcard: (id: string) => void;
  defuseTrap: (
    canonicalId: string,
    chapterId?: string,
    topicId?: string,
  ) => void;
  completeChapter: (id: string) => void;
  updateStreak: () => void;
  reset: () => void;
  hydrateFromServer: (data: Partial<GameState>) => void;
  hydrateGuestFromStorage: () => void;
}

let syncTimeout: NodeJS.Timeout | null = null;

function persistGuestState(state: GameState) {
  if (typeof window === "undefined" || !state.isGuestMode) return;
  try {
    localStorage.setItem(
      GUEST_STORAGE_KEY,
      JSON.stringify({
        xp: state.xp,
        streakDays: state.streakDays,
        lastActiveDateStr: state.lastActiveDateStr,
        completedChapterIds: state.completedChapterIds,
        completedTopics: state.completedTopics,
        defusedTrapIds: state.defusedTrapIds,
        masteredFlashcardIds: state.masteredFlashcardIds,
      }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

const debouncedSyncProgress = (state: GameState) => {
  if (typeof window === "undefined") return;
  if (state.isGuestMode) {
    persistGuestState(state);
    return;
  }

  if (syncTimeout) {
    clearTimeout(syncTimeout);
  }

  syncTimeout = setTimeout(() => {
    fetch("/api/user/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        xp: state.xp,
        streakDays: state.streakDays,
        completedChapterIds: state.completedChapterIds,
        completedTopics: state.completedTopics,
        defusedTraps: state.defusedTrapIds,
        masteredFlashcards: state.masteredFlashcardIds,
      }),
    }).catch((err) => {
      console.error("[gameStore] Sync failed:", err);
    });
  }, 400);
};

function postIdempotentAction(
  isGuestMode: boolean,
  payload: Record<string, unknown>,
  onServerData: (data: {
    xp?: number;
    streakDays?: number;
    completedChapterIds?: string[];
    completedTopics?: string[];
    defusedTraps?: string[];
    masteredFlashcards?: string[];
  }) => void,
  onFallback: () => void,
) {
  if (typeof window === "undefined" || isGuestMode) return;
  fetch("/api/user/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then(async (res) => {
      if (res.ok) {
        const resData = await res.json();
        if (resData?.data) {
          onServerData(resData.data);
        }
      } else if (res.status !== 401) {
        onFallback();
      }
    })
    .catch(() => {
      onFallback();
    });
}

function todayStr(): string {
  return new Date().toISOString().split("T")[0]!;
}
function yesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0]!;
}

export const useGameStore = create<GameState>()((set, get) => ({
  xp: 0,
  streakDays: 0,
  lastActiveDateStr: null,
  completedChapterIds: [],
  completedTopics: [],
  defusedTrapIds: [],
  masteredFlashcardIds: [],
  isHydrated: false,
  isGuestMode: false,

  completeTopic: (id, chapterId) => {
    const s = get();
    const compoundId = chapterId
      ? id.includes("::")
        ? id
        : `${chapterId}::${id}`
      : id;

    if (s.completedTopics.includes(compoundId)) return;
    if (chapterId && isTopicCompleted(s.completedTopics, chapterId, id)) return;

    const nextTopics = [...s.completedTopics, compoundId];
    const nextXp = s.xp + XP_REWARDS.TOPIC_COMPLETED;
    set({
      completedTopics: nextTopics,
      xp: nextXp,
    });
    persistGuestState(get());

    postIdempotentAction(
      s.isGuestMode,
      { action: "completeTopic", topicKey: compoundId },
      (data) =>
        set((cur) => ({
          completedTopics: Array.from(
            new Set([...cur.completedTopics, ...(data.completedTopics || [])]),
          ),
          xp: typeof data.xp === "number" ? data.xp : cur.xp,
        })),
      () => debouncedSyncProgress(get()),
    );
  },

  recordBossFightResult: (chapterId, chapterQuestions, answers) => {
    const s = get();
    const evaluation = evaluateBossSubmission(chapterQuestions, answers);
    const alreadyConquered = isBossCleared(
      s.completedTopics,
      s.completedChapterIds,
      chapterId,
    );

    if (!evaluation.passed) {
      return {
        ...evaluation,
        xpAwarded: 0,
        alreadyConquered,
      };
    }

    const bossKey = getBossClearedKey(chapterId);
    const badgePrefix = getBossBadgePrefix(chapterId);
    const existingBadge = getStoredBossBadge(s.completedTopics, chapterId);
    const shouldUpgradeBadge = isHigherBadge(evaluation.badge, existingBadge);

    let nextTopics = s.completedTopics.includes(bossKey)
      ? [...s.completedTopics]
      : [...s.completedTopics, bossKey];

    if (shouldUpgradeBadge && evaluation.badge) {
      nextTopics = nextTopics.filter((entry) => !entry.startsWith(badgePrefix));
      nextTopics.push(`${badgePrefix}${evaluation.badge}`);
    }

    const nextChapters = s.completedChapterIds.includes(chapterId)
      ? s.completedChapterIds
      : [...s.completedChapterIds, chapterId];

    const xpAwarded = alreadyConquered ? 0 : XP_REWARDS.BOSS_FIGHT_WIN;

    // Set bossCleared flag FIRST and award XP only if not already set
    set({
      completedTopics: nextTopics,
      completedChapterIds: nextChapters,
      xp: s.xp + xpAwarded,
    });
    persistGuestState(get());

    postIdempotentAction(
      s.isGuestMode,
      {
        action: "completeBossFight",
        chapterId,
        answers,
      },
      (data) =>
        set((cur) => ({
          completedChapterIds: Array.from(
            new Set([
              ...cur.completedChapterIds,
              ...(data.completedChapterIds || []),
            ]),
          ),
          completedTopics: Array.from(
            new Set([...cur.completedTopics, ...(data.completedTopics || [])]),
          ),
          xp: typeof data.xp === "number" ? data.xp : cur.xp,
        })),
      () => debouncedSyncProgress(get()),
    );

    return {
      ...evaluation,
      xpAwarded,
      alreadyConquered,
    };
  },

  completeDailyWarmup: (dateKey) => {
    const s = get();
    const dailyKey = `daily::${dateKey}`;
    if (s.completedTopics.includes(dailyKey)) return;

    const nextTopics = [...s.completedTopics, dailyKey];
    const nextXp = s.xp + XP_REWARDS.DAILY_WARMUP;
    set({
      completedTopics: nextTopics,
      xp: nextXp,
    });
    persistGuestState(get());

    postIdempotentAction(
      s.isGuestMode,
      { action: "dailyWarmup", dateKey },
      (data) =>
        set((cur) => ({
          completedTopics: Array.from(
            new Set([...cur.completedTopics, ...(data.completedTopics || [])]),
          ),
          xp: typeof data.xp === "number" ? data.xp : cur.xp,
        })),
      () => debouncedSyncProgress(get()),
    );
  },

  masterFlashcard: (id) => {
    const s = get();
    if (s.masteredFlashcardIds.includes(id)) return;
    const nextCards = [...s.masteredFlashcardIds, id];
    const nextXp = s.xp + XP_REWARDS.FLASHCARD_MASTERED;
    set({
      masteredFlashcardIds: nextCards,
      xp: nextXp,
    });
    persistGuestState(get());

    postIdempotentAction(
      s.isGuestMode,
      { action: "masterFlashcard", flashcardKey: id },
      (data) =>
        set((cur) => ({
          masteredFlashcardIds: Array.from(
            new Set([
              ...cur.masteredFlashcardIds,
              ...(data.masteredFlashcards || []),
            ]),
          ),
          xp: typeof data.xp === "number" ? data.xp : cur.xp,
        })),
      () => debouncedSyncProgress(get()),
    );
  },

  defuseTrap: (id, chapterId, topicId) => {
    const s = get();
    let canonicalId = id;
    if (!canonicalId.includes("::") && chapterId && topicId) {
      canonicalId = getCanonicalTrapId(chapterId, topicId, id);
    }

    if (s.defusedTrapIds.includes(canonicalId)) return;

    const parts = canonicalId.split("::");
    if (parts.length === 3) {
      const [cId, topId, trId] = parts;
      if (isTrapDefused(s.defusedTrapIds, cId, topId, trId)) return;
    }

    const nextTraps = [...s.defusedTrapIds, canonicalId];
    const nextXp = s.xp + XP_REWARDS.TRAP_DEFUSED;
    set({
      defusedTrapIds: nextTraps,
      xp: nextXp,
    });
    persistGuestState(get());

    const effChapterId = parts.length === 3 ? parts[0] : (chapterId ?? "");
    const effTopicId = parts.length === 3 ? parts[1] : (topicId ?? "");
    const effTrapId = parts.length === 3 ? parts[2] : id;

    postIdempotentAction(
      s.isGuestMode,
      {
        action: "defuseTrap",
        chapterId: effChapterId,
        topicId: effTopicId,
        trapId: effTrapId,
        scopedTrapId: canonicalId,
      },
      (data) =>
        set((cur) => ({
          defusedTrapIds: Array.from(
            new Set([...cur.defusedTrapIds, ...(data.defusedTraps || [])]),
          ),
          xp: typeof data.xp === "number" ? data.xp : cur.xp,
        })),
      () => debouncedSyncProgress(get()),
    );
  },

  completeChapter: (id) => {
    const s = get();
    if (s.completedChapterIds.includes(id)) return;
    const nextChapters = [...s.completedChapterIds, id];
    const nextXp = s.xp + XP_REWARDS.CHAPTER_COMPLETED;
    set({
      completedChapterIds: nextChapters,
      xp: nextXp,
    });
    persistGuestState(get());

    postIdempotentAction(
      s.isGuestMode,
      { action: "completeChapter", chapterId: id },
      (data) =>
        set((cur) => ({
          completedChapterIds: Array.from(
            new Set([
              ...cur.completedChapterIds,
              ...(data.completedChapterIds || []),
            ]),
          ),
          xp: typeof data.xp === "number" ? data.xp : cur.xp,
        })),
      () => debouncedSyncProgress(get()),
    );
  },

  updateStreak: () => {
    const { lastActiveDateStr, streakDays } = get();
    const today = todayStr();
    if (lastActiveDateStr === today) return;

    const newStreak = lastActiveDateStr === yesterdayStr() ? streakDays + 1 : 1;

    set({ streakDays: newStreak, lastActiveDateStr: today });
    debouncedSyncProgress(get());
  },

  reset: () => {
    if (syncTimeout) {
      clearTimeout(syncTimeout);
      syncTimeout = null;
    }
    const wasGuest = get().isGuestMode;
    set({
      xp: 0,
      streakDays: 0,
      lastActiveDateStr: null,
      completedChapterIds: [],
      completedTopics: [],
      defusedTrapIds: [],
      masteredFlashcardIds: [],
      isHydrated: true,
    });
    if (typeof window !== "undefined") {
      if (wasGuest) {
        try {
          localStorage.removeItem(GUEST_STORAGE_KEY);
        } catch {
          // ignore
        }
      } else {
        fetch("/api/user/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            xp: 0,
            streakDays: 0,
            completedChapterIds: [],
            completedTopics: [],
            defusedTraps: [],
            masteredFlashcards: [],
          }),
        }).catch(console.error);
      }
    }
  },

  hydrateFromServer: (data) => {
    set((s) => ({
      ...s,
      ...data,
      defusedTrapIds:
        ((data as Record<string, unknown>).defusedTraps as string[]) ??
        ((data as Record<string, unknown>).defusedTrapIds as string[]) ??
        s.defusedTrapIds,
      masteredFlashcardIds:
        ((data as Record<string, unknown>).masteredFlashcards as string[]) ??
        ((data as Record<string, unknown>).masteredFlashcardIds as string[]) ??
        s.masteredFlashcardIds,
      isHydrated: true,
      isGuestMode: false,
    }));
  },

  hydrateGuestFromStorage: () => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(GUEST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GameState>;
        set({
          xp: typeof parsed.xp === "number" ? parsed.xp : 0,
          streakDays:
            typeof parsed.streakDays === "number" ? parsed.streakDays : 0,
          lastActiveDateStr: parsed.lastActiveDateStr ?? null,
          completedChapterIds: Array.isArray(parsed.completedChapterIds)
            ? parsed.completedChapterIds
            : [],
          completedTopics: Array.isArray(parsed.completedTopics)
            ? parsed.completedTopics
            : [],
          defusedTrapIds: Array.isArray(parsed.defusedTrapIds)
            ? parsed.defusedTrapIds
            : [],
          masteredFlashcardIds: Array.isArray(parsed.masteredFlashcardIds)
            ? parsed.masteredFlashcardIds
            : [],
          isHydrated: true,
          isGuestMode: true,
        });
        return;
      }
    } catch {
      // ignore corrupted guest localStorage
    }
    set({
      xp: 0,
      streakDays: 0,
      lastActiveDateStr: null,
      completedChapterIds: [],
      completedTopics: [],
      defusedTrapIds: [],
      masteredFlashcardIds: [],
      isHydrated: true,
      isGuestMode: true,
    });
  },
}));
