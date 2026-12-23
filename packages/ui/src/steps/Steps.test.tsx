// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { Steps } from "./index";

afterEach(cleanup);

const labels = ["Cart", "Address", "Payment", "Review"];

/** The class of the line of each step, in order. */
function lineClasses(): string[] {
  return screen.getAllByRole("listitem").map((step) => step.querySelector('[data-slot="line"]')?.className ?? "");
}

describe("Steps", () => {
  test("is an ordered list with a name, with the steps in order", () => {
    render(<Steps labels={labels} currentStep={2} aria-label="Steps of the order" />);
    const list = screen.getByRole("list", { name: "Steps of the order" });
    expect(list.tagName).toBe("OL");
    expect(screen.getAllByRole("listitem").map((step) => step.textContent)).toEqual(labels);
  });

  test('only the open step has aria-current="step" and the strong text', () => {
    render(<Steps labels={labels} currentStep={2} aria-label="Steps" />);
    const steps = screen.getAllByRole("listitem");
    expect(steps.map((step) => step.getAttribute("aria-current"))).toEqual([null, "step", null, null]);
    expect(steps.map((step) => step.className.includes("font-semibold"))).toEqual([false, true, false, false]);
  });

  test.each([
    [0, 0],
    [1, 1],
    [2, 2],
    [4, 4],
    [5, 4],
  ])("with currentStep %s, %s lines have the primary color", (currentStep, reached) => {
    render(<Steps labels={labels} currentStep={currentStep} aria-label="Steps" />);
    const lines = lineClasses();
    expect(lines.filter((line) => line.split(" ").includes("bg-primary"))).toHaveLength(reached);
    expect(lines.slice(reached).every((line) => line.includes("bg-(--border-default)"))).toBe(true);
  });

  test("when every step is done, no step is the open one", () => {
    const { container } = render(<Steps labels={labels} currentStep={5} aria-label="Steps" />);
    expect(container.querySelector("[aria-current]")).toBeNull();
  });

  test("two steps can have the same name", () => {
    render(<Steps labels={["Photo", "Photo"]} currentStep={1} aria-label="Steps" />);
    expect(screen.getAllByText("Photo")).toHaveLength(2);
  });

  test("has no link, no button, and nothing that gets the focus", () => {
    const { container } = render(<Steps labels={labels} currentStep={2} aria-label="Steps" />);
    expect(container.querySelector("a, button, [tabindex]")).toBeNull();
  });

  test("className, the other props and ref go to the <ol>", () => {
    const ref = createRef<HTMLOListElement>();
    render(<Steps ref={ref} id="order-steps" className="mt-4" labels={labels} currentStep={1} aria-label="Steps" />);
    expect(ref.current?.id).toBe("order-steps");
    expect(ref.current?.className.split(" ")).toContain("mt-4");
  });

  test("renders on the server", () => {
    expect(renderToString(<Steps labels={labels} currentStep={3} aria-label="Steps" />)).toContain('aria-current="step"');
  });
});
