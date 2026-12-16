// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { SkipLink, mainContentId } from "./index";

afterEach(cleanup);

describe("SkipLink", () => {
  test('renders a link named "Skip to content" to "#main-content"', () => {
    render(<SkipLink />);
    const link = screen.getByRole("link", { name: "Skip to content" });
    expect(link.getAttribute("href")).toBe(`#${mainContentId}`);
    expect(mainContentId).toBe("main-content");
  });

  test('"href" changes the target', () => {
    render(<SkipLink href="#page" />);
    expect(screen.getByRole("link", { name: "Skip to content" }).getAttribute("href")).toBe("#page");
  });

  test("the first Tab of the page focuses it", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SkipLink />
        <a href="/orders">Orders</a>
      </>,
    );
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Skip to content" }));
  });

  test("Enter on the link moves the focus to the element with the id of the link, and the address does not change", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SkipLink />
        <main id={mainContentId} tabIndex={-1}>
          The content
        </main>
      </>,
    );
    await user.tab();
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(screen.getByRole("main"));
    expect(window.location.hash).toBe("");
  });

  test('"href" with another id moves the focus to that element', async () => {
    const user = userEvent.setup();
    render(
      <>
        <SkipLink href="#page" />
        <div id="page" tabIndex={-1}>
          The page
        </div>
      </>,
    );
    await user.click(screen.getByRole("link"));
    expect(document.activeElement).toBe(screen.getByText("The page"));
  });

  test("without the element, a press is a normal press on a link, and the app's onClick runs first", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<SkipLink href="#missing" onClick={onClick} />);
    await user.click(screen.getByRole("link"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0]?.[0].defaultPrevented).toBe(false);
    expect(window.location.hash).toBe("#missing");
    window.location.hash = "";
  });

  test('"labels" changes the text', () => {
    render(<SkipLink labels={{ skipToContent: "Pular para o conteúdo" }} />);
    expect(screen.getByRole("link", { name: "Pular para o conteúdo" })).toBeDefined();
  });

  test("is hidden until it has the focus, with the focus ring", () => {
    render(<SkipLink />);
    const classes = screen.getByRole("link").className.split(" ");
    expect(classes).toContain("sr-only");
    expect(classes).toContain("focus:not-sr-only");
    expect(classes).toContain("focus-visible:outline-focus");
  });

  test("adds the app's className after the library's classes", () => {
    render(<SkipLink className="mt-4 bg-surface" />);
    const classes = screen.getByRole("link").className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "bg-surface"]);
    // The app's "bg-surface" replaces the library's "bg-primary". The other classes stay.
    expect(classes).not.toContain("bg-primary");
    expect(classes).toContain("sr-only");
  });

  test("passes other attributes to the link, and ref points to it", () => {
    const ref = createRef<HTMLAnchorElement>();
    render(<SkipLink ref={ref} id="skip" data-slot="skip-link" />);
    const link = screen.getByRole("link");
    expect(link.id).toBe("skip");
    expect(link.getAttribute("data-slot")).toBe("skip-link");
    expect(ref.current).toBe(link);
  });

  test("renders on the server", () => {
    expect(renderToString(<SkipLink />)).toMatch(/^<a href="#main-content" class="[^"]+">Skip to content<\/a>$/);
  });
});
