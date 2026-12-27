import { create } from "zustand";
import { XP_REWARDS } from "@/lib/gameConstants";
import {
  isTopicCompleted,
  isTrapDefused,
  getCanonicalTrapId,
} from "@/lib/topicUtils";

export interface GameState {
  xp: number;
  streakDays: number;
  lastActiveDateStr: string | null;
  completedChapterIds: string[];
  completedTopics: string[];
  defusedTrapIds: string[];
  masteredFlashcardIds: string[];
  isHydrated: boolean;

  // Actions
  completeTopic: (id: string, chapterId?: string) => void;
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
}

let syncTimeout: NodeJS.Timeout | null = null;

const debouncedSyncProgress = (state: GameState) => {
  if (typeof window === "undefined") return;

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
  if (typeof window === "undefined") return;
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

    postIdempotentAction(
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

    postIdempotentAction(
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

    postIdempotentAction(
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

    const effChapterId = parts.length === 3 ? parts[0] : (chapterId ?? "");
    const effTopicId = parts.length === 3 ? parts[1] : (topicId ?? "");
    const effTrapId = parts.length === 3 ? parts[2] : id;

    postIdempotentAction(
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

    postIdempotentAction(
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
    }));
  },
}));
