import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Quiz, FillIn, Explanation } from "../index";

beforeEach(() => {
  localStorage.clear();
});

describe("FillIn — text mode", () => {
  it("renders question as a label tied to the input", () => {
    render(
      <Quiz id="fill-label">
        <FillIn question="Capital of France?" answer="Paris" />
      </Quiz>
    );
    const input = screen.getByLabelText("Capital of France?");
    expect(input).toBeInTheDocument();
  });

  it("grades correctly with case-insensitive comparison by default", () => {
    render(
      <Quiz id="fill-ci">
        <FillIn question="Capital?" answer="Paris" />
      </Quiz>
    );
    fireEvent.change(screen.getByPlaceholderText("Type your answer…"), {
      target: { value: "paris" },
    });
    fireEvent.click(screen.getByText("Check"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("respects caseSensitive when explicitly set", () => {
    render(
      <Quiz id="fill-cs">
        <FillIn question="Class name?" answer="Foo" caseSensitive />
      </Quiz>
    );
    fireEvent.change(screen.getByPlaceholderText("Type your answer…"), {
      target: { value: "foo" },
    });
    fireEvent.click(screen.getByText("Check"));
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument();
  });

  it("trims surrounding whitespace before comparing", () => {
    render(
      <Quiz id="fill-trim">
        <FillIn question="Q?" answer="hello" />
      </Quiz>
    );
    fireEvent.change(screen.getByPlaceholderText("Type your answer…"), {
      target: { value: "   hello   " },
    });
    fireEvent.click(screen.getByText("Check"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("treats empty input as incorrect (Check button disabled)", () => {
    render(
      <Quiz id="fill-empty">
        <FillIn question="Q?" answer="something" />
      </Quiz>
    );
    expect(screen.getByText("Check")).toBeDisabled();
  });

  it("submits on Enter key", () => {
    render(
      <Quiz id="fill-enter">
        <FillIn question="Q?" answer="yes" />
      </Quiz>
    );
    const input = screen.getByPlaceholderText("Type your answer…");
    fireEvent.change(input, { target: { value: "yes" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("regression: typing does not trigger premature grading", () => {
    // This was a real bug — every keystroke called setAnswer,
    // which graded immediately and disabled the input mid-word.
    render(
      <Quiz id="fill-typing">
        <FillIn question="Q?" answer="hello" />
      </Quiz>
    );
    const input = screen.getByPlaceholderText("Type your answer…");
    fireEvent.change(input, { target: { value: "h" } });
    fireEvent.change(input, { target: { value: "he" } });
    fireEvent.change(input, { target: { value: "hel" } });
    // No grading should have happened yet
    expect(screen.queryByText("✓ Correct")).not.toBeInTheDocument();
    expect(screen.queryByText(/Incorrect/)).not.toBeInTheDocument();
    expect(input).not.toBeDisabled();
  });
});

describe("FillIn — numeric mode", () => {
  it("grades exact numeric match as correct", () => {
    render(
      <Quiz id="num-exact">
        <FillIn question="Q?" answer={42} type="numeric" />
      </Quiz>
    );
    fireEvent.change(screen.getByPlaceholderText("Enter a number…"), {
      target: { value: "42" },
    });
    fireEvent.click(screen.getByText("Check"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("respects tolerance when value is within range", () => {
    render(
      <Quiz id="num-tol-in">
        <FillIn question="Q?" answer={3.14} type="numeric" tolerance={0.01} />
      </Quiz>
    );
    fireEvent.change(screen.getByPlaceholderText("Enter a number…"), {
      target: { value: "3.149" },
    });
    fireEvent.click(screen.getByText("Check"));
    // |3.149 - 3.14| = 0.009 < 0.01 → correct
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("rejects value outside tolerance", () => {
    render(
      <Quiz id="num-tol-out">
        <FillIn question="Q?" answer={3.14} type="numeric" tolerance={0.01} />
      </Quiz>
    );
    fireEvent.change(screen.getByPlaceholderText("Enter a number…"), {
      target: { value: "3.2" },
    });
    fireEvent.click(screen.getByText("Check"));
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument();
  });

  it("accepts string-typed numeric answers", () => {
    render(
      <Quiz id="num-str">
        <FillIn question="Q?" answer="404" type="numeric" />
      </Quiz>
    );
    fireEvent.change(screen.getByPlaceholderText("Enter a number…"), {
      target: { value: "404" },
    });
    fireEvent.click(screen.getByText("Check"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("shows the correct answer on incorrect submission", () => {
    render(
      <Quiz id="num-show">
        <FillIn question="Status?" answer="404" type="numeric" />
      </Quiz>
    );
    fireEvent.change(screen.getByPlaceholderText("Enter a number…"), {
      target: { value: "500" },
    });
    fireEvent.click(screen.getByText("Check"));
    expect(screen.getByText(/Answer: 404/)).toBeInTheDocument();
  });
});

describe("FillIn — batch mode", () => {
  it("does not grade until submitAll is called", () => {
    render(
      <Quiz id="fill-batch" mode="batch">
        <FillIn question="Q?" answer="yes" />
      </Quiz>
    );
    fireEvent.change(screen.getByPlaceholderText("Type your answer…"), {
      target: { value: "yes" },
    });
    expect(screen.queryByText("✓ Correct")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("Check All Answers"));
    expect(screen.getByText("✓ Correct")).toBeInTheDocument();
  });

  it("does not show inline Check button in batch mode", () => {
    render(
      <Quiz id="fill-batch-no-check" mode="batch">
        <FillIn question="Q?" answer="yes" />
      </Quiz>
    );
    expect(screen.queryByText("Check")).not.toBeInTheDocument();
    expect(screen.getByText("Check All Answers")).toBeInTheDocument();
  });
});

describe("FillIn — explanation", () => {
  it("renders an explanation after grading", () => {
    render(
      <Quiz id="fill-explain">
        <FillIn question="Q?" answer="yes">
          <Explanation>Because.</Explanation>
        </FillIn>
      </Quiz>
    );
    expect(screen.queryByText("Because.")).not.toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("Type your answer…"), {
      target: { value: "yes" },
    });
    fireEvent.click(screen.getByText("Check"));
    expect(screen.getByText("Because.")).toBeInTheDocument();
  });
});

describe("FillIn — persistence", () => {
  it("restores typed value from saved state", () => {
    localStorage.setItem(
      "popizz:fill-restore",
      JSON.stringify({
        answers: { "fill-0": "Paris" },
        grades: {},
        submitted: false,
        timestamp: Date.now(),
      })
    );

    render(
      <Quiz id="fill-restore">
        <FillIn question="Q?" answer="Paris" />
      </Quiz>
    );

    const input = screen.getByPlaceholderText("Type your answer…") as HTMLInputElement;
    expect(input.value).toBe("Paris");
  });
});

describe("FillIn — reset behavior", () => {
  it("clears the input when the parent quiz is reset", () => {
    render(
      <Quiz id="fill-reset">
        <FillIn question="Q?" answer="yes" />
      </Quiz>
    );
    const input = screen.getByPlaceholderText("Type your answer…") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "yes" } });
    fireEvent.click(screen.getByText("Check"));
    expect(input.value).toBe("yes");

    fireEvent.click(screen.getByLabelText("Reset quiz"));
    const inputAfter = screen.getByPlaceholderText("Type your answer…") as HTMLInputElement;
    expect(inputAfter.value).toBe("");
  });
});
