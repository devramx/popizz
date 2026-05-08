import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Quiz, MCQ, Option } from "../index";

beforeEach(() => {
  localStorage.clear();
});

describe("MCQ — single select", () => {
  it("renders the question and all options", () => {
    render(
      <Quiz id="single">
        <MCQ question="Best language?">
          <Option correct>TypeScript</Option>
          <Option>JavaScript</Option>
          <Option>Java</Option>
        </MCQ>
      </Quiz>
    );

    expect(screen.getByText("Best language?")).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("JavaScript")).toBeInTheDocument();
    expect(screen.getByText("Java")).toBeInTheDocument();
  });

  it("uses radio role for single-select options", () => {
    render(
      <Quiz id="radio">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(2);
  });

  it("aria-checked reflects selection", () => {
    render(
      <Quiz id="aria">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    const a = screen.getByRole("radio", { name: /A/ });
    expect(a).toHaveAttribute("aria-checked", "false");
    fireEvent.click(a);
    expect(a).toHaveAttribute("aria-checked", "true");
  });

  it("grades the correct option as right", () => {
    render(
      <Quiz id="correct">
        <MCQ question="Q?">
          <Option correct>Right</Option>
          <Option>Wrong</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("Right"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("grades a wrong option as incorrect", () => {
    render(
      <Quiz id="wrong">
        <MCQ question="Q?">
          <Option correct>Right</Option>
          <Option>Wrong</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("Wrong"));
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument();
  });

  it("disables further interaction once graded in instant mode", () => {
    render(
      <Quiz id="locked" mode="instant">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    const b = screen.getByRole("radio", { name: /B/ });
    expect(b).toBeDisabled();
  });

  it("allows changing selection in batch mode before submit", () => {
    render(
      <Quiz id="batch-change" mode="batch">
        <MCQ question="Q?">
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    fireEvent.click(screen.getByText("B"));
    // No grading yet
    expect(screen.queryByText("✓ Correct")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("Check All Answers"));
    // Final answer was B (wrong)
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument();
  });
});

describe("MCQ — multi select", () => {
  it("uses checkbox role for multi-select options", () => {
    render(
      <Quiz id="multi-role">
        <MCQ question="Q?" multiple>
          <Option correct>A</Option>
          <Option correct>B</Option>
          <Option>C</Option>
        </MCQ>
      </Quiz>
    );
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
  });

  it("grades all-correct selection as right", () => {
    render(
      <Quiz id="multi-all" mode="batch">
        <MCQ question="Q?" multiple>
          <Option correct>A</Option>
          <Option correct>B</Option>
          <Option>C</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    fireEvent.click(screen.getByText("B"));
    fireEvent.click(screen.getByText("Check All Answers"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("grades a partial selection as wrong", () => {
    render(
      <Quiz id="multi-partial" mode="batch">
        <MCQ question="Q?" multiple>
          <Option correct>A</Option>
          <Option correct>B</Option>
          <Option>C</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    fireEvent.click(screen.getByText("Check All Answers"));
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument();
  });

  it("grades selection with extra wrong option as wrong", () => {
    render(
      <Quiz id="multi-extra" mode="batch">
        <MCQ question="Q?" multiple>
          <Option correct>A</Option>
          <Option correct>B</Option>
          <Option>C</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("A"));
    fireEvent.click(screen.getByText("B"));
    fireEvent.click(screen.getByText("C"));
    fireEvent.click(screen.getByText("Check All Answers"));
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument();
  });

  it("toggling an option removes it from selection", () => {
    render(
      <Quiz id="multi-toggle" mode="batch">
        <MCQ question="Q?" multiple>
          <Option correct>A</Option>
          <Option correct>B</Option>
        </MCQ>
      </Quiz>
    );
    const a = screen.getByText("A");
    fireEvent.click(a);
    fireEvent.click(a); // toggle off
    fireEvent.click(screen.getByText("B"));
    fireEvent.click(screen.getByText("Check All Answers"));
    // Only B selected, missing A — wrong
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument();
  });

  it("treats empty selection as wrong on grade", () => {
    render(
      <Quiz id="multi-empty" mode="batch">
        <MCQ question="Q?" multiple>
          <Option correct>A</Option>
          <Option>B</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("Check All Answers"));
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument();
  });
});

describe("MCQ — visual states after grade", () => {
  it("marks the correct option visually after grading", () => {
    render(
      <Quiz id="visual-correct">
        <MCQ question="Q?">
          <Option correct>Right</Option>
          <Option>Wrong</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("Wrong"));
    const right = screen.getByRole("radio", { name: /Right/ });
    expect(right.className).toContain("pqz-opt-correct");
  });

  it("marks the chosen wrong option visually after grading", () => {
    render(
      <Quiz id="visual-wrong">
        <MCQ question="Q?">
          <Option correct>Right</Option>
          <Option>Wrong</Option>
        </MCQ>
      </Quiz>
    );
    fireEvent.click(screen.getByText("Wrong"));
    const wrong = screen.getByRole("radio", { name: /Wrong/ });
    expect(wrong.className).toContain("pqz-opt-incorrect");
  });
});
