// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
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

  describe("the number of an item", () => {
    const cartItem: BottomNavItem = { label: "Cart", href: "/cart", icon: HomeIcon, count: 3, countLabel: "3 items" };

    test.each([
      ["another page is open", "/"],
      ["its page is open", "/cart"],
    ])("shows at the corner of the icon, and a screen reader says it after the name: %s", (_state, currentPath) => {
      render(<BottomNav items={[...items, cartItem]} aria-label="Main menu" currentPath={currentPath} />);
      const link = screen.getByRole("link", { name: "Cart, 3 items" });
      expect(link.querySelector('[data-slot="count"]')?.textContent).toBe("3");
    });

    test("the ring has the color behind the icon: the bar, or the pill of the current item", () => {
      const { rerender } = render(<BottomNav items={[cartItem]} aria-label="Main menu" currentPath="/" />);
      const countClass = () => document.querySelector('[data-slot="count"]')?.className;
      expect(countClass()).toContain("ring-(color:--bg-surface)");
      rerender(<BottomNav items={[cartItem]} aria-label="Main menu" currentPath="/cart" />);
      expect(countClass()).toContain("ring-(color:--bg-inverse)");
    });

    test("with 0, no number shows and the name is the label alone", () => {
      const emptyCart: BottomNavItem = { ...cartItem, count: 0, countLabel: "0 items" };
      render(<BottomNav items={[emptyCart]} aria-label="Main menu" currentPath="/" />);
      expect(screen.getByRole("link", { name: "Cart" }).querySelector('[data-slot="count"]')).toBeNull();
    });

    test("an item without a count shows only its icon", () => {
      render(<BottomNav items={items} aria-label="Main menu" currentPath="/" />);
      expect(document.querySelector('[data-slot="count"]')).toBeNull();
    });

    test("the types refuse a count with no text for a screen reader", () => {
      // @ts-expect-error "countLabel" is required with "count".
      const withoutLabel: BottomNavItem = { label: "Cart", href: "/cart", icon: HomeIcon, count: 3 };
      expect(withoutLabel).toBeDefined();
    });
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

  describe("an item with onClick", () => {
    test("is a button between the links, and a press, Enter and Space call the function", async () => {
      const user = userEvent.setup();
      const onLogOut = vi.fn();
      const menu: BottomNavItem[] = [items[0]!, { label: "Log out", onClick: onLogOut, icon: HomeIcon }, items[1]!];
      render(<BottomNav items={menu} aria-label="Main menu" currentPath="/" linkComponent={AppLink} />);
      const button = screen.getByRole("button", { name: "Log out" });
      expect(button.getAttribute("type")).toBe("button");
      expect(button.hasAttribute("data-app-link")).toBe(false);
      expect(screen.getAllByRole("listitem")[1]?.contains(button)).toBe(true);
      await user.click(button);
      await user.keyboard("{Enter}");
      await user.keyboard(" ");
      expect(onLogOut).toHaveBeenCalledTimes(3);
    });

    test.each([undefined, "/", "", "undefined"])("is never current, with currentPath %s", (currentPath) => {
      const menu: BottomNavItem[] = [{ label: "Log out", onClick: () => {}, icon: HomeIcon }];
      render(<BottomNav items={menu} aria-label="Main menu" currentPath={currentPath} />);
      const button = screen.getByRole("button", { name: "Log out" });
      expect(button.hasAttribute("aria-current")).toBe(false);
      expect(button.querySelector('[data-slot="pill"]')).toBeNull();
    });

    test("can have a count", () => {
      const menu: BottomNavItem[] = [
        { label: "Send", onClick: () => {}, icon: HomeIcon, count: 3, countLabel: "3 messages" },
      ];
      render(<BottomNav items={menu} aria-label="Main menu" />);
      expect(screen.getByRole("button", { name: "Send, 3 messages" })).toBeTruthy();
    });

    test("needs href or onClick, and never both", () => {
      // @ts-expect-error: an item needs one of the two.
      const neither: BottomNavItem = { label: "Log out", icon: HomeIcon };
      // @ts-expect-error: an item cannot have the two.
      const both: BottomNavItem = { label: "Log out", icon: HomeIcon, href: "/", onClick: () => {} };
      expect([neither.label, both.label]).toEqual(["Log out", "Log out"]);
    });
  });
});
