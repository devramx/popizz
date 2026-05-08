import { createContext, useContext } from "react";
import type { QuizContextValue, MCQContextValue } from "../types";

export const QuizContext = createContext<QuizContextValue | null>(null);
export const MCQContext = createContext<MCQContextValue | null>(null);

export function useQuizCtx(): QuizContextValue {
  const ctx = useContext(QuizContext);
  if (!ctx) {
    throw new Error(
      "[popizz] Quiz components must be rendered inside a <Quiz> wrapper."
    );
  }
  return ctx;
}

export function useMCQCtx(): MCQContextValue {
  const ctx = useContext(MCQContext);
  if (!ctx) {
    throw new Error(
      "[popizz] <Option> must be rendered inside an <MCQ> component."
    );
  }
  return ctx;
}
