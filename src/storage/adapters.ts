import type { QuizState, QuizStorage } from "../types";

/**
 * Persists quiz state to localStorage.
 * Default adapter — used automatically unless overridden.
 */
export class LocalStorageAdapter implements QuizStorage {
  private prefix: string;

  constructor(prefix = "popizz:") {
    this.prefix = prefix;
  }

  get(id: string): QuizState | null {
    try {
      const raw = localStorage.getItem(this.prefix + id);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  set(id: string, state: QuizState): void {
    try {
      localStorage.setItem(
        this.prefix + id,
        JSON.stringify({ ...state, timestamp: Date.now() })
      );
    } catch {
      // localStorage full or unavailable — degrade silently
    }
  }

  clear(id: string): void {
    try {
      localStorage.removeItem(this.prefix + id);
    } catch {}
  }

  clearAll(): void {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(this.prefix))
        .forEach((k) => localStorage.removeItem(k));
    } catch {}
  }
}

/**
 * No-op adapter — quiz works but nothing persists.
 * Used as fallback when localStorage is unavailable (SSR, private browsing, iframes).
 */
export class NoopAdapter implements QuizStorage {
  get(): null {
    return null;
  }
  set(): void {}
  clear(): void {}
  clearAll(): void {}
}

/**
 * Detects localStorage availability and returns the appropriate adapter.
 */
export function createDefaultStorage(): QuizStorage {
  try {
    const key = "__popizz_test__";
    localStorage.setItem(key, "1");
    localStorage.removeItem(key);
    return new LocalStorageAdapter();
  } catch {
    return new NoopAdapter();
  }
}
