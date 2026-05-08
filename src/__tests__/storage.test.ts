import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import {
  LocalStorageAdapter,
  NoopAdapter,
  createDefaultStorage,
} from "../storage/adapters";

describe("LocalStorageAdapter", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns null for a missing key", () => {
    const adapter = new LocalStorageAdapter();
    expect(adapter.get("missing")).toBeNull();
  });

  it("stores and retrieves a state object", () => {
    const adapter = new LocalStorageAdapter();
    const state = { answers: { q1: 0 }, grades: { q1: true }, submitted: false, timestamp: 0 };
    adapter.set("test", state);
    const retrieved = adapter.get("test");
    expect(retrieved?.answers).toEqual({ q1: 0 });
    expect(retrieved?.grades).toEqual({ q1: true });
    expect(retrieved?.submitted).toBe(false);
  });

  it("adds a fresh timestamp on every write", () => {
    const adapter = new LocalStorageAdapter();
    const before = Date.now();
    adapter.set("ts", { answers: {}, grades: {}, submitted: false, timestamp: 0 });
    const after = Date.now();
    const stored = adapter.get("ts");
    expect(stored?.timestamp).toBeGreaterThanOrEqual(before);
    expect(stored?.timestamp).toBeLessThanOrEqual(after);
  });

  it("uses the configured prefix", () => {
    const adapter = new LocalStorageAdapter("custom:");
    adapter.set("foo", { answers: {}, grades: {}, submitted: false, timestamp: 0 });
    expect(localStorage.getItem("custom:foo")).toBeTruthy();
    expect(localStorage.getItem("popizz:foo")).toBeNull();
  });

  it("clear removes a single key", () => {
    const adapter = new LocalStorageAdapter();
    adapter.set("a", { answers: {}, grades: {}, submitted: false, timestamp: 0 });
    adapter.set("b", { answers: {}, grades: {}, submitted: false, timestamp: 0 });
    adapter.clear("a");
    expect(adapter.get("a")).toBeNull();
    expect(adapter.get("b")).not.toBeNull();
  });

  it("clearAll removes only prefixed keys", () => {
    localStorage.setItem("unrelated", "keep me");
    const adapter = new LocalStorageAdapter();
    adapter.set("a", { answers: {}, grades: {}, submitted: false, timestamp: 0 });
    adapter.set("b", { answers: {}, grades: {}, submitted: false, timestamp: 0 });
    adapter.clearAll();
    expect(adapter.get("a")).toBeNull();
    expect(adapter.get("b")).toBeNull();
    expect(localStorage.getItem("unrelated")).toBe("keep me");
  });

  it("returns null on malformed JSON instead of throwing", () => {
    localStorage.setItem("popizz:bad", "{not valid json");
    const adapter = new LocalStorageAdapter();
    expect(adapter.get("bad")).toBeNull();
  });

  it("set degrades silently when localStorage throws", () => {
    const adapter = new LocalStorageAdapter();
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(() =>
      adapter.set("ok", { answers: {}, grades: {}, submitted: false, timestamp: 0 })
    ).not.toThrow();
    spy.mockRestore();
  });

  it("get degrades silently when localStorage.getItem throws", () => {
    const adapter = new LocalStorageAdapter();
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(adapter.get("any")).toBeNull();
    spy.mockRestore();
  });

  it("clear degrades silently when localStorage.removeItem throws", () => {
    const adapter = new LocalStorageAdapter();
    const spy = vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(() => adapter.clear("any")).not.toThrow();
    spy.mockRestore();
  });

  it("clearAll degrades silently when localStorage.removeItem throws", () => {
    const adapter = new LocalStorageAdapter();
    adapter.set("x", { answers: {}, grades: {}, submitted: false, timestamp: 0 });
    const spy = vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(() => adapter.clearAll()).not.toThrow();
    spy.mockRestore();
  });
});

describe("NoopAdapter", () => {
  it("get always returns null", () => {
    const adapter = new NoopAdapter();
    expect(adapter.get("anything")).toBeNull();
  });

  it("set is a no-op", () => {
    const adapter = new NoopAdapter();
    adapter.set("any", { answers: {}, grades: {}, submitted: false, timestamp: 0 });
    expect(adapter.get("any")).toBeNull();
  });

  it("clear and clearAll do not throw", () => {
    const adapter = new NoopAdapter();
    expect(() => adapter.clear("x")).not.toThrow();
    expect(() => adapter.clearAll()).not.toThrow();
  });
});

describe("createDefaultStorage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a LocalStorageAdapter when localStorage works", () => {
    const storage = createDefaultStorage();
    expect(storage).toBeInstanceOf(LocalStorageAdapter);
  });

  it("falls back to NoopAdapter when localStorage is unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("disabled");
    });
    const storage = createDefaultStorage();
    expect(storage).toBeInstanceOf(NoopAdapter);
  });
});
