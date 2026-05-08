import type { ReactNode } from "react";

/* ─── Storage ─────────────────────────────────────────────── */

export interface QuizState {
  answers: Record<string, unknown>;
  grades: Record<string, boolean>;
  submitted: boolean;
  timestamp: number;
}

export interface QuizStorage {
  get(quizId: string): QuizState | null;
  set(quizId: string, state: QuizState): void;
  clear(quizId: string): void;
  clearAll(): void;
}

/* ─── Component Props ─────────────────────────────────────── */

export type QuizMode = "instant" | "batch";

export interface QuizProps {
  children: ReactNode;
  /** Feedback mode. "instant" grades each question on answer. "batch" grades all at once. */
  mode?: QuizMode;
  /** Explicit quiz ID. Auto-generated from page path + index if omitted. */
  id?: string;
  /** Custom storage adapter. Defaults to localStorage. */
  storage?: QuizStorage;
  /** Show the score summary after all questions are graded. Default: true */
  showScore?: boolean;
}

export interface MCQProps {
  /** The question text */
  question: string;
  children: ReactNode;
  /** Allow selecting multiple options (checkbox behavior). Default: false */
  multiple?: boolean;
}

export interface OptionProps {
  children: ReactNode;
  /** Mark this option as a correct answer */
  correct?: boolean;
}

export interface TrueFalseProps {
  /** The statement for the reader to evaluate */
  question: string;
  /** The correct answer */
  answer: boolean;
  children?: ReactNode;
}

export interface FillInProps {
  /** The question text */
  question: string;
  /** The correct answer */
  answer: string | number;
  /** Input type. Default: "text" */
  type?: "text" | "numeric";
  /** Case-sensitive comparison for text answers. Default: false */
  caseSensitive?: boolean;
  /** Acceptable numeric tolerance. e.g. 0.01. Default: 0 */
  tolerance?: number;
  children?: ReactNode;
}

export interface MatchProps {
  /** Optional question/prompt above the matching area */
  question?: string;
  children: ReactNode;
}

export interface PairProps {
  /** Left-side item */
  left: string;
  /** Right-side item (correct match) */
  right: string;
}

export interface ExplanationProps {
  children: ReactNode;
  /** @internal — injected by parent question component */
  questionId?: string;
}

/* ─── Context ─────────────────────────────────────────────── */

export interface QuizContextValue {
  mode: QuizMode;
  answers: Record<string, unknown>;
  grades: Record<string, boolean>;
  submitted: boolean;
  setAnswer: (questionId: string, value: unknown) => void;
  registerQuestion: (questionId: string, grader: (value: unknown) => boolean) => void;
  getQuestionIndex: () => number;
  submitAll: () => void;
  reset: () => void;
  quizId: string;
}

export interface MCQContextValue {
  selected: unknown;
  graded: boolean;
  canInteract: boolean;
  handleSelect: (optionIndex: number) => void;
  registerCorrect: (optionIndex: number) => void;
  getOptionIndex: () => number;
  multiple: boolean;
  id: string;
}
