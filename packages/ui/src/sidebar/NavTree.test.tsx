// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { NavTree } from "./index";
import type { NavSection } from "./index";

afterEach(cleanup);

/** A small icon component, with the props an icon of "lucide-react" accepts. */
function Icon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return <svg {...props} viewBox="0 0 24 24" />;
}

/** A link component of an app: it marks the element so a test can find it, and a press does not leave the page. */
function AppLink({ href, onClick, ...anchorProps }: ComponentProps<"a">) {
  return (
    <a
      {...anchorProps}
      href={href}
      data-app-link="true"
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    />
  );
}

const sections: NavSection[] = [
  {
    id: "prontera",
    label: "Prontera",
    items: [{ id: "timesheets", href: "/hours", label: "Hours", icon: Icon }],
  },
  {
    id: "juno",
    label: "Juno",
    items: [
      {
        id: "juno-management",
        href: "/juno",
        label: "Juno management",
        icon: Icon,
        children: [
          { href: "/juno/catalog", label: "Catalog" },
          { href: "/juno/stock", label: "Stock", badge: 3 },
        ],
      },
      {
        id: "events",
        href: "/events",
        label: "Events",
        icon: Icon,
        children: [{ href: "/events/agenda", label: "Agenda" }],
      },
    ],
  },
];

const accordion = () => screen.getByRole("button", { name: /^Juno management/ });

describe("NavTree", () => {
  test("renders the sections with their titles, the links and the accordion of the current app open", () => {
    render(<NavTree sections={sections} currentPath="/juno/stock/balances" />);

    expect(screen.getByRole("heading", { level: 2, name: "Prontera" })).toBeDefined();
    const juno = screen.getByRole("region", { name: "Juno" });
    expect(juno.tagName).toBe("SECTION");
    expect(screen.getByRole("link", { name: "Hours" }).getAttribute("href")).toBe("/hours");
    expect(screen.getByRole("link", { name: "Hours" }).getAttribute("aria-current")).toBeNull();

    const button = accordion();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-current")).toBe("true");
    // aria-controls names the list of the pages, which is inside the section of the app.
    const pages = document.getElementById(button.getAttribute("aria-controls") ?? "");
    expect(pages?.getAttribute("data-slot")).toBe("pages");
    expect(within(juno).getAllByRole("list")).toContain(pages);

    expect(screen.getByRole("link", { name: /^Stock\s*3 pending$/ }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Catalog" }).getAttribute("aria-current")).toBeNull();
    expect(pages?.querySelector('[data-slot="current-mark"]')).not.toBeNull();

    // The other accordion is closed, and it is not the current app.
    const events = screen.getByRole("button", { name: "Events" });
    expect(events.getAttribute("aria-expanded")).toBe("false");
    expect(events.getAttribute("aria-current")).toBeNull();
    expect(events.getAttribute("aria-controls")).toBeNull();
    expect(screen.queryByRole("link", { name: "Agenda" })).toBeNull();
  });

  test("a press on the button closes the accordion, and the dot says that a page has pending items", async () => {
    const user = userEvent.setup();
    render(<NavTree sections={sections} currentPath="/juno/stock" />);

    await user.click(accordion());
    expect(screen.queryByRole("link", { name: "Catalog" })).toBeNull();
    const button = screen.getByRole("button", { name: /^Juno management\s*with pending items$/ });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.querySelector('[data-slot="pending"]')).not.toBeNull();

    await user.click(button);
    expect(screen.getByRole("link", { name: "Catalog" })).toBeDefined();
    expect(accordion().querySelector('[data-slot="pending"]')).toBeNull();
  });

  test("an app without pending items has no dot when its accordion is closed", () => {
    render(<NavTree sections={sections} currentPath="/hours" />);
    const events = screen.getByRole("button", { name: "Events" });
    expect(events.querySelector('[data-slot="pending"]')).toBeNull();
  });

  test("keyboard: Tab reaches the button, Enter and Space open and close the accordion", async () => {
    const user = userEvent.setup();
    render(<NavTree sections={sections} currentPath="/hours" />);

    await user.tab();
    expect(screen.getByRole("link", { name: "Hours" })).toBe(document.activeElement);
    await user.tab();
    expect(accordion()).toBe(document.activeElement);
    expect(accordion().getAttribute("aria-expanded")).toBe("false");

    await user.keyboard("{Enter}");
    expect(accordion().getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "Catalog" })).toBeDefined();

    await user.keyboard(" ");
    expect(accordion().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("link", { name: "Catalog" })).toBeNull();

    // Tab goes on to the pages of an open accordion.
    await user.keyboard("{Enter}");
    await user.tab();
    expect(screen.getByRole("link", { name: "Catalog" })).toBe(document.activeElement);
  });

  test("the accordion of the new current app opens when the path moves to another app", () => {
    const { rerender } = render(<NavTree sections={sections} currentPath="/hours" />);
    expect(accordion().getAttribute("aria-expanded")).toBe("false");

    rerender(<NavTree sections={sections} currentPath="/juno/catalog" />);
    expect(accordion().getAttribute("aria-expanded")).toBe("true");
    expect(accordion().getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("link", { name: "Catalog" }).getAttribute("aria-current")).toBe("page");
  });

  test("an accordion a person closed stays closed while the path moves inside the same app", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<NavTree sections={sections} currentPath="/juno/catalog" />);

    await user.click(accordion());
    rerender(<NavTree sections={sections} currentPath="/juno/stock" />);
    expect(accordion().getAttribute("aria-expanded")).toBe("false");
  });

  test("the item of the current path is the one with the longest matching address", () => {
    const nested: NavSection[] = [
      {
        id: "all",
        label: "All",
        items: [
          { id: "hours", href: "/hours", label: "Hours", icon: Icon },
          { id: "providers", href: "/hours/providers", label: "Providers", icon: Icon },
        ],
      },
    ];
    render(<NavTree sections={nested} currentPath="/hours/providers/12" />);
    expect(screen.getByRole("link", { name: "Providers" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Hours" }).getAttribute("aria-current")).toBeNull();
  });

  test('"onNavigate" is called after a press on a link of an app and on a link of a page', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <NavTree sections={sections} currentPath="/juno/catalog" onNavigate={onNavigate} linkComponent={AppLink} />,
    );

    await user.click(screen.getByRole("link", { name: "Hours" }));
    await user.click(screen.getByRole("link", { name: "Catalog" }));
    expect(onNavigate).toHaveBeenCalledTimes(2);
  });

  test('"linkComponent" renders every link', () => {
    render(<NavTree sections={sections} currentPath="/juno/catalog" linkComponent={AppLink} />);
    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("data-app-link")).toBe("true");
    }
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  test('"labels" replaces the texts', () => {
    render(
      <NavTree
        sections={sections}
        currentPath="/hours"
        labels={{ withPending: "com pendências", pendingCount: (count) => `${count} pendentes` }}
      />,
    );
    expect(screen.getByRole("button", { name: /^Juno management\s*com pendências$/ })).toBeDefined();
  });

  test("the ids of the sections and the pages are different in two trees", () => {
    render(
      <>
        <NavTree sections={sections} currentPath="/juno/catalog" />
        <NavTree sections={sections} currentPath="/juno/catalog" />
      </>,
    );
    const ids = Array.from(document.querySelectorAll("[id]")).map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(6);
  });

  test("adds the app's className after the library's classes, passes other attributes to the <div>, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <NavTree ref={ref} sections={sections} currentPath="/hours" className="space-y-2 px-1" id="menu-tree" />,
    );
    const root = document.getElementById("menu-tree");
    expect(root?.tagName).toBe("DIV");
    expect(ref.current).toBe(root);
    const classes = root?.className.split(" ") ?? [];
    expect(classes.slice(-2)).toEqual(["space-y-2", "px-1"]);
    // The app's "space-y-2" replaces the library's "space-y-5".
    expect(classes).not.toContain("space-y-5");
  });
});
