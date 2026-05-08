import { useEffect, useRef, type ReactElement } from "react";
import type { TrueFalseProps } from "../types";
import { useQuizCtx } from "./context";
import { Explanation } from "./Explanation";
import { ResultBadge } from "./ResultBadge";

export function TrueFalse({ question, answer, children }: TrueFalseProps) {
  const { setAnswer, registerQuestion, getQuestionIndex, grades, answers, mode, submitted } =
    useQuizCtx();

  const qId = useRef<string | null>(null);
  if (qId.current === null) qId.current = `tf-${getQuestionIndex()}`;
  const id = qId.current;

  useEffect(() => {
    registerQuestion(id, (v: unknown) => v === answer);
  }, [id, answer, registerQuestion]);

  const selected = answers[id] as boolean | undefined;
  const graded = grades[id] !== undefined;
  const canInteract = mode === "instant" ? !graded : !submitted;

  const btnClass = (val: boolean) => {
    let cls = "pqz-tf-btn";
    if (selected === val) cls += " selected";
    if (graded && val === answer) cls += " pqz-opt-correct";
    if (graded && selected === val && val !== answer) cls += " pqz-opt-incorrect";
    return cls;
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
    <div
      className={`pqz-question ${graded ? (grades[id] ? "pqz-q-correct" : "pqz-q-incorrect") : ""}`}
      role="group"
      aria-labelledby={`q-${id}`}
    >
      <p className="pqz-question-text" id={`q-${id}`}>{question}</p>
      <div className="pqz-tf-row" role="radiogroup" aria-labelledby={`q-${id}`}>
        <button
          className={btnClass(true)}
          onClick={() => canInteract && setAnswer(id, true)}
          disabled={!canInteract}
          role="radio"
          aria-checked={selected === true}
        >
          True
        </button>
        <button
          className={btnClass(false)}
          onClick={() => canInteract && setAnswer(id, false)}
          disabled={!canInteract}
          role="radio"
          aria-checked={selected === false}
        >
          False
        </button>
      </div>
      {explanation && <Explanation questionId={id}>{explanation.props.children as any}</Explanation>}
      {graded && <ResultBadge correct={grades[id]} />}
    </div>
  );
}
