// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { TopBar } from "./index";

afterEach(cleanup);

describe("TopBar", () => {
  test("renders a banner with the names of the module and of the page", () => {
    render(<TopBar moduleLabel="Juno management" pageLabel="Catalog" />);
    const bar = screen.getByRole("banner");
    expect(bar.tagName).toBe("HEADER");
    expect(screen.getByText("Juno management").getAttribute("data-slot")).toBe("module");
    expect(screen.getByText("Catalog").getAttribute("data-slot")).toBe("page");
  });

  test("shows only the name of the page when it is the name of the module", () => {
    render(<TopBar moduleLabel="Hours" pageLabel="Hours" />);
    expect(screen.getAllByText("Hours")).toHaveLength(1);
    expect(screen.getByText("Hours").getAttribute("data-slot")).toBe("page");
  });

  test("shows only the name of the page without a module", () => {
    render(<TopBar pageLabel="Home" />);
    expect(screen.getByText("Home").getAttribute("data-slot")).toBe("page");
    expect(document.querySelector('[data-slot="module"]')).toBeNull();
  });

  test('renders "action" at the right', () => {
    render(<TopBar pageLabel="Home" action={<button type="button">Notifications</button>} />);
    const button = screen.getByRole("button", { name: "Notifications" });
    expect(screen.getByRole("banner").lastElementChild).toBe(button);
  });

  test("has no breakpoint class: the shell decides where it is shown", () => {
    render(<TopBar pageLabel="Home" />);
    expect(screen.getByRole("banner").className).not.toMatch(/\blg:/);
  });

  test("adds the app's className after the library's classes", () => {
    render(<TopBar pageLabel="Home" className="mt-4 bg-page" />);
    const classes = screen.getByRole("banner").className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "bg-page"]);
    // The app's "bg-page" replaces the library's "bg-surface". The other classes stay.
    expect(classes).not.toContain("bg-surface");
    expect(classes).toContain("h-14");
  });

  test("passes other attributes to the header, and ref points to it", () => {
    const ref = createRef<HTMLElement>();
    render(<TopBar ref={ref} pageLabel="Home" id="bar" aria-label="Page" />);
    const bar = screen.getByRole("banner", { name: "Page" });
    expect(bar.id).toBe("bar");
    expect(ref.current).toBe(bar);
  });

  test("renders on the server", () => {
    expect(renderToString(<TopBar moduleLabel="Juno" pageLabel="Catalog" />)).toMatch(
      /^<header class="[^"]+"><div class="[^"]+" data-slot="titles"><p class="[^"]+" data-slot="module">Juno<\/p><p class="[^"]+" data-slot="page">Catalog<\/p><\/div><\/header>$/,
    );
  });
});
