import {
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
  type ReactNode,
} from "react";
import type { QuizProps, QuizStorage, QuizState } from "../types";
import { QuizContext } from "./context";
import { useQuizId } from "../utils";
import { createDefaultStorage } from "../storage/adapters";

const defaultStorage = createDefaultStorage();

export function Quiz({
  children,
  mode = "instant",
  id,
  storage,
  showScore = true,
}: QuizProps) {
  const quizId = useQuizId(id);
  const store = storage || defaultStorage;

  // Read saved state ONCE per quizId, synchronously, so children can use it on first render.
  const saved = useMemo<QuizState | null>(() => store.get(quizId), [quizId, store]);

  const [answers, setAnswers] = useState<Record<string, unknown>>(
    () => (saved?.answers as Record<string, unknown>) ?? {}
  );
  const [grades, setGrades] = useState<Record<string, boolean>>(
    () => saved?.grades ?? {}
  );
  const [submitted, setSubmitted] = useState<boolean>(() => saved?.submitted ?? false);

  const questionRegistry = useRef<Record<string, (v: unknown) => boolean>>({});
  const questionCounter = useRef(0);
  const isFirstWrite = useRef(true);
  // Tracking registered question count as state so the score recomputes
  // after children mount (e.g. after a remount restores graded state).
  const [registeredCount, setRegisteredCount] = useState(0);

  // Persist on state changes — but skip the very first commit so we don't
  // overwrite saved data with the just-restored values.
  useEffect(() => {
    if (isFirstWrite.current) {
      isFirstWrite.current = false;
      return;
    }
    const hasContent =
      Object.keys(answers).length > 0 ||
      Object.keys(grades).length > 0 ||
      submitted;
    if (hasContent) {
      store.set(quizId, { answers, grades, submitted, timestamp: Date.now() });
    } else {
      // Empty state (e.g. after reset) — purge any persisted data
      store.clear(quizId);
    }
  }, [answers, grades, submitted, quizId, store]);

  const registerQuestion = useCallback(
    (qId: string, grader: (v: unknown) => boolean) => {
      const isNew = !(qId in questionRegistry.current);
      questionRegistry.current[qId] = grader;
      if (isNew) {
        setRegisteredCount((c) => c + 1);
      }
    },
    []
  );

  const getQuestionIndex = useCallback(() => questionCounter.current++, []);

  const setAnswer = useCallback(
    (qId: string, value: unknown) => {
      setAnswers((prev) => ({ ...prev, [qId]: value }));
      if (mode === "instant") {
        const grader = questionRegistry.current[qId];
        if (grader) {
          setGrades((prev) => ({ ...prev, [qId]: grader(value) }));
        }
      }
    },
    [mode]
  );

  const submitAll = useCallback(() => {
    const newGrades: Record<string, boolean> = {};
    Object.entries(questionRegistry.current).forEach(([qId, fn]) => {
      newGrades[qId] = fn(answers[qId]);
    });
    setGrades(newGrades);
    setSubmitted(true);
  }, [answers]);

  const reset = useCallback(() => {
    setAnswers({});
    setGrades({});
    setSubmitted(false);
    questionCounter.current = 0;
    questionRegistry.current = {};
    setRegisteredCount(0);
  }, []);

  const totalQuestions = registeredCount;

  const correctCount = Object.values(grades).filter(Boolean).length;
  const allGraded =
    Object.keys(grades).length === totalQuestions && totalQuestions > 0;

  const ctx = useMemo(
    () => ({
      mode,
      answers,
      grades,
      submitted,
      setAnswer,
      registerQuestion,
      getQuestionIndex,
      submitAll,
      reset,
      quizId,
    }),
    [
      mode,
      answers,
      grades,
      submitted,
      setAnswer,
      registerQuestion,
      getQuestionIndex,
      submitAll,
      reset,
      quizId,
    ]
  );

  return (
    <QuizContext.Provider value={ctx}>
      <div className="pqz-root" data-mode={mode} role="region" aria-label="Quiz">
        <div className="pqz-header">
          <div className="pqz-header-pill">
            <span className="pqz-header-icon" aria-hidden="true">
              ?
            </span>
            <span>Check Your Understanding</span>
          </div>
          <button className="pqz-reset-btn" onClick={reset} aria-label="Reset quiz">
            ↻ Reset
          </button>
        </div>

        <div className="pqz-body">{children}</div>

        {mode === "batch" && !submitted && (
          <button className="pqz-submit-btn" onClick={submitAll}>
            Check All Answers
          </button>
        )}

        {showScore && allGraded && (
          <div
            className={`pqz-score ${correctCount === totalQuestions ? "pqz-score-perfect" : ""}`}
            role="status"
            aria-live="polite"
          >
            <span className="pqz-score-num">
              {correctCount}/{totalQuestions}
            </span>
            <span className="pqz-score-label">
              {correctCount === totalQuestions
                ? "Perfect score!"
                : correctCount === 0
                  ? "Keep studying!"
                  : "Good effort!"}
            </span>
          </div>
        )}
      </div>
    </QuizContext.Provider>
  );
}
