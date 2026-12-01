// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ComponentProps, MouseEvent } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { BackToListLink } from "./index";

afterEach(cleanup);

/** Stands for the link component of an app. It marks its links with data-app-link. */
function AppLink(props: ComponentProps<"a">) {
  return <a {...props} data-app-link="true" />;
}

describe("BackToListLink", () => {
  test("is a link named Back to the table, with the arrow as decoration", () => {
    render(<BackToListLink href="/products?product=12" />);
    const link = screen.getByRole("link", { name: "Back to the table" });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/products?product=12");
    const icon = link.querySelector("svg");
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(icon?.getAttribute("data-slot")).toBe("icon");
    expect(link.firstElementChild).toBe(icon);
  });

  test("labels: the app gives the text in its language", () => {
    render(<BackToListLink href="/produtos" labels={{ backToList: "Voltar para a tabela" }} />);
    expect(screen.getByRole("link", { name: "Voltar para a tabela" })).toBeDefined();
  });

  test("linkComponent renders the link", () => {
    render(<BackToListLink href="/products" linkComponent={AppLink} />);
    const link = screen.getByRole("link", { name: "Back to the table" });
    expect(link.getAttribute("data-app-link")).toBe("true");
    expect(link.getAttribute("href")).toBe("/products");
  });

  test("keyboard: Tab reaches the link, and Enter follows it", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: MouseEvent) => event.preventDefault());
    render(<BackToListLink href="/products" onClick={onClick} />);
    await user.tab();
    const link = screen.getByRole("link", { name: "Back to the table" });
    expect(document.activeElement).toBe(link);
    expect(link.className.split(" ")).toContain("focus-visible:outline-focus");
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test("className comes after the library's classes and replaces a class for the same property", () => {
    render(<BackToListLink href="/products" className="mt-2 text-brand" />);
    const classes = screen.getByRole("link").className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-2", "text-brand"]);
    expect(classes).not.toContain("text-secondary");
    expect(classes).toContain("text-sm");
  });

  test("another attribute and ref go to the link", () => {
    const ref = createRef<HTMLAnchorElement>();
    render(<BackToListLink href="/products" ref={ref} id="back" data-testid="back" />);
    const link = screen.getByTestId("back");
    expect(ref.current).toBe(link);
    expect(link.id).toBe("back");
  });

  test("renders on the server", () => {
    const html = renderToString(<BackToListLink href="/products" />);
    expect(html).toMatch(/^<a href="\/products" class="[^"]+"><svg/);
    expect(html).toContain("Back to the table</a>");
  });
});
