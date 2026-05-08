import { useEffect, useRef, useState, type ReactElement } from "react";
import type { FillInProps } from "../types";
import { useQuizCtx } from "./context";
import { Explanation } from "./Explanation";
import { ResultBadge } from "./ResultBadge";

export function FillIn({
  question,
  answer,
  type = "text",
  caseSensitive = false,
  tolerance = 0,
  children,
}: FillInProps) {
  const { setAnswer, registerQuestion, getQuestionIndex, grades, answers, mode, submitted } =
    useQuizCtx();

  const qId = useRef<string | null>(null);
  if (qId.current === null) qId.current = `fill-${getQuestionIndex()}`;
  const id = qId.current;

  // Local input state — separate from quiz state so typing doesn't trigger grading
  const [localValue, setLocalValue] = useState<string>(() => (answers[id] as string) ?? "");

  // Sync local input value with the quiz state.
  // Handles programmatic resets — after reset, answers[id] becomes undefined
  // and the input should clear.
  useEffect(() => {
    const stored = answers[id];
    if (stored === undefined || stored === null) {
      if (localValue !== "") setLocalValue("");
    } else if (stored !== localValue) {
      setLocalValue(stored as string);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers[id]]);

  useEffect(() => {
    registerQuestion(id, (val: unknown) => {
      if (val === undefined || val === null || val === "") return false;
      if (type === "numeric") {
        const num = parseFloat(val as string);
        const target = typeof answer === "number" ? answer : parseFloat(answer as string);
        return !isNaN(num) && Math.abs(num - target) <= tolerance;
      }
      const a = caseSensitive ? String(val).trim() : String(val).trim().toLowerCase();
      const b = caseSensitive ? String(answer).trim() : String(answer).trim().toLowerCase();
      return a === b;
    });
  }, [id, answer, type, caseSensitive, tolerance, registerQuestion]);

  const graded = grades[id] !== undefined;
  const canInteract = mode === "instant" ? !graded : !submitted;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canInteract) return;
    const v = e.target.value;
    setLocalValue(v);
    // In batch mode, stash the value so submitAll grades it.
    // In instant mode, defer setAnswer until user hits Check/Enter.
    if (mode === "batch") {
      setAnswer(id, v);
    }
  };

  const handleSubmit = () => {
    if (mode === "instant" && localValue) {
      setAnswer(id, localValue);
    }
  };

  let explanation: ReactElement<{ children: unknown }> | null = null;
  if (children) {
    const kids = Array.isArray(children) ? children : [children];
    for (const c of kids) {
      if (c && typeof c === "object" && "type" in c && c.type === Explanation) {
        explanation = c as ReactElement<{ children: unknown }>;
      }
    }
  }

  return (
    <div className={`pqz-question ${graded ? (grades[id] ? "pqz-q-correct" : "pqz-q-incorrect") : ""}`}>
      <label className="pqz-question-text" htmlFor={`input-${id}`}>
        {question}
      </label>
      <div className="pqz-fillin-row">
        <input
          id={`input-${id}`}
          className={`pqz-fillin-input ${graded ? (grades[id] ? "input-correct" : "input-incorrect") : ""}`}
          type={type === "numeric" ? "number" : "text"}
          value={localValue}
          onChange={handleChange}
          disabled={!canInteract}
          placeholder={type === "numeric" ? "Enter a number…" : "Type your answer…"}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
          }}
          aria-describedby={graded ? `result-${id}` : undefined}
        />
        {mode === "instant" && !graded && (
          <button
            className="pqz-fillin-submit"
            onClick={handleSubmit}
            disabled={!localValue}
          >
            Check
          </button>
        )}
      </div>
      {graded && (
        <ResultBadge
          correct={grades[id]}
          extra={!grades[id] ? `Answer: ${answer}` : null}
          id={`result-${id}`}
        />
      )}
      {explanation && <Explanation questionId={id}>{explanation.props.children as any}</Explanation>}
    </div>
  );
}
