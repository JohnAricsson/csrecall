"use client";

import type {
  ChallengeAnswerPayload,
  ChallengeQuestion,
} from "@/lib/challengeTypes";
import { McqQuestion } from "./McqQuestion";
import { OutputQuestion } from "./OutputQuestion";
import { SpotBug } from "./SpotBug";
import { ArrangeSteps } from "./ArrangeSteps";
import { MatchPairs } from "./MatchPairs";

interface QuestionRendererProps {
  question: ChallengeQuestion;
  answered: boolean;
  selectedAnswer: ChallengeAnswerPayload | null;
  shuffleOptions?: boolean;
  onAnswer: (answer: ChallengeAnswerPayload, isCorrect: boolean) => void;
}

export function QuestionRenderer({
  question,
  answered,
  selectedAnswer,
  shuffleOptions = false,
  onAnswer,
}: QuestionRendererProps) {
  switch (question.type) {
    case "mcq":
    case "true-false":
    case "fill-blank":
      return (
        <McqQuestion
          key={question.id}
          question={question}
          answered={answered}
          selectedAnswer={
            typeof selectedAnswer === "number" ||
            typeof selectedAnswer === "boolean"
              ? selectedAnswer
              : null
          }
          shuffleOptions={shuffleOptions}
          onAnswer={(ans, ok) => onAnswer(ans, ok)}
        />
      );
    case "output":
      return (
        <OutputQuestion
          key={question.id}
          question={question}
          answered={answered}
          selectedAnswer={
            typeof selectedAnswer === "number" ? selectedAnswer : null
          }
          shuffleOptions={shuffleOptions}
          onAnswer={(ans, ok) => onAnswer(ans, ok)}
        />
      );
    case "spot-bug":
      return (
        <SpotBug
          key={question.id}
          question={question}
          answered={answered}
          selectedLine={
            typeof selectedAnswer === "number" ? selectedAnswer : null
          }
          onAnswer={(lineIdx, ok) => onAnswer(lineIdx, ok)}
        />
      );
    case "arrange-steps":
      return (
        <ArrangeSteps
          key={question.id}
          question={question}
          answered={answered}
          onAnswer={(steps, ok) => onAnswer(steps, ok)}
        />
      );
    case "match-pairs":
      return (
        <MatchPairs
          key={question.id}
          question={question}
          answered={answered}
          onAnswer={(map, ok) => onAnswer(map, ok)}
        />
      );
  }
}
