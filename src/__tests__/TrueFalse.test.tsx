import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Quiz, TrueFalse, Explanation } from "../index";

beforeEach(() => {
  localStorage.clear();
});

describe("TrueFalse", () => {
  it("renders the question and both buttons", () => {
    render(
      <Quiz id="tf">
        <TrueFalse question="The earth is round." answer={true} />
      </Quiz>
    );
    expect(screen.getByText("The earth is round.")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "True" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "False" })).toBeInTheDocument();
  });

  it("uses radiogroup semantics", () => {
    render(
      <Quiz id="tf-aria">
        <TrueFalse question="Q?" answer={true} />
      </Quiz>
    );
    expect(screen.getAllByRole("radiogroup")).not.toHaveLength(0);
  });

  it("clicking True with answer=true grades correct", () => {
    render(
      <Quiz id="tf-true-true">
        <TrueFalse question="Q?" answer={true} />
      </Quiz>
    );
    fireEvent.click(screen.getByText("True"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("clicking False with answer=true grades incorrect", () => {
    render(
      <Quiz id="tf-false-true">
        <TrueFalse question="Q?" answer={true} />
      </Quiz>
    );
    fireEvent.click(screen.getByText("False"));
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument();
  });

  it("clicking False with answer=false grades correct", () => {
    render(
      <Quiz id="tf-false-false">
        <TrueFalse question="Q?" answer={false} />
      </Quiz>
    );
    fireEvent.click(screen.getByText("False"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("aria-checked reflects current selection", () => {
    render(
      <Quiz id="tf-aria-checked">
        <TrueFalse question="Q?" answer={true} />
      </Quiz>
    );
    const trueBtn = screen.getByRole("radio", { name: "True" });
    expect(trueBtn).toHaveAttribute("aria-checked", "false");
    fireEvent.click(trueBtn);
    expect(trueBtn).toHaveAttribute("aria-checked", "true");
  });

  it("locks both buttons after grading in instant mode", () => {
    render(
      <Quiz id="tf-lock" mode="instant">
        <TrueFalse question="Q?" answer={true} />
      </Quiz>
    );
    fireEvent.click(screen.getByText("True"));
    expect(screen.getByRole("radio", { name: "True" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "False" })).toBeDisabled();
  });

  it("renders explanation after grading", () => {
    render(
      <Quiz id="tf-explain">
        <TrueFalse question="Q?" answer={true}>
          <Explanation>Because reasons.</Explanation>
        </TrueFalse>
      </Quiz>
    );
    expect(screen.queryByText("Because reasons.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("True"));
    expect(screen.getByText("Because reasons.")).toBeInTheDocument();
  });
});
