import type { ExplanationProps } from "../types";
import { useQuizCtx } from "./context";

export function Explanation({ children, questionId }: ExplanationProps) {
  const { grades } = useQuizCtx();
  if (!questionId || grades[questionId] === undefined) return null;

  return (
    <div className="pqz-explanation" role="note" aria-label="Explanation">
      <div className="pqz-explanation-bar" />
      <div className="pqz-explanation-content">{children}</div>
    </div>
  );
}
