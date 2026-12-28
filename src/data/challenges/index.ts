import type { ChallengeQuestion } from "@/lib/challengeTypes";
import { CHAPTER_1_CHALLENGES } from "./chapter-1";
import { CHAPTER_2_CHALLENGES } from "./chapter-2";
import { CHAPTER_3_CHALLENGES } from "./chapter-3";
import { CHAPTER_4_CHALLENGES } from "./chapter-4";
import { CHAPTER_5_CHALLENGES } from "./chapter-5";
import { CHAPTER_6_CHALLENGES } from "./chapter-6";
import { CHAPTER_7_CHALLENGES } from "./chapter-7";
import { CHAPTER_8_CHALLENGES } from "./chapter-8";
import { CHAPTER_9_CHALLENGES } from "./chapter-9";
import { CHAPTER_10_CHALLENGES } from "./chapter-10";
import { CHAPTER_11_CHALLENGES } from "./chapter-11";
import { CHAPTER_12_CHALLENGES } from "./chapter-12";

const CHALLENGES_BY_CHAPTER: Record<string, ChallengeQuestion[]> = {
  "chapter-1": CHAPTER_1_CHALLENGES,
  "ch-2": CHAPTER_2_CHALLENGES,
  "chapter-3": CHAPTER_3_CHALLENGES,
  "ch-4": CHAPTER_4_CHALLENGES,
  "chapter-5": CHAPTER_5_CHALLENGES,
  "ch-6": CHAPTER_6_CHALLENGES,
  "chapter-7": CHAPTER_7_CHALLENGES,
  "chapter-8": CHAPTER_8_CHALLENGES,
  "chapter-9": CHAPTER_9_CHALLENGES,
  "chapter-10": CHAPTER_10_CHALLENGES,
  "chapter-11": CHAPTER_11_CHALLENGES,
  "ch-12": CHAPTER_12_CHALLENGES,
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
