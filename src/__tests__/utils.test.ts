import { describe, it, expect } from "vitest";
import { shuffle, resetQuizCounter } from "../utils";

describe("shuffle", () => {
  it("returns an array of the same length", () => {
    const input = [1, 2, 3, 4, 5];
    expect(shuffle(input)).toHaveLength(5);
  });

  it("contains all the original elements", () => {
    const input = ["a", "b", "c", "d"];
    const shuffled = shuffle(input);
    expect(shuffled.sort()).toEqual(input.sort());
  });

  it("does not mutate the original array", () => {
    const input = [1, 2, 3];
    const snapshot = [...input];
    shuffle(input);
    expect(input).toEqual(snapshot);
  });

  it("handles an empty array", () => {
    expect(shuffle([])).toEqual([]);
  });

  it("handles a single-element array", () => {
    expect(shuffle([42])).toEqual([42]);
  });

  it("returns different orderings across runs (statistical)", () => {
    // With 8 items, the chance that 10 shuffles all return identical order
    // is astronomically small. This is a smoke test, not a correctness proof.
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const results = new Set(Array.from({ length: 10 }, () => shuffle(input).join(",")));
    expect(results.size).toBeGreaterThan(1);
  });
});

describe("resetQuizCounter", () => {
  it("is callable and returns void", () => {
    expect(resetQuizCounter).toBeTypeOf("function");
    expect(resetQuizCounter()).toBeUndefined();
  });
});
