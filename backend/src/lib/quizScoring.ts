import type { IQuizQuestion } from "../models/quizQuestion";
import type { IStageQualification } from "../models/quizCompetition";

export function shuffleInPlace<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = items[i] as T;
    const b = items[j] as T;
    items[i] = b;
    items[j] = a;
  }
  return items;
}

export function shuffledCopy<T>(items: T[]): T[] {
  return shuffleInPlace([...items]);
}

export function scoreResponse(params: {
  question: Pick<IQuizQuestion, "correctOptionKey" | "marks" | "negativeMarks">;
  selectedKey?: string | null;
  negativeMarking: boolean;
}): { isCorrect: boolean | null; marksAwarded: number } {
  const { question, selectedKey, negativeMarking } = params;
  if (!selectedKey) return { isCorrect: null, marksAwarded: 0 };
  if (selectedKey === question.correctOptionKey) {
    return { isCorrect: true, marksAwarded: question.marks };
  }
  const penalty = negativeMarking ? question.negativeMarks || 0 : 0;
  return { isCorrect: false, marksAwarded: -penalty };
}

export function computeTotals(
  rows: Array<{ marksAwarded?: number | null }>,
  questions: Array<Pick<IQuizQuestion, "marks">>,
) {
  const score = rows.reduce((sum, row) => sum + (row.marksAwarded ?? 0), 0);
  const totalPossible = questions.reduce((sum, q) => sum + (q.marks || 0), 0);
  const percent = totalPossible
    ? Math.round((Math.max(0, score) / totalPossible) * 1000) / 10
    : 0;
  return { score, totalPossible, percent };
}

export function meetsQualification(
  qualification: IStageQualification | undefined,
  score: number,
  percent: number,
  rank?: number,
) {
  if (!qualification) return true;
  if (
    qualification.minScore != null &&
    Number.isFinite(qualification.minScore) &&
    score < qualification.minScore
  ) {
    return false;
  }
  if (
    qualification.minPercent != null &&
    Number.isFinite(qualification.minPercent) &&
    percent < qualification.minPercent
  ) {
    return false;
  }
  if (
    qualification.topN != null &&
    Number.isFinite(qualification.topN) &&
    rank != null &&
    rank > qualification.topN
  ) {
    return false;
  }
  return true;
}

export function optionKeysFromQuestion(question: {
  options: Array<{ key: string }>;
}) {
  return question.options.map((option) => option.key);
}

export function publicQuestion(
  question: {
    _id: unknown;
    prompt: string;
    imageUrl?: string;
    options: Array<{ key: string; text: string }>;
    marks: number;
    subject?: string;
    difficulty?: string;
  },
  orderedKeys?: string[],
) {
  const byKey = new Map(question.options.map((option) => [option.key, option]));
  const keys = orderedKeys?.length
    ? orderedKeys
    : question.options.map((option) => option.key);
  return {
    _id: String(question._id),
    prompt: question.prompt,
    imageUrl: question.imageUrl,
    marks: question.marks,
    subject: question.subject,
    difficulty: question.difficulty,
    options: keys
      .map((key) => byKey.get(key))
      .filter(Boolean)
      .map((option) => ({ key: option!.key, text: option!.text })),
  };
}
