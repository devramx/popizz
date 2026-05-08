import { useCallback, useEffect, useRef, type ReactElement } from "react";
import type { MCQProps, OptionProps } from "../types";
import { MCQContext, useQuizCtx, useMCQCtx } from "./context";
import { Explanation } from "./Explanation";
import { ResultBadge } from "./ResultBadge";

export function MCQ({ question, children, multiple = false }: MCQProps) {
  const { setAnswer, registerQuestion, getQuestionIndex, grades, answers, mode, submitted } =
    useQuizCtx();

  const qId = useRef<string | null>(null);
  if (qId.current === null) qId.current = `mcq-${getQuestionIndex()}`;
  const id = qId.current;

  const correctSet = useRef(new Set<number>());
  const optionIndex = useRef(0);

  const registerCorrect = useCallback((idx: number) => {
    correctSet.current.add(idx);
  }, []);

  const getOptionIndex = useCallback(() => optionIndex.current++, []);

  useEffect(() => {
    registerQuestion(id, (answer: unknown) => {
      if (answer === undefined || answer === null) return false;
      if (multiple) {
        const selected = new Set(answer as number[]);
        return (
          selected.size === correctSet.current.size &&
          [...correctSet.current].every((c) => selected.has(c))
        );
      }
      return correctSet.current.has(answer as number);
    });
  }, [id, multiple, registerQuestion]);

  const selected = answers[id];
  const graded = grades[id] !== undefined;
  const canInteract = mode === "instant" ? !graded : !submitted;

  const handleSelect = (optIdx: number) => {
    if (!canInteract) return;
    if (multiple) {
      const prev = Array.isArray(selected) ? (selected as number[]) : [];
      setAnswer(
        id,
        prev.includes(optIdx)
          ? prev.filter((i) => i !== optIdx)
          : [...prev, optIdx]
      );
    } else {
      setAnswer(id, optIdx);
    }
  };

  // Separate Option children from Explanation
  const options: ReactElement[] = [];
  let explanation: ReactElement | null = null;

  const kids = Array.isArray(children) ? children : [children];
  kids.forEach((child: any) => {
    if (!child) return;
    if (child.type === Explanation) {
      explanation = child;
    } else {
      options.push(child);
    }
  });

  return (
    <MCQContext.Provider
      value={{ selected, graded, canInteract, handleSelect, registerCorrect, getOptionIndex, multiple, id }}
    >
      <fieldset
        className={`pqz-question ${graded ? (grades[id] ? "pqz-q-correct" : "pqz-q-incorrect") : ""}`}
        role="group"
        aria-labelledby={`q-${id}`}
      >
        <legend className="pqz-question-text" id={`q-${id}`}>
          {question}
        </legend>
        <div className="pqz-options" role={multiple ? "group" : "radiogroup"}>
          {options}
        </div>
        {explanation && (
          <Explanation questionId={id}>
            {(explanation as ReactElement<{ children: any }>).props.children}
          </Explanation>
        )}
        {graded && <ResultBadge correct={grades[id]} />}
      </fieldset>
    </MCQContext.Provider>
  );
}

export function Option({ children, correct = false }: OptionProps) {
  const { selected, graded, canInteract, handleSelect, registerCorrect, getOptionIndex, multiple } =
    useMCQCtx();

  const idx = useRef<number | null>(null);
  if (idx.current === null) idx.current = getOptionIndex();
  const myIdx = idx.current;

  useEffect(() => {
    if (correct) registerCorrect(myIdx);
  }, [correct, myIdx, registerCorrect]);

  const isSelected = multiple
    ? Array.isArray(selected) && (selected as number[]).includes(myIdx)
    : selected === myIdx;

  let stateClass = "";
  if (graded && correct) stateClass = "pqz-opt-correct";
  else if (graded && isSelected && !correct) stateClass = "pqz-opt-incorrect";
  else if (isSelected) stateClass = "pqz-opt-selected";

  return (
    <button
      className={`pqz-option ${stateClass}`}
      onClick={() => handleSelect(myIdx)}
      disabled={!canInteract}
      role={multiple ? "checkbox" : "radio"}
      aria-checked={isSelected}
      tabIndex={0}
    >
      <span className="pqz-option-indicator" aria-hidden="true">
        {graded && correct ? (
          "✓"
        ) : graded && isSelected && !correct ? (
          "✗"
        ) : isSelected ? (
          <span className="pqz-option-dot" />
        ) : null}
      </span>
      <span className="pqz-option-label">{children}</span>
    </button>
  );
}
