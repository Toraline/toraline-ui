// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { Skeleton, SkeletonGroup, SkeletonValue } from "./index";

afterEach(cleanup);

describe("Skeleton", () => {
  test("is a gray block that a screen reader does not read", () => {
    const { container } = render(<Skeleton className="h-4 w-40" />);
    const shape = container.firstElementChild as HTMLElement;
    expect(shape.tagName).toBe("SPAN");
    expect(shape.getAttribute("data-slot")).toBe("skeleton");
    expect(shape.getAttribute("aria-hidden")).toBe("true");
    expect(shape.className.split(" ")).toEqual(
      expect.arrayContaining(["block", "rounded-md", "bg-muted", "h-4", "w-40"]),
    );
    expect(shape.textContent).toBe("");
  });

  test("moves only when the person allows motion", () => {
    const { container } = render(<Skeleton />);
    expect((container.firstElementChild as HTMLElement).className.split(" ")).toContain(
      "motion-safe:animate-pulse",
    );
  });

  test("adds the app's className after the library's classes", () => {
    const { container } = render(<Skeleton className="size-8 rounded-full" />);
    const classes = (container.firstElementChild as HTMLElement).className.split(" ");
    expect(classes.slice(-2)).toEqual(["size-8", "rounded-full"]);
    // The app's "rounded-full" replaces the library's "rounded-md". The other classes stay.
    expect(classes).not.toContain("rounded-md");
    expect(classes).toContain("bg-muted");
  });

  test("passes other attributes to the <span>, and ref points to it", () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(<Skeleton ref={ref} id="line-1" data-testid="line" />);
    const shape = container.firstElementChild as HTMLElement;
    expect(shape.id).toBe("line-1");
    expect(shape.getAttribute("data-testid")).toBe("line");
    expect(ref.current).toBe(shape);
  });

  test("keyboard: the shape does not get the focus", () => {
    const { container } = render(<Skeleton />);
    expect((container.firstElementChild as HTMLElement).tabIndex).toBe(-1);
  });

  test("renders on the server", () => {
    expect(renderToString(<Skeleton className="h-4 w-40" />)).toMatch(
      /^<span aria-hidden="true" class="[^"]+" data-slot="skeleton"><\/span>$/,
    );
  });
});

describe("SkeletonValue", () => {
  test("is a gray shape in a line of text, with a word that only a screen reader reads", () => {
    const { container } = render(
      <p>
        Checks: <SkeletonValue label="loading" />
      </p>,
    );
    expect(container.querySelector("p")?.textContent).toBe("Checks: loading");
    const shape = container.querySelector('[data-slot="skeleton-value"]') as HTMLElement;
    expect(shape.tagName).toBe("SPAN");
    expect(shape.className.split(" ")).toEqual(
      expect.arrayContaining(["inline-block", "align-middle", "rounded-md", "bg-muted", "motion-safe:animate-pulse"]),
    );
    const word = shape.firstElementChild as HTMLElement;
    expect(word.className).toBe("sr-only");
    expect(word.textContent).toBe("loading");
    // It announces nothing by itself: a SkeletonGroup, or the page, says once that the part is loading.
    expect(screen.queryByRole("status")).toBeNull();
  });

  test('the default label is "Loading", and the default size is one short value', () => {
    const { container } = render(<SkeletonValue />);
    const shape = container.firstElementChild as HTMLElement;
    expect(shape.textContent).toBe("Loading");
    expect(shape.className.split(" ")).toEqual(expect.arrayContaining(["h-4", "w-24"]));
  });

  test("takes the size the field gives it: the app's className replaces the default size", () => {
    const { container } = render(<SkeletonValue className="h-6 w-32" />);
    const classes = (container.firstElementChild as HTMLElement).className.split(" ");
    expect(classes.slice(-2)).toEqual(["h-6", "w-32"]);
    expect(classes).not.toContain("h-4");
    expect(classes).not.toContain("w-24");
    expect(classes).toContain("bg-muted");
  });

  test("passes other attributes to the <span>, and ref points to it", () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(<SkeletonValue ref={ref} id="checks" data-testid="value" />);
    const shape = container.firstElementChild as HTMLElement;
    expect(shape.id).toBe("checks");
    expect(shape.getAttribute("data-testid")).toBe("value");
    expect(ref.current).toBe(shape);
  });

  test("renders on the server", () => {
    expect(renderToString(<SkeletonValue label="loading" />)).toMatch(
      /^<span class="[^"]+" data-slot="skeleton-value"><span class="sr-only">loading<\/span><\/span>$/,
    );
  });
});

describe("SkeletonGroup", () => {
  test("is a status region named by its label, busy, with the shapes inside it", () => {
    render(
      <SkeletonGroup label="Loading the tasks.">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-24" />
      </SkeletonGroup>,
    );
    const group = screen.getByRole("status", { name: "Loading the tasks." });
    expect(group.tagName).toBe("DIV");
    expect(group.getAttribute("aria-busy")).toBe("true");
    expect(group.getAttribute("data-slot")).toBe("skeleton-group");
    expect(group.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(2);
  });

  test("the sentence is in the group for a screen reader only, and is what names the group", () => {
    render(
      <SkeletonGroup label="Loading the tasks.">
        <Skeleton />
      </SkeletonGroup>,
    );
    const group = screen.getByRole("status");
    const sentence = group.firstElementChild as HTMLElement;
    expect(sentence.getAttribute("data-slot")).toBe("label");
    expect(sentence.className).toBe("sr-only");
    expect(sentence.textContent).toBe("Loading the tasks.");
    expect(group.getAttribute("aria-labelledby")).toBe(sentence.id);
    expect(group.textContent).toBe("Loading the tasks.");
  });

  test("the shapes inside say nothing to a screen reader", () => {
    render(
      <SkeletonGroup label="Loading the tasks.">
        <Skeleton className="h-4 w-40" />
        <SkeletonValue label="loading" />
      </SkeletonGroup>,
    );
    const group = screen.getByRole("status");
    expect(group.querySelector('[data-slot="skeleton"]')?.getAttribute("aria-hidden")).toBe("true");
    // The word of a SkeletonValue is part of the text of the group, as in a line of text.
    expect(group.textContent).toBe("Loading the tasks.loading");
  });

  test("two groups on one page have different ids for their sentences", () => {
    render(
      <>
        <SkeletonGroup label="Loading the tasks.">
          <Skeleton />
        </SkeletonGroup>
        <SkeletonGroup label="Loading the repositories.">
          <Skeleton />
        </SkeletonGroup>
      </>,
    );
    const [first, second] = screen.getAllByRole("status");
    expect(first?.getAttribute("aria-labelledby")).not.toBe(second?.getAttribute("aria-labelledby"));
    expect(screen.getByRole("status", { name: "Loading the repositories." })).toBe(second);
  });

  test("className lays out the shapes: the group has no classes of its own", () => {
    const { container } = render(
      <SkeletonGroup label="Loading." className="flex flex-col gap-2">
        <Skeleton />
      </SkeletonGroup>,
    );
    expect((container.firstElementChild as HTMLElement).className).toBe("flex flex-col gap-2");
    cleanup();
    render(
      <SkeletonGroup label="Loading.">
        <Skeleton />
      </SkeletonGroup>,
    );
    expect(screen.getByRole("status").getAttribute("class")).toBeNull();
  });

  test("passes other attributes to the <div>, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SkeletonGroup ref={ref} label="Loading the tasks." id="tasks" data-testid="group">
        <Skeleton />
      </SkeletonGroup>,
    );
    const group = screen.getByRole("status");
    expect(group.id).toBe("tasks");
    expect(group.getAttribute("data-testid")).toBe("group");
    expect(ref.current).toBe(group);
  });

  test("keyboard: the group does not get the focus", () => {
    render(
      <SkeletonGroup label="Loading the tasks.">
        <Skeleton />
      </SkeletonGroup>,
    );
    expect(screen.getByRole("status").tabIndex).toBe(-1);
  });

  test("renders on the server", () => {
    expect(
      renderToString(
        <SkeletonGroup label="Loading the tasks." className="grid gap-2">
          <Skeleton className="h-4 w-40" />
        </SkeletonGroup>,
      ),
    ).toMatch(
      /^<div role="status" aria-busy="true" aria-labelledby="(«?[^"]+»?)" class="grid gap-2" data-slot="skeleton-group"><span id="\1" class="sr-only" data-slot="label">Loading the tasks\.<\/span><span aria-hidden="true" class="[^"]+" data-slot="skeleton"><\/span><\/div>$/,
    );
  });
});
