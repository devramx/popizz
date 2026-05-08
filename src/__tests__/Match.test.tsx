import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { Quiz, Match, Pair } from "../index";

beforeEach(() => {
  localStorage.clear();
});

/**
 * Note on testing strategy:
 * @dnd-kit drag interactions are difficult to simulate via React Testing Library's
 * synthetic events because dnd-kit relies on native PointerEvents with specific
 * coordinate data. For full DnD coverage, an end-to-end browser test (Playwright)
 * would be more appropriate.
 *
 * Here we focus on what we CAN reliably test in jsdom:
 *  - Pair data extraction
 *  - Initial render
 *  - Grading logic via direct state seeding through localStorage
 *  - Hint visibility
 *  - Answer chip display on incorrect grade
 */

describe("Match — rendering", () => {
  it("renders all left-side items", () => {
    render(
      <Quiz id="match-left">
        <Match question="Match these:">
          <Pair left="React" right="Library" />
          <Pair left="Webpack" right="Bundler" />
          <Pair left="Jest" right="Test Runner" />
        </Match>
      </Quiz>
    );
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("Webpack")).toBeInTheDocument();
    expect(screen.getByText("Jest")).toBeInTheDocument();
  });

  it("renders all right-side items (in some order)", () => {
    render(
      <Quiz id="match-right">
        <Match>
          <Pair left="A" right="Apple" />
          <Pair left="B" right="Banana" />
          <Pair left="C" right="Cherry" />
        </Match>
      </Quiz>
    );
    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.getByText("Banana")).toBeInTheDocument();
    expect(screen.getByText("Cherry")).toBeInTheDocument();
  });

  it("shows the optional question prompt", () => {
    render(
      <Quiz id="match-q">
        <Match question="Pair these up:">
          <Pair left="L" right="R" />
        </Match>
      </Quiz>
    );
    expect(screen.getByText("Pair these up:")).toBeInTheDocument();
  });

  it("shows the keyboard hint when interactable", () => {
    render(
      <Quiz id="match-hint">
        <Match>
          <Pair left="A" right="B" />
        </Match>
      </Quiz>
    );
    expect(screen.getByText(/Drag to reorder/)).toBeInTheDocument();
  });

  it("Pair component renders nothing on its own", () => {
    const { container } = render(<Pair left="x" right="y" />);
    expect(container.firstChild).toBeNull();
  });
});

describe("Match — grading via restored state", () => {
  it("grades correct order as right when restored from storage", () => {
    // Pre-seed storage with the correct order: matches the pair order exactly
    localStorage.setItem(
      "popizz:match-correct",
      JSON.stringify({
        answers: { "match-0": ["Library", "Bundler", "Test Runner"] },
        grades: { "match-0": true },
        submitted: false,
        timestamp: Date.now(),
      })
    );

    render(
      <Quiz id="match-correct">
        <Match>
          <Pair left="React" right="Library" />
          <Pair left="Webpack" right="Bundler" />
          <Pair left="Jest" right="Test Runner" />
        </Match>
      </Quiz>
    );

    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("shows correct-answer chips on wrong grade", () => {
    localStorage.setItem(
      "popizz:match-wrong",
      JSON.stringify({
        answers: { "match-0": ["Bundler", "Library", "Test Runner"] }, // swapped first two
        grades: { "match-0": false },
        submitted: false,
        timestamp: Date.now(),
      })
    );

    render(
      <Quiz id="match-wrong">
        <Match>
          <Pair left="React" right="Library" />
          <Pair left="Webpack" right="Bundler" />
          <Pair left="Jest" right="Test Runner" />
        </Match>
      </Quiz>
    );

    expect(screen.getByText("React → Library")).toBeInTheDocument();
    expect(screen.getByText("Webpack → Bundler")).toBeInTheDocument();
    expect(screen.getByText("Jest → Test Runner")).toBeInTheDocument();
  });

  it("hides the keyboard hint after grading", () => {
    localStorage.setItem(
      "popizz:match-hint-hide",
      JSON.stringify({
        answers: { "match-0": ["Library", "Bundler"] },
        grades: { "match-0": true },
        submitted: false,
        timestamp: Date.now(),
      })
    );

    render(
      <Quiz id="match-hint-hide">
        <Match>
          <Pair left="React" right="Library" />
          <Pair left="Webpack" right="Bundler" />
        </Match>
      </Quiz>
    );

    expect(screen.queryByText(/Drag to reorder/)).not.toBeInTheDocument();
  });
});

describe("Match — restored answer order", () => {
  it("uses the saved order rather than reshuffling", () => {
    // The user previously placed items in [Bundler, Library, Test Runner] order.
    // After remount, that same order should be visible regardless of shuffle randomness.
    localStorage.setItem(
      "popizz:match-restore",
      JSON.stringify({
        answers: { "match-0": ["Bundler", "Library", "Test Runner"] },
        grades: {},
        submitted: false,
        timestamp: Date.now(),
      })
    );

    const { container } = render(
      <Quiz id="match-restore">
        <Match>
          <Pair left="React" right="Library" />
          <Pair left="Webpack" right="Bundler" />
          <Pair left="Jest" right="Test Runner" />
        </Match>
      </Quiz>
    );

    // The right-side items should appear in saved order positionally.
    // We check that the first right-item rendered is "Bundler".
    const items = container.querySelectorAll(".pqz-match-item-label");
    expect(items[0]?.textContent).toBe("Bundler");
    expect(items[1]?.textContent).toBe("Library");
    expect(items[2]?.textContent).toBe("Test Runner");
  });
});
