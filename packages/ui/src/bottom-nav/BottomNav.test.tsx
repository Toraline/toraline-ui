// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { createRef } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { BottomNav } from "./index";
import type { BottomNavItem } from "./index";

afterEach(() => {
  cleanup();
});

/** A small icon component, with the props an icon of "lucide-react" accepts. */
function HomeIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return (
    <svg {...props} viewBox="0 0 24 24" data-testid="icon">
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

/** A link component of an app: it marks the element so a test can find it. */
function AppLink({ href, ...anchorProps }: ComponentProps<"a">) {
  return <a {...anchorProps} href={href} data-app-link="true" />;
}

const items: BottomNavItem[] = [
  { label: "Home", href: "/", icon: HomeIcon },
  { label: "Library", href: "/library", icon: HomeIcon },
  { label: "Lists", href: "/lists", icon: HomeIcon },
  { label: "Journal", href: "/journal", icon: HomeIcon },
];

describe("BottomNav", () => {
  test("renders a <nav> named by aria-label, with a list of links", () => {
    render(<BottomNav items={items} aria-label="Main menu" currentPath="/" />);
    const nav = screen.getByRole("navigation", { name: "Main menu" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["/", "/library", "/lists", "/journal"]);
    expect(nav.querySelector('[data-slot="list"]')?.tagName).toBe("UL");
  });

  test('the item of "currentPath" has aria-current="page" and the pill with its name', () => {
    render(<BottomNav items={items} aria-label="Main menu" currentPath="/lists" />);
    const current = screen.getByRole("link", { name: "Lists" });
    expect(current.getAttribute("aria-current")).toBe("page");
    const pill = current.querySelector('[data-slot="pill"]');
    expect(pill?.className).toContain("bg-inverse");
    expect(pill?.querySelector('[data-slot="label"]')?.className).not.toContain("sr-only");
    expect(screen.getAllByRole("link").filter((link) => link.getAttribute("aria-current") === "page")).toHaveLength(1);
  });

  test("on a page under an item, that item is current, as in TabNav", () => {
    render(<BottomNav items={items} aria-label="Main menu" currentPath="/library/shelf/3" />);
    expect(screen.getByRole("link", { name: "Library" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBeNull();
  });

  test("an exact item is current only on its own page", () => {
    const exactItems = items.map((item) => (item.href === "/library" ? { ...item, exact: true } : item));
    render(<BottomNav items={exactItems} aria-label="Main menu" currentPath="/library/shelf/3" />);
    expect(screen.queryByRole("link", { current: "page" })).toBeNull();
  });

  test("the other items show only the icon; the name is read by a screen reader", () => {
    render(<BottomNav items={items} aria-label="Main menu" currentPath="/" />);
    const other = screen.getByRole("link", { name: "Library" });
    expect(other.getAttribute("aria-current")).toBeNull();
    expect(other.querySelector('[data-slot="pill"]')).toBeNull();
    expect(other.querySelector('[data-slot="label"]')?.className).toContain("sr-only");
  });

  test("without currentPath no item is current", () => {
    render(<BottomNav items={items} aria-label="Main menu" />);
    expect(screen.queryByRole("link", { current: "page" })).toBeNull();
    expect(document.querySelector('[data-slot="pill"]')).toBeNull();
  });

  test("the icons are hidden from a screen reader", () => {
    render(<BottomNav items={items} aria-label="Main menu" currentPath="/" />);
    for (const icon of screen.getAllByTestId("icon")) {
      expect(icon.getAttribute("aria-hidden")).toBe("true");
    }
  });

  test("each item is at least 44 by 44 pixels, and the bar keeps the safe area", () => {
    render(<BottomNav items={items} aria-label="Main menu" currentPath="/" />);
    for (const link of screen.getAllByRole("link")) {
      expect(link.className).toContain("min-h-11");
      expect(link.className).toContain("min-w-11");
    }
    const nav = screen.getByRole("navigation");
    expect(nav.className).toContain("fixed");
    expect(nav.className).toContain("pb-[env(safe-area-inset-bottom)]");
  });

  test("linkComponent renders each link", () => {
    render(<BottomNav items={items} aria-label="Main menu" currentPath="/" linkComponent={AppLink} />);
    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("data-app-link")).toBe("true");
    }
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
  });

  test("className, other props and ref go to the <nav>", () => {
    const ref = createRef<HTMLElement>();
    render(<BottomNav items={items} aria-label="Main menu" className="md:hidden" data-testid="bar" ref={ref} />);
    const nav = screen.getByTestId("bar");
    expect(nav.tagName).toBe("NAV");
    expect(nav.className).toContain("md:hidden");
    expect(ref.current).toBe(nav);
  });

  test("renders on the server", () => {
    const html = renderToString(<BottomNav items={items} aria-label="Main menu" currentPath="/" />);
    expect(html).toContain('aria-label="Main menu"');
    expect(html).toContain('aria-current="page"');
  });
});
