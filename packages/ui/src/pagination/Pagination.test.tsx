// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Pagination } from "./index";

afterEach(cleanup);

/** Renders the component with the English texts, and returns the spy of "onPageChange". */
function renderPagination(page: number, pageCount: number) {
  const onPageChange = vi.fn();
  render(<Pagination page={page} pageCount={pageCount} onPageChange={onPageChange} />);
  return { onPageChange };
}

describe("Pagination", () => {
  test('is a <nav> named "Pagination", with the two buttons and the page between them', () => {
    renderPagination(2, 3);
    const nav = screen.getByRole("navigation", { name: "Pagination" });
    expect(nav.tagName).toBe("NAV");
    expect(nav.className.split(" ")).toEqual(expect.arrayContaining(["flex", "flex-wrap", "items-center", "gap-3"]));
    const previous = screen.getByRole("button", { name: "Previous" });
    const next = screen.getByRole("button", { name: "Next" });
    const status = screen.getByText("Page 2 of 3");
    expect(previous.getAttribute("data-slot")).toBe("previous");
    expect(next.getAttribute("data-slot")).toBe("next");
    expect(status.getAttribute("data-slot")).toBe("status");
    expect(Array.from(nav.children)).toEqual([previous, status, next]);
  });

  test('the buttons are the Button of the library, "secondary" and "sm"', () => {
    renderPagination(2, 3);
    for (const name of ["Previous", "Next"]) {
      const button = screen.getByRole("button", { name });
      expect(button.getAttribute("data-variant")).toBe("secondary");
      expect(button.getAttribute("data-size")).toBe("sm");
      expect(button.getAttribute("type")).toBe("button");
    }
  });

  test("the text between the buttons is quiet, small, and read aloud when it changes", () => {
    renderPagination(2, 3);
    const status = screen.getByText("Page 2 of 3");
    expect(status.tagName).toBe("SPAN");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.className.split(" ")).toEqual(expect.arrayContaining(["text-sm", "text-secondary"]));
  });

  test("a press on each button asks for the page after or the page before", async () => {
    const user = userEvent.setup();
    const { onPageChange } = renderPagination(2, 3);

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenLastCalledWith(3);

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
    expect(onPageChange).toHaveBeenCalledTimes(2);
  });

  test("first page: the button for the page before is disabled, and a press on it does nothing", async () => {
    const user = userEvent.setup();
    const { onPageChange } = renderPagination(1, 3);
    const previous = screen.getByRole("button", { name: "Previous" });
    expect(previous).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "Next" })).toHaveProperty("disabled", false);

    await user.click(previous);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  test("last page: the button for the page after is disabled, and a press on it does nothing", async () => {
    const user = userEvent.setup();
    const { onPageChange } = renderPagination(3, 3);
    const next = screen.getByRole("button", { name: "Next" });
    expect(next).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "Previous" })).toHaveProperty("disabled", false);

    await user.click(next);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  test("one page: it shows nothing", () => {
    const { container } = render(<Pagination page={1} pageCount={1} onPageChange={vi.fn()} />);
    expect(container.innerHTML).toBe("");
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  test("no page: it shows nothing", () => {
    const { container } = render(<Pagination page={1} pageCount={0} onPageChange={vi.fn()} />);
    expect(container.innerHTML).toBe("");
  });

  test("the keyboard: Tab moves between the two buttons; Enter and Space press the one with the focus", async () => {
    const user = userEvent.setup();
    const { onPageChange } = renderPagination(2, 3);
    const previous = screen.getByRole("button", { name: "Previous" });
    const next = screen.getByRole("button", { name: "Next" });

    await user.tab();
    expect(document.activeElement).toBe(previous);
    await user.keyboard("{Enter}");
    expect(onPageChange).toHaveBeenLastCalledWith(1);

    await user.tab();
    expect(document.activeElement).toBe(next);
    await user.keyboard(" ");
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    expect(onPageChange).toHaveBeenCalledTimes(2);
  });

  test("the keyboard: a disabled button is skipped by Tab", async () => {
    const user = userEvent.setup();
    renderPagination(1, 3);

    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }));
    await user.tab();
    expect(document.activeElement).toBe(document.body);
  });

  test("labels: the app gives its own texts, each one alone", () => {
    render(
      <Pagination
        page={2}
        pageCount={5}
        onPageChange={vi.fn()}
        labels={{
          navigation: "Pages of the list",
          previous: "Before",
          next: "After",
          status: (page, pageCount) => (
            <>
              <strong>{page}</strong> / {pageCount}
            </>
          ),
        }}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Pages of the list" });
    expect(screen.getByRole("button", { name: "Before" })).toBeDefined();
    expect(screen.getByRole("button", { name: "After" })).toBeDefined();
    expect(nav.querySelector('[data-slot="status"]')?.textContent).toBe("2 / 5");
    expect(nav.querySelector("strong")?.textContent).toBe("2");
  });

  test("labels: a text that is missing keeps its English default", () => {
    render(<Pagination page={2} pageCount={3} onPageChange={vi.fn()} labels={{ next: "After" }} />);
    screen.getByRole("navigation", { name: "Pagination" });
    screen.getByRole("button", { name: "Previous" });
    screen.getByRole("button", { name: "After" });
    screen.getByText("Page 2 of 3");
  });

  test("adds the app's className after the library's classes", () => {
    render(<Pagination page={2} pageCount={3} onPageChange={vi.fn()} className="mt-4 justify-center gap-6" />);
    const classes = screen.getByRole("navigation").className.split(" ");
    expect(classes.slice(-3)).toEqual(["mt-4", "justify-center", "gap-6"]);
    // The app's "gap-6" replaces the library's "gap-3". The other classes of the library stay.
    expect(classes).not.toContain("gap-3");
    expect(classes).toContain("flex-wrap");
  });

  test("passes other attributes to the <nav>, and ref points to it", () => {
    const ref = createRef<HTMLElement>();
    render(
      <Pagination
        ref={ref}
        page={2}
        pageCount={3}
        onPageChange={vi.fn()}
        id="talks-pages"
        aria-label="Pages of the talks"
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Pages of the talks" });
    expect(nav.id).toBe("talks-pages");
    expect(ref.current).toBe(nav);
  });

  test("renders on the server", () => {
    expect(renderToString(<Pagination page={1} pageCount={3} onPageChange={() => {}} />)).toMatch(
      /^<nav aria-label="Pagination" class="[^"]+"><button disabled="" data-slot="previous" type="button" class="[^"]+" data-variant="secondary" data-size="sm">Previous<\/button><span aria-live="polite" class="[^"]+" data-slot="status">Page 1 of 3<\/span><button data-slot="next" type="button" class="[^"]+" data-variant="secondary" data-size="sm">Next<\/button><\/nav>$/,
    );
  });
});
