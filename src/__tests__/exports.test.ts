import { describe, it, expect } from "vitest";
import * as popizz from "../index";

/**
 * Locks in the public API surface.
 * If you're intentionally adding/removing an export, update this test.
 * If a test breaks unexpectedly, you may have introduced a breaking change.
 */
describe("public API surface", () => {
  it("exports all expected components", () => {
    expect(popizz.Quiz).toBeDefined();
    expect(popizz.MCQ).toBeDefined();
    expect(popizz.Option).toBeDefined();
    expect(popizz.TrueFalse).toBeDefined();
    expect(popizz.FillIn).toBeDefined();
    expect(popizz.Match).toBeDefined();
    expect(popizz.Pair).toBeDefined();
    expect(popizz.Explanation).toBeDefined();
  });

  it("exports storage adapters", () => {
    expect(popizz.LocalStorageAdapter).toBeDefined();
    expect(popizz.NoopAdapter).toBeDefined();
    expect(popizz.createDefaultStorage).toBeDefined();
  });

  it("exports utility functions", () => {
    expect(popizz.resetQuizCounter).toBeDefined();
    expect(typeof popizz.resetQuizCounter).toBe("function");
  });

  it("storage adapters can be instantiated", () => {
    expect(new popizz.LocalStorageAdapter()).toBeDefined();
    expect(new popizz.NoopAdapter()).toBeDefined();
    expect(popizz.createDefaultStorage()).toBeDefined();
  });
});
