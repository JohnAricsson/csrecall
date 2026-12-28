export type ChallengeQuestionType =
  | "mcq"
  | "output"
  | "spot-bug"
  | "arrange-steps"
  | "match-pairs"
  | "true-false"
  | "fill-blank";

export type BossBadgeTier = "bronze" | "silver" | "gold";

interface BaseChallengeQuestion {
  id: string;
  chapterId: string;
  topicId: string;
  type: ChallengeQuestionType;
  question: string;
  explanation: string;
  stars?: 3 | 4 | 5;
  lessonAnchor?: string;
}

export interface McqChallengeQuestion extends BaseChallengeQuestion {
  type: "mcq";
  options: string[];
  correctIndex: number;
  wrongReasons?: Record<number, string>;
}

export interface OutputChallengeQuestion extends BaseChallengeQuestion {
  type: "output";
  code: string;
  language: string;
  options: string[];
  correctIndex: number;
  wrongReasons?: Record<number, string>;
}

export interface SpotBugChallengeQuestion extends BaseChallengeQuestion {
  type: "spot-bug";
  codeLines: string[];
  language: string;
  bugLineIndex: number;
}

export interface ArrangeStepsChallengeQuestion extends BaseChallengeQuestion {
  type: "arrange-steps";
  /** Steps in their authoritative correct order */
  steps: string[];
}

export interface MatchPairsChallengeQuestion extends BaseChallengeQuestion {
  type: "match-pairs";
  pairs: { left: string; right: string }[];
}

export interface TrueFalseChallengeQuestion extends BaseChallengeQuestion {
  type: "true-false";
  statement: string;
  isTrue: boolean;
}

export interface FillBlankChallengeQuestion extends BaseChallengeQuestion {
  type: "fill-blank";
  promptBefore: string;
  promptAfter: string;
  isCode?: boolean;
  options: string[];
  correctIndex: number;
  wrongReasons?: Record<number, string>;
}

export type ChallengeQuestion =
  | McqChallengeQuestion
  | OutputChallengeQuestion
  | SpotBugChallengeQuestion
  | ArrangeStepsChallengeQuestion
  | MatchPairsChallengeQuestion
  | TrueFalseChallengeQuestion
  | FillBlankChallengeQuestion;

/**
 * Normalized user answer payload for client & server grading:
 * - mcq / output / fill-blank / spot-bug: number (selected index)
 * - true-false: boolean
 * - arrange-steps: string[] (ordered step strings)
 * - match-pairs: Record<string, string> (left -> selected right)
 */
export type ChallengeAnswerPayload =
  | number
  | boolean
  | string[]
  | Record<string, string>;

export interface BossSubmissionItem {
  questionId: string;
  answer: ChallengeAnswerPayload;
}

export interface BossEvaluationResult {
  correctCount: number;
  totalCount: number;
  passed: boolean;
  badge: BossBadgeTier | null;
}
