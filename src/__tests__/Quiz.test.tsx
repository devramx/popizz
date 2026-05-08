import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Quiz, MCQ, Option, TrueFalse, NoopAdapter } from "../index";
import type { QuizStorage, QuizState } from "../index";

beforeEach(() => {
  localStorage.clear();
});

describe("Quiz root", () => {
  it("renders the header pill and reset button", () => {
    render(
      <Quiz id="test">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    expect(screen.getByText("Check Your Understanding")).toBeInTheDocument();
    expect(screen.getByLabelText("Reset quiz")).toBeInTheDocument();
  });

  it("has region role with quiz label", () => {
    render(
      <Quiz id="test">
        <MCQ question="Q?">
          <Option correct>A</Option>
        </MCQ>
      </Quiz>
    );
    expect(screen.getByRole("region", { name: "Quiz" })).toBeInTheDocument();
  });

  it("uses an explicit id", () => {
    render(
      <Quiz id="my-explicit-id">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    expect(localStorage.getItem("popizz:my-explicit-id")).toBeTruthy();
  });

  it("auto-generates an id when none is provided", () => {
    render(
      <Quiz>
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    const keys = Object.keys(localStorage).filter((k) => k.startsWith("popizz:quiz:"));
    expect(keys.length).toBeGreaterThan(0);
  });

  it("hides the score when showScore is false", () => {
    render(
      <Quiz id="no-score" showScore={false}>
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    expect(screen.queryByText("Perfect score!")).not.toBeInTheDocument();
  });

  it("shows score when all questions are graded", () => {
    render(
      <Quiz id="score-test">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    expect(screen.getByText("1/1")).toBeInTheDocument();
    expect(screen.getByText("Perfect score!")).toBeInTheDocument();
  });

  it("shows partial-credit label when some answers are wrong", () => {
    render(
      <Quiz id="partial">
        <MCQ question="Q1">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
        <TrueFalse question="Q2" answer={true} />
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    fireEvent.click(screen.getByText("False"));
    expect(screen.getByText("1/2")).toBeInTheDocument();
    expect(screen.getByText("Good effort!")).toBeInTheDocument();
  });

  it("shows zero-correct label when nothing is right", () => {
    render(
      <Quiz id="zero">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("B"));
    expect(screen.getByText("0/1")).toBeInTheDocument();
    expect(screen.getByText("Keep studying!")).toBeInTheDocument();
  });

  it("does not show submit button in instant mode", () => {
    render(
      <Quiz id="instant" mode="instant">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    expect(screen.queryByText("Check All Answers")).not.toBeInTheDocument();
  });

  it("shows submit button in batch mode until submitted", () => {
    render(
      <Quiz id="batch" mode="batch">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    expect(screen.getByText("Check All Answers")).toBeInTheDocument();
    fireEvent.click(screen.getByText("A"));
    fireEvent.click(screen.getByText("Check All Answers"));
    expect(screen.queryByText("Check All Answers")).not.toBeInTheDocument();
  });

  it("reset clears answers and grades from the UI", () => {
    render(
      <Quiz id="reset-test">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Reset quiz"));
    expect(screen.queryByText("✓ Correct")).not.toBeInTheDocument();
    expect(screen.queryByText("1/1")).not.toBeInTheDocument();
  });

  it("reset clears localStorage for that quiz", () => {
    render(
      <Quiz id="reset-storage">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    expect(localStorage.getItem("popizz:reset-storage")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Reset quiz"));
    expect(localStorage.getItem("popizz:reset-storage")).toBeNull();
  });

  it("restores prior answers from localStorage on mount", () => {
    // Pre-seed storage as if a user answered earlier
    const state: QuizState = {
      answers: { "mcq-0": 0 },
      grades: { "mcq-0": true },
      submitted: false,
      timestamp: Date.now(),
    };
    localStorage.setItem("popizz:resume", JSON.stringify(state));

    render(
      <Quiz id="resume">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );

    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("uses a custom storage adapter", () => {
    const writes: { id: string; state: QuizState }[] = [];
    const customStorage: QuizStorage = {
      get: () => null,
      set: (id, state) => writes.push({ id, state }),
      clear: () => {},
      clearAll: () => {},
    };

    render(
      <Quiz id="custom-storage" storage={customStorage}>
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));

    expect(writes.length).toBeGreaterThan(0);
    expect(writes[writes.length - 1].id).toBe("custom-storage");
    // Nothing should have been written to localStorage
    expect(localStorage.getItem("popizz:custom-storage")).toBeNull();
  });

  it("NoopAdapter prevents persistence", () => {
    render(
      <Quiz id="noop" storage={new NoopAdapter()}>
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    expect(localStorage.getItem("popizz:noop")).toBeNull();
  });
});
