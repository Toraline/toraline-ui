// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { Card, cardElements, cardVariants } from "./index";

afterEach(cleanup);

describe("Card", () => {
  test("is a <div> with the subtle look when the app names no element and no variant", () => {
    render(<Card>One project</Card>);
    const card = screen.getByText("One project");
    expect(card.tagName).toBe("DIV");
    expect(card.getAttribute("data-variant")).toBe("subtle");
    expect(card.className.split(" ")).toEqual(
      expect.arrayContaining(["rounded-xl", "border", "p-4", "border-default", "bg-page"]),
    );
    expect(card.className.split(" ")).not.toContain("shadow-card");
    expect(card.className.split(" ")).not.toContain("bg-surface");
  });

  test.each(cardElements)('as="%s": the card is that element', (element) => {
    render(<Card as={element}>One item</Card>, {
      // An <li> is valid only inside a list.
      wrapper: element === "li" ? ({ children }) => <ul>{children}</ul> : undefined,
    });
    const card = screen.getByText("One item");
    expect(card.tagName).toBe(element.toUpperCase());
    expect(card.getAttribute("data-variant")).toBe("subtle");
  });

  test('as="article" and as="section" give the role a screen reader reads', () => {
    render(
      <>
        <Card as="article">A talk</Card>
        <Card as="section" aria-label="Payments">
          The payments
        </Card>
      </>,
    );
    expect(screen.getByRole("article").textContent).toBe("A talk");
    expect(screen.getByRole("region", { name: "Payments" }).textContent).toBe("The payments");
  });

  test.each(cardVariants)('has the variant "%s"', (variant) => {
    render(<Card variant={variant}>One item</Card>);
    expect(screen.getByText("One item").getAttribute("data-variant")).toBe(variant);
  });

  test("strong: its own surface, a border and the shadow of a card", () => {
    render(<Card variant="strong">One talk</Card>);
    const classes = screen.getByText("One talk").className.split(" ");
    expect(classes).toEqual(
      expect.arrayContaining(["rounded-xl", "border", "p-4", "border-default", "bg-surface", "shadow-card"]),
    );
    expect(classes).not.toContain("bg-page");
  });

  test("subtle: the color of the page, a pale border and no shadow", () => {
    render(<Card variant="subtle">One task</Card>);
    const classes = screen.getByText("One task").className.split(" ");
    expect(classes).toEqual(expect.arrayContaining(["border", "border-default", "bg-page"]));
    expect(classes).not.toContain("shadow-card");
  });

  test("keyboard: the card does not get the focus; the focus goes to what is inside it", () => {
    render(
      <Card>
        <a href="/talk">Open the talk</a>
      </Card>,
    );
    const card = screen.getByRole("link", { name: "Open the talk" }).parentElement as HTMLElement;
    expect(card.tabIndex).toBe(-1);
  });

  test("adds the app's className after the library's classes", () => {
    render(<Card className="flex flex-col gap-3 rounded-lg p-6">One item</Card>);
    const classes = screen.getByText("One item").className.split(" ");
    expect(classes.slice(-5)).toEqual(["flex", "flex-col", "gap-3", "rounded-lg", "p-6"]);
    // The app's "rounded-lg" replaces the library's "rounded-xl", and "p-6" replaces "p-4". The other classes stay.
    expect(classes).not.toContain("rounded-xl");
    expect(classes).not.toContain("p-4");
    expect(classes).toContain("border-default");
    expect(classes).toContain("bg-page");
  });

  test("passes other attributes to the element, and ref points to it", () => {
    const ref = createRef<HTMLElement>();
    render(
      <ul>
        <Card as="li" ref={ref} id="task-1" aria-labelledby="task-1-title" data-testid="card">
          <h3 id="task-1-title">Buy the flowers</h3>
        </Card>
      </ul>,
    );
    const card = screen.getByRole("listitem", { name: "Buy the flowers" });
    expect(card.id).toBe("task-1");
    expect(card.getAttribute("data-testid")).toBe("card");
    expect(ref.current).toBe(card);
  });

  test("renders on the server", () => {
    expect(renderToString(<Card>One item</Card>)).toMatch(
      /^<div class="[^"]+" data-variant="subtle">One item<\/div>$/,
    );
    expect(
      renderToString(
        <Card as="article" variant="strong">
          One talk
        </Card>,
      ),
    ).toMatch(/^<article class="[^"]+" data-variant="strong">One talk<\/article>$/);
  });
});
