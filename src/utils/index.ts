import { useRef } from "react";

let globalCounter = 0;

/** Reset counter — called on page navigation in SPA contexts */
export function resetQuizCounter(): void {
  globalCounter = 0;
}

/**
 * Generates a stable quiz ID from the page path + a monotonic counter.
 * If an explicit ID is provided, uses that instead.
 */
export function useQuizId(explicitId?: string): string {
  const idRef = useRef<string | null>(null);

  if (idRef.current === null) {
    if (explicitId) {
      idRef.current = explicitId;
    } else {
      const path =
        typeof window !== "undefined" ? window.location.pathname : "ssr";
      idRef.current = `quiz:${path}:${globalCounter++}`;
    }
  }

  return idRef.current;
}

/**
 * Shuffles an array using Fisher-Yates.
 * Returns a new array — does not mutate.
 */
export function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
