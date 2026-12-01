// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { DragHandle } from "./index";

afterEach(cleanup);

describe("DragHandle", () => {
  test("is hidden from a screen reader, with a tooltip that names the row", () => {
    render(<DragHandle label="Coffee" />);
    const handle = screen.getByTitle("Drag Coffee");
    expect(handle.tagName).toBe("SPAN");
    expect(handle.getAttribute("aria-hidden")).toBe("true");
    expect(handle.getAttribute("data-disabled")).toBeNull();
    expect(handle.querySelector("svg")?.getAttribute("data-slot")).toBe("icon");
    // It is not a button and cannot get the focus: the keyboard way is MoveButtons.
    expect(screen.queryByRole("button", { hidden: true })).toBeNull();
    expect(handle.tabIndex).toBe(-1);
  });

  test("takes the drag props of useDragReorder", () => {
    const onDragStart = vi.fn();
    render(<DragHandle label="Coffee" draggable onDragStart={onDragStart} onDragEnd={() => undefined} />);
    const handle = screen.getByTitle("Drag Coffee");
    expect(handle.getAttribute("draggable")).toBe("true");
  });

  test("disabled: the drag props are left out, and data-disabled selects the look", () => {
    const onDragStart = vi.fn();
    render(<DragHandle label="Coffee" disabled draggable onDragStart={onDragStart} onDragEnd={() => undefined} />);
    const handle = screen.getByTitle("Drag Coffee");
    expect(handle.getAttribute("draggable")).toBeNull();
    expect(handle.getAttribute("data-disabled")).toBe("true");
    expect(handle.className).toContain("data-[disabled=true]:opacity-50");
  });

  test("labels: the tooltip in another language", () => {
    render(<DragHandle label="Café" labels={{ drag: (label) => `Arrastar ${label}` }} />);
    expect(screen.getByTitle("Arrastar Café")).toBeTruthy();
  });

  test("adds the app's className after the library's classes", () => {
    render(<DragHandle label="Coffee" className="ml-2 w-8" />);
    const classes = screen.getByTitle("Drag Coffee").className.split(" ");
    expect(classes.slice(-2)).toEqual(["ml-2", "w-8"]);
    // The app's "w-8" replaces the library's "w-5". The other classes of the library stay.
    expect(classes).not.toContain("w-5");
    expect(classes).toContain("cursor-grab");
  });

  test("passes other attributes to the element, and ref points to it", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<DragHandle ref={ref} id="handle-1" label="Coffee" />);
    const handle = screen.getByTitle("Drag Coffee");
    expect(handle.id).toBe("handle-1");
    expect(ref.current).toBe(handle);
  });

  test("renders on the server", () => {
    expect(renderToString(<DragHandle label="Coffee" />)).toMatch(
      /^<span aria-hidden="true" title="Drag Coffee" class="[^"]+"><svg class="size-4" data-slot="icon"/,
    );
  });
});
