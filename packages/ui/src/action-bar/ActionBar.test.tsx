// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Button } from "../button/index";
import { ActionBar } from "./index";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ActionBar", () => {
  test("renders a group with its buttons", () => {
    render(
      <ActionBar aria-label="Actions of the list">
        <Button>Add items</Button>
      </ActionBar>,
    );
    const group = screen.getByRole("group", { name: "Actions of the list" });
    expect(group.tagName).toBe("DIV");
    expect(screen.getByRole("button", { name: "Add items" }).parentElement).toBe(group);
  });

  test("a group without aria-label has no name", () => {
    render(
      <ActionBar>
        <Button>Add items</Button>
      </ActionBar>,
    );
    expect(screen.getByRole("group").getAttribute("aria-label")).toBeNull();
  });

  test("the children share the width in equal columns", () => {
    render(
      <ActionBar>
        <Button variant="secondary">History</Button>
        <Button>Add items</Button>
      </ActionBar>,
    );
    const group = screen.getByRole("group");
    expect(group.className).toContain("grid");
    expect(group.className).toContain("auto-cols-fr");
    expect(group.className).toContain("grid-flow-col");
  });

  test("is fixed at the bottom, above the safe area of the phone", () => {
    render(
      <ActionBar>
        <Button>Add items</Button>
      </ActionBar>,
    );
    const group = screen.getByRole("group");
    expect(group.className).toContain("fixed");
    expect(group.className).toContain("bottom-0");
    expect(group.className).toContain("env(safe-area-inset-bottom)");
  });

  test("warns in the console with more than 2 children", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <ActionBar>
        <Button>One</Button>
        <Button>Two</Button>
        <Button>Three</Button>
      </ActionBar>,
    );
    expect(warn).toHaveBeenCalledTimes(1);
  });

  test("does not warn with 1 or 2 children, and skips empty children", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <ActionBar>
        <Button>One</Button>
        {null}
        {false}
        <Button>Two</Button>
      </ActionBar>,
    );
    expect(warn).not.toHaveBeenCalled();
  });

  test("className, other props and ref go to the <div>", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ActionBar className="md:static" data-testid="bar" ref={ref}>
        <Button>Add items</Button>
      </ActionBar>,
    );
    const bar = screen.getByTestId("bar");
    expect(bar.className).toContain("md:static");
    expect(ref.current).toBe(bar);
  });

  test("renders on the server", () => {
    const html = renderToString(
      <ActionBar aria-label="Actions">
        <Button>Add items</Button>
      </ActionBar>,
    );
    expect(html).toContain('role="group"');
    expect(html).toContain("Add items");
  });
});
