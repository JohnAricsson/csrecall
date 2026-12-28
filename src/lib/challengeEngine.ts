import type {
  BossBadgeTier,
  BossEvaluationResult,
  BossSubmissionItem,
  ChallengeAnswerPayload,
  ChallengeQuestion,
} from "./challengeTypes";

/** Minimum correct answers out of 10 to defeat a Chapter Boss */
export const BOSS_PASS_MARK = 7;
export const BOSS_QUESTION_COUNT = 10;
export const BOSS_WIN_XP = 100;

const BADGE_RANK: Record<BossBadgeTier, number> = {
  bronze: 1,
  silver: 2,
  gold: 3,
};

export function getBossBadge(score: number): BossBadgeTier | null {
  if (score >= 10) return "gold";
  if (score === 9) return "silver";
  if (score >= BOSS_PASS_MARK) return "bronze";
  return null;
}

export function isHigherBadge(
  candidate: BossBadgeTier | null,
  existing: BossBadgeTier | null,
): boolean {
  if (!candidate) return false;
  if (!existing) return true;
  return BADGE_RANK[candidate] > BADGE_RANK[existing];
}

export function getBossClearedKey(chapterId: string): string {
  return `boss::${chapterId}`;
}

export function getBossBadgePrefix(chapterId: string): string {
  return `bossBadge::${chapterId}::`;
}

export function isBossCleared(
  completedTopics: string[] | undefined,
  completedChapters: string[] | undefined,
  chapterId: string,
): boolean {
  if (completedTopics?.includes(getBossClearedKey(chapterId))) return true;
  if (completedChapters?.includes(chapterId)) return true;
  return false;
}

export function getStoredBossBadge(
  completedTopics: string[] | undefined,
  chapterId: string,
): BossBadgeTier | null {
  if (!completedTopics || completedTopics.length === 0) return null;
  const prefix = getBossBadgePrefix(chapterId);
  let best: BossBadgeTier | null = null;
  for (const entry of completedTopics) {
    if (!entry.startsWith(prefix)) continue;
    const tier = entry.slice(prefix.length) as BossBadgeTier;
    if (tier === "bronze" || tier === "silver" || tier === "gold") {
      if (isHigherBadge(tier, best)) best = tier;
    }
  }
  return best;
}

/**
 * Authoritative answer checker shared between client UI and server route.
 */
export function checkChallengeAnswer(
  question: ChallengeQuestion,
  answer: ChallengeAnswerPayload,
): boolean {
  switch (question.type) {
    case "mcq":
    case "output":
    case "fill-blank":
      return typeof answer === "number" && answer === question.correctIndex;
    case "spot-bug":
      return typeof answer === "number" && answer === question.bugLineIndex;
    case "true-false":
      return typeof answer === "boolean" && answer === question.isTrue;
    case "arrange-steps": {
      if (!Array.isArray(answer) || answer.length !== question.steps.length) {
        return false;
      }
      return question.steps.every((step, idx) => answer[idx] === step);
    }
    case "match-pairs": {
      if (!answer || typeof answer !== "object" || Array.isArray(answer)) {
        return false;
      }
      const map = answer as Record<string, string>;
      return question.pairs.every((pair) => map[pair.left] === pair.right);
    }
  }
}

/**
 * Evaluates a Boss Fight submission against the chapter's authoritative question bank.
 * Deduplicates question IDs so submitting the same correct question twice cannot inflate score.
 */
export function evaluateBossSubmission(
  chapterQuestions: ChallengeQuestion[],
  submissions: BossSubmissionItem[],
): BossEvaluationResult {
  const byId = new Map<string, ChallengeQuestion>();
  for (const q of chapterQuestions) byId.set(q.id, q);

  const seenIds = new Set<string>();
  let correctCount = 0;
  let gradedCount = 0;

  for (const item of submissions) {
    if (!item || typeof item.questionId !== "string") continue;
    if (seenIds.has(item.questionId)) continue;
    const q = byId.get(item.questionId);
    if (!q) continue;
    seenIds.add(item.questionId);
    gradedCount += 1;
    if (checkChallengeAnswer(q, item.answer)) {
      correctCount += 1;
    }
    if (gradedCount >= BOSS_QUESTION_COUNT) break;
  }

  const totalCount = Math.min(BOSS_QUESTION_COUNT, chapterQuestions.length);
  const passed = correctCount >= BOSS_PASS_MARK;
  const badge = getBossBadge(correctCount);

  return {
    correctCount,
    totalCount,
    passed,
    badge,
  };
}

/** Fisher-Yates shuffle returning a new array */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

/**
 * Picks up to `count` diverse, shuffled questions for a Boss Fight attempt.
 * Prefers distinct topics first so the 10 questions span the whole chapter.
 */
export function pickBossQuestions(
  chapterQuestions: ChallengeQuestion[],
  count: number = BOSS_QUESTION_COUNT,
): ChallengeQuestion[] {
  const shuffled = shuffleArray(chapterQuestions);
  const chosen: ChallengeQuestion[] = [];
  const usedTopics = new Set<string>();

  for (const q of shuffled) {
    if (chosen.length >= count) break;
    if (!usedTopics.has(q.topicId)) {
      usedTopics.add(q.topicId);
      chosen.push(q);
    }
  }
  if (chosen.length < count) {
    const usedIds = new Set(chosen.map((q) => q.id));
    for (const q of shuffled) {
      if (chosen.length >= count) break;
      if (!usedIds.has(q.id)) {
        usedIds.add(q.id);
        chosen.push(q);
      }
    }
  }

  return shuffleArray(chosen);
}
