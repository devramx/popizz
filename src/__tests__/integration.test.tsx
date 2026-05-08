import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  Quiz,
  MCQ,
  Option,
  TrueFalse,
  FillIn,
  Match,
  Pair,
  Explanation,
} from "../index";

beforeEach(() => {
  localStorage.clear();
});

describe("Integration — full quiz flow", () => {
  it("runs a complete instant-mode quiz with mixed question types", () => {
    render(
      <Quiz id="integration-instant">
        <MCQ question="Pick A">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
        <TrueFalse question="True statement" answer={true} />
        <FillIn question="Type 'yes'" answer="yes" />
      </Quiz>
    );

    fireEvent.click(screen.getByText("A"));
    fireEvent.click(screen.getByText("True"));
    fireEvent.change(screen.getByPlaceholderText("Type your answer…"), {
      target: { value: "yes" },
    });
    fireEvent.click(screen.getByText("Check"));

    expect(screen.getByText("3/3")).toBeInTheDocument();
    expect(screen.getByText("Perfect score!")).toBeInTheDocument();
  });

  it("runs a complete batch-mode quiz", () => {
    render(
      <Quiz id="integration-batch" mode="batch">
        <MCQ question="Pick A">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
        <TrueFalse question="True statement" answer={true} />
      </Quiz>
    );

    // No grading happens during input
    fireEvent.click(screen.getByText("A"));
    fireEvent.click(screen.getByText("True"));
    expect(screen.queryByText("✓ Correct")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Check All Answers"));
    expect(screen.getAllByText("✓ Correct")).toHaveLength(2);
    expect(screen.getByText("2/2")).toBeInTheDocument();
  });

  it("score updates as questions are answered in instant mode", () => {
    render(
      <Quiz id="integration-progress">
        <MCQ question="Q1">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
        <MCQ question="Q2">
          <Option correct>X</Option>
          <Option>Y</Option>
        </MCQ>
      </Quiz>
    );

    // Score doesn't appear until all questions are graded
    fireEvent.click(screen.getByText("A"));
    expect(screen.queryByText(/\d+\/2/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("X"));
    expect(screen.getByText("2/2")).toBeInTheDocument();
  });

  it("multiple Quizzes on the same page maintain separate state", () => {
    render(
      <>
        <Quiz id="quiz-one">
          <MCQ question="Q1">
            <Option correct>One-A</Option>
            <Option>One-B</Option>
          </MCQ>
        </Quiz>
        <Quiz id="quiz-two">
          <MCQ question="Q1">
            <Option correct>Two-A</Option>
            <Option>Two-B</Option>
          </MCQ>
        </Quiz>
      </>
    );

    fireEvent.click(screen.getByText("One-A"));
    // Only first quiz should be graded
    expect(localStorage.getItem("popizz:quiz-one")).toBeTruthy();
    expect(localStorage.getItem("popizz:quiz-two")).toBeNull();

    fireEvent.click(screen.getByText("Two-B"));
    expect(localStorage.getItem("popizz:quiz-two")).toBeTruthy();
  });

  it("explanation appears at the right time during a multi-question flow", () => {
    render(
      <Quiz id="integration-explain">
        <MCQ question="Q1">
          <Option correct>A</Option>
          <Option>B</Option>
          <Explanation>Q1 explanation</Explanation>
        </MCQ>
        <MCQ question="Q2">
          <Option correct>X</Option>
          <Option>Y</Option>
          <Explanation>Q2 explanation</Explanation>
        </MCQ>
      </Quiz>
    );

    expect(screen.queryByText("Q1 explanation")).not.toBeInTheDocument();
    expect(screen.queryByText("Q2 explanation")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("A"));
    expect(screen.getByText("Q1 explanation")).toBeInTheDocument();
    expect(screen.queryByText("Q2 explanation")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("X"));
    expect(screen.getByText("Q2 explanation")).toBeInTheDocument();
  });
});

describe("Integration — Match grading inside a full quiz", () => {
  it("includes match grade in the overall score (correct path)", () => {
    localStorage.setItem(
      "popizz:integration-match",
      JSON.stringify({
        answers: { "match-1": ["L", "R"] },
        grades: {},
        submitted: false,
        timestamp: Date.now(),
      })
    );

    render(
      <Quiz id="integration-match">
        <MCQ question="Q1">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
        <Match>
          <Pair left="X" right="L" />
          <Pair left="Y" right="R" />
        </Match>
      </Quiz>
    );

    fireEvent.click(screen.getByText("A"));
    // Match was pre-seeded with correct order; now click Check Matches
    fireEvent.click(screen.getByText("Check Matches"));
    expect(screen.getByText("2/2")).toBeInTheDocument();
  });
});

describe("Integration — persistence across remount", () => {
  it("preserves answers when component is unmounted and remounted", () => {
    const Component = () => (
      <Quiz id="remount">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );

    const { unmount } = render(<Component />);
    fireEvent.click(screen.getByText("A"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();

    unmount();
    render(<Component />);
    // After remount, the state should be restored from localStorage
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
    expect(screen.getByText("1/1")).toBeInTheDocument();
  });
});
