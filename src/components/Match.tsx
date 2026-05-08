import { useEffect, useRef, useState, type ReactElement } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { MatchProps, PairProps } from "../types";
import { useQuizCtx } from "./context";
import { ResultBadge } from "./ResultBadge";
import { shuffle } from "../utils";

/** Render-less component — data is extracted by <Match> parent */
export function Pair(_props: PairProps): null {
  return null;
}

interface SortableItemProps {
  id: string;
  label: string;
  disabled: boolean;
  isCorrect?: boolean;
  isWrong?: boolean;
}

function SortableItem({ id, label, disabled, isCorrect, isWrong }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.9 : 1,
  };

  let cls = "pqz-match-dnd-item";
  if (isDragging) cls += " dragging";
  if (isCorrect) cls += " match-correct";
  if (isWrong) cls += " match-wrong";
  if (disabled) cls += " match-disabled";

  return (
    <div ref={setNodeRef} style={style} className={cls} {...attributes} {...listeners}>
      {!disabled && (
        <span className="pqz-match-grip" aria-hidden="true">
          ⠿
        </span>
      )}
      <span className="pqz-match-item-label">{label}</span>
      {isCorrect !== undefined && (
        <span className={`pqz-match-icon ${isCorrect ? "correct" : "incorrect"}`}>
          {isCorrect ? "✓" : "✗"}
        </span>
      )}
    </div>
  );
}

export function Match({ question, children }: MatchProps) {
  const { setAnswer, registerQuestion, getQuestionIndex, grades, answers, mode, submitted } =
    useQuizCtx();

  const qId = useRef<string | null>(null);
  if (qId.current === null) qId.current = `match-${getQuestionIndex()}`;
  const id = qId.current;

  // Extract pair data from children
  const pairs: { left: string; right: string }[] = [];
  const kids = Array.isArray(children) ? children : [children];
  kids.forEach((child: any) => {
    if (child?.type === Pair) {
      pairs.push({ left: child.props.left, right: child.props.right });
    }
  });

  // Shuffled right-side order — restored from saved answer if present.
  // Reading answers[id] synchronously is safe because Quiz lazy-initializes
  // its state from storage, so by the time Match renders, answers is hydrated.
  const [rightOrder, setRightOrder] = useState<string[]>(() => {
    const saved = answers[id];
    if (saved && Array.isArray(saved)) return saved as string[];
    return shuffle(pairs.map((p) => p.right));
  });

  // Register grader
  useEffect(() => {
    registerQuestion(id, (val: unknown) => {
      if (!val || !Array.isArray(val)) return false;
      return pairs.every((p, i) => (val as string[])[i] === p.right);
    });
  }, [id, pairs.length, registerQuestion]);

  const graded = grades[id] !== undefined;
  const canInteract = mode === "instant" ? !graded : !submitted;

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = rightOrder.indexOf(active.id as string);
    const newIndex = rightOrder.indexOf(over.id as string);
    const newOrder = arrayMove(rightOrder, oldIndex, newIndex);
    setRightOrder(newOrder);
    // In batch mode, persist progress without grading.
    // In instant mode, defer until the user clicks "Check Matches".
    if (mode === "batch") {
      setAnswer(id, newOrder);
    }
  };

  const handleSubmitInstant = () => {
    if (mode === "instant") setAnswer(id, rightOrder);
  };

  return (
    <div
      className={`pqz-question ${graded ? (grades[id] ? "pqz-q-correct" : "pqz-q-incorrect") : ""}`}
      role="group"
      aria-labelledby={`q-${id}`}
    >
      {question && (
        <p className="pqz-question-text" id={`q-${id}`}>
          {question}
        </p>
      )}
      {canInteract && (
        <p className="pqz-match-hint">
          Drag to reorder, or use keyboard: Tab to focus, Space to grab, Arrow keys to move
        </p>
      )}

      <div className="pqz-match-dnd-grid">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={rightOrder} strategy={verticalListSortingStrategy}>
            {pairs.map((pair, i) => {
              const rightItem = rightOrder[i];
              const isCorrect = graded ? rightItem === pair.right : undefined;
              const isWrong = graded ? rightItem !== pair.right : undefined;

              return (
                <div key={pair.left} className="pqz-match-dnd-row">
                  <span className="pqz-match-left">{pair.left}</span>
                  <span className="pqz-match-arrow" aria-hidden="true">
                    ↔
                  </span>
                  <SortableItem
                    id={rightItem}
                    label={rightItem}
                    disabled={!canInteract}
                    isCorrect={graded ? isCorrect : undefined}
                    isWrong={graded ? isWrong : undefined}
                  />
                </div>
              );
            })}
          </SortableContext>
        </DndContext>
      </div>

      {graded && pairs.some((p, i) => rightOrder[i] !== p.right) && (
        <div className="pqz-match-answers">
          {pairs.map((p) => (
            <span key={p.left} className="pqz-match-answer-chip">
              {p.left} → {p.right}
            </span>
          ))}
        </div>
      )}

      {mode === "instant" && !graded && (
        <button className="pqz-fillin-submit" onClick={handleSubmitInstant} style={{ marginTop: 12 }}>
          Check Matches
        </button>
      )}
      {graded && <ResultBadge correct={grades[id]} />}
    </div>
  );
}
