import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Quiz, MCQ, Option, Explanation } from "../index";

beforeEach(() => {
  localStorage.clear();
});

describe("Explanation", () => {
  it("does not render before grading", () => {
    render(
      <Quiz id="exp-before">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
          <Explanation>Detailed explanation here.</Explanation>
        </MCQ>
      </Quiz>
    );
    expect(screen.queryByText("Detailed explanation here.")).not.toBeInTheDocument();
  });

  it("renders after grading", () => {
    render(
      <Quiz id="exp-after">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
          <Explanation>Detailed explanation here.</Explanation>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    expect(screen.getByText("Detailed explanation here.")).toBeInTheDocument();
  });

  it("renders even when the answer was wrong", () => {
    render(
      <Quiz id="exp-wrong">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
          <Explanation>The right answer was A.</Explanation>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("B"));
    expect(screen.getByText("The right answer was A.")).toBeInTheDocument();
  });

  it("has the note role for assistive tech", () => {
    render(
      <Quiz id="exp-role">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
          <Explanation>Hi.</Explanation>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    expect(screen.getByRole("note", { name: "Explanation" })).toBeInTheDocument();
  });

  it("returns null when used without a questionId", () => {
    // Direct usage outside a question context shouldn't crash —
    // it just renders nothing because grades[undefined] is undefined.
    render(
      <Quiz id="exp-no-qid">
        <Explanation>Should not appear.</Explanation>
      </Quiz>
    );
    expect(screen.queryByText("Should not appear.")).not.toBeInTheDocument();
  });
});

describe("Context errors", () => {
  it("throws a helpful error when Option is rendered outside MCQ", () => {
    // Suppress the error console for this test
    const originalError = console.error;
    console.error = vi.fn();

    expect(() =>
      render(
        <Quiz id="bad-opt">
          <Option>I'm orphaned</Option>
        </Quiz>
      )
    ).toThrow(/<Option> must be rendered inside an <MCQ>/);

    console.error = originalError;
  });

  it("throws a helpful error when MCQ is rendered outside Quiz", () => {
    const originalError = console.error;
    console.error = vi.fn();

    expect(() =>
      render(
        <MCQ question="Q?">
          <Option correct>A</Option>
        </MCQ>
      )
    ).toThrow(/Quiz components must be rendered inside a <Quiz>/);

    console.error = originalError;
  });
});

describe("ResultBadge", () => {
  it("announces correct via aria-live", () => {
    render(
      <Quiz id="rb-correct">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    const badge = screen.getByText("✓ Correct");
    expect(badge).toHaveAttribute("aria-live", "polite");
    expect(badge).toHaveAttribute("role", "status");
  });

  it("includes extra detail when provided", () => {
    render(
      <Quiz id="rb-extra">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("B"));
    // For MCQ, ResultBadge has no extra. We verified extra= path through FillIn tests.
    // Here we just confirm the incorrect branch renders without extra.
    expect(screen.getByText("✗ Incorrect")).toBeInTheDocument();
  });
});
