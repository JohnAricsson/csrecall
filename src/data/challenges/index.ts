import type { ChallengeQuestion } from "@/lib/challengeTypes";
import { CHAPTER_1_CHALLENGES } from "./chapter-1";
import { CHAPTER_2_CHALLENGES } from "./chapter-2";
import { CHAPTER_3_CHALLENGES } from "./chapter-3";

const CHALLENGES_BY_CHAPTER: Record<string, ChallengeQuestion[]> = {
  "chapter-1": CHAPTER_1_CHALLENGES,
  "ch-2": CHAPTER_2_CHALLENGES,
  "chapter-3": CHAPTER_3_CHALLENGES,
};

export function getChapterChallenges(chapterId: string): ChallengeQuestion[] {
  return CHALLENGES_BY_CHAPTER[chapterId] ?? [];
}

export function getTopicChallenges(
  chapterId: string,
  topicId: string,
): ChallengeQuestion[] {
  return getChapterChallenges(chapterId).filter((q) => q.topicId === topicId);
}

export function getAllAvailableChallenges(
  allowedChapterIds?: string[],
): ChallengeQuestion[] {
  const keys = allowedChapterIds
    ? Object.keys(CHALLENGES_BY_CHAPTER).filter((id) =>
        allowedChapterIds.includes(id),
      )
    : Object.keys(CHALLENGES_BY_CHAPTER);
  return keys.flatMap((id) => CHALLENGES_BY_CHAPTER[id] ?? []);
}
