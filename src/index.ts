// Components
export { Quiz } from "./components/Quiz";
export { MCQ, Option } from "./components/MCQ";
export { TrueFalse } from "./components/TrueFalse";
export { FillIn } from "./components/FillIn";
export { Match, Pair } from "./components/Match";
export { Explanation } from "./components/Explanation";

// Storage
export { LocalStorageAdapter, NoopAdapter, createDefaultStorage } from "./storage/adapters";

// Utils
export { resetQuizCounter } from "./utils";

// Types
export type {
  QuizProps,
  MCQProps,
  OptionProps,
  TrueFalseProps,
  FillInProps,
  MatchProps,
  PairProps,
  ExplanationProps,
  QuizStorage,
  QuizState,
  QuizMode,
} from "./types";
