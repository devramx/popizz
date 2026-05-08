interface ResultBadgeProps {
  correct: boolean;
  extra?: string | null;
  id?: string;
}

export function ResultBadge({ correct, extra, id }: ResultBadgeProps) {
  return (
    <div
      className={`pqz-result-badge ${correct ? "correct" : "incorrect"}`}
      role="status"
      aria-live="polite"
      id={id}
    >
      {correct ? "✓ Correct" : `✗ Incorrect${extra ? ` — ${extra}` : ""}`}
    </div>
  );
}
