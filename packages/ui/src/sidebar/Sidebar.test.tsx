// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Sidebar } from "./index";
import type { NavSection, SidebarProps } from "./index";

afterEach(cleanup);

/** A small icon component, with the props an icon of "lucide-react" accepts. */
function Icon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return <svg {...props} viewBox="0 0 24 24" />;
}

/** The logo of the app: an icon with a mark, so a test can find it. */
function Logo(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return <svg {...props} viewBox="0 0 24 24" data-testid="logo" />;
}

/** A link component of an app: it marks the element so a test can find it. */
function AppLink({ href, ...anchorProps }: ComponentProps<"a">) {
  return <a {...anchorProps} href={href} data-app-link="true" />;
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
    ],
  },
];

function renderSidebar(props: Partial<SidebarProps> = {}) {
  const onOpenChange = vi.fn();
  render(
    <Sidebar
      sections={sections}
      currentPath="/juno/stock/balances"
      logo={Logo}
      onOpenChange={onOpenChange}
      {...props}
    />,
  );
  return onOpenChange;
}

const nav = () => screen.getByRole("navigation", { name: "Main" });

describe("Sidebar open", () => {
  test("shows the titles of the sections and the apps, with the accordion of the current app open", () => {
    renderSidebar();

    const menu = nav();
    expect(within(menu).getByRole("heading", { name: "Prontera" })).toBeDefined();
    expect(within(menu).getByRole("heading", { name: "Juno" })).toBeDefined();
    expect(within(menu).getByRole("link", { name: "Hours" }).getAttribute("href")).toBe("/hours");
    expect(within(menu).getByRole("button", { name: "Juno management" }).getAttribute("aria-expanded")).toBe("true");
    expect(within(menu).getByRole("link", { name: /^Stock\s*3 pending$/ }).getAttribute("aria-current")).toBe("page");
    expect(within(menu).getByRole("link", { name: "Catalog" }).getAttribute("aria-current")).toBeNull();
    expect(screen.getByRole("navigation", { name: "Main" }).parentElement?.getAttribute("data-state")).toBe("open");
  });

  test("starts with the link to the home page, with the logo, marked on the home page", () => {
    renderSidebar({ currentPath: "/" });

    const links = screen.getAllByRole("link");
    const home = links[0];
    expect(home?.textContent).toBe("Home");
    expect(home?.getAttribute("href")).toBe("/");
    expect(home?.getAttribute("aria-current")).toBe("page");
    expect(links.filter((link) => link.getAttribute("href") === "/")).toHaveLength(1);
    const logo = screen.getByTestId("logo");
    expect(home?.contains(logo)).toBe(true);
    expect(logo.getAttribute("aria-hidden")).toBe("true");
  });

  test("the home link is not marked on another page, and without a logo it has only the text", () => {
    renderSidebar({ logo: undefined, currentPath: "/hours" });

    const home = screen.getByRole("link", { name: "Home" });
    expect(home.getAttribute("aria-current")).toBeNull();
    expect(screen.queryByTestId("logo")).toBeNull();
  });

  test('"homeHref" changes the address of the home link, and marks it on that address', () => {
    renderSidebar({ homeHref: "/start", currentPath: "/start" });
    const home = screen.getByRole("link", { name: "Home" });
    expect(home.getAttribute("href")).toBe("/start");
    expect(home.getAttribute("aria-current")).toBe("page");
  });

  test("the toggle button closes the menu and tells the app (uncontrolled)", async () => {
    const user = userEvent.setup();
    const onOpenChange = renderSidebar();

    const button = screen.getByRole("button", { name: "Close menu" });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    await user.click(button);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("button", { name: "Open menu" }).getAttribute("aria-expanded")).toBe("false");
    expect(within(nav()).queryByRole("heading")).toBeNull();
    expect(nav().parentElement?.getAttribute("data-state")).toBe("closed");
  });

  test("keyboard: Enter and Space on the toggle button close and open the menu", async () => {
    const user = userEvent.setup();
    renderSidebar();

    screen.getByRole("button", { name: "Close menu" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Open menu" })).toBe(document.activeElement);
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Close menu" })).toBe(document.activeElement);
  });

  test('"defaultOpen" false starts the menu closed', () => {
    renderSidebar({ defaultOpen: false });
    expect(screen.getByRole("button", { name: "Open menu" })).toBeDefined();
  });

  test('"open" and "onOpenChange": the app holds the state (controlled)', async () => {
    const user = userEvent.setup();
    const onOpenChange = renderSidebar({ open: true });

    await user.click(screen.getByRole("button", { name: "Close menu" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // The app did not change "open", so the menu stays open.
    expect(screen.getByRole("button", { name: "Close menu" })).toBeDefined();
  });

  test("a controlled menu follows the state of the app", async () => {
    const user = userEvent.setup();
    function App() {
      const [open, setOpen] = useState(false);
      return <Sidebar sections={sections} currentPath="/hours" open={open} onOpenChange={setOpen} />;
    }
    render(<App />);

    expect(screen.getByRole("button", { name: "Open menu" })).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("button", { name: "Close menu" })).toBeDefined();
    expect(within(nav()).getByRole("heading", { name: "Juno" })).toBeDefined();
  });

  test('"footer" is shown at the bottom, and a function receives whether the menu is open', async () => {
    const user = userEvent.setup();
    renderSidebar({ footer: (open) => <p>{open ? "Ana Souza" : "A.S."}</p> });

    expect(screen.getByText("Ana Souza").closest('[data-slot="footer"]')).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Close menu" }));
    expect(screen.getByText("A.S.")).toBeDefined();
  });

  test("without a footer there is no footer element", () => {
    renderSidebar();
    expect(document.querySelector('[data-slot="footer"]')).toBeNull();
  });

  test('"labels" replaces the texts', () => {
    renderSidebar({
      labels: { home: "Início", navigation: "Principal", closeMenu: "Fechar menu", openMenu: "Abrir menu" },
    });
    expect(screen.getByRole("navigation", { name: "Principal" })).toBeDefined();
    expect(screen.getByRole("link", { name: "Início" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Fechar menu" })).toBeDefined();
  });

  test('"linkComponent" renders the home link and the links of the tree', () => {
    renderSidebar({ linkComponent: AppLink });
    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("data-app-link")).toBe("true");
    }
  });

  test("adds the app's className after the library's classes, passes other attributes to the <div>, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    renderSidebar({ ref, className: "w-80 pt-0", id: "menu" });

    const root = document.getElementById("menu");
    expect(root?.tagName).toBe("DIV");
    expect(ref.current).toBe(root);
    expect(root?.getAttribute("data-state")).toBe("open");
    const classes = root?.className.split(" ") ?? [];
    expect(classes.slice(-2)).toEqual(["w-80", "pt-0"]);
    // The app's "w-80" replaces the library's "w-72". The other classes of the library stay.
    expect(classes).not.toContain("w-72");
    expect(classes).toContain("bg-surface");
  });
});

describe("Sidebar closed", () => {
  test("shows only the icons, linking to the first page of each app, with the current app and the pending items marked", () => {
    renderSidebar({ defaultOpen: false });

    const menu = nav();
    expect(within(menu).queryByRole("heading")).toBeNull();
    const juno = within(menu).getByRole("link", { name: "Juno management, with pending items" });
    expect(juno.getAttribute("href")).toBe("/juno/catalog");
    expect(juno.getAttribute("aria-current")).toBe("page");
    expect(juno.querySelector('[data-slot="current-mark"]')).not.toBeNull();
    expect(juno.querySelector('[data-slot="pending"]')).not.toBeNull();
    const hours = within(menu).getByRole("link", { name: "Hours" });
    expect(hours.getAttribute("aria-current")).toBeNull();
    expect(hours.querySelector('[data-slot="current-mark"]')).toBeNull();
    expect(hours.querySelector('[data-slot="pending"]')).toBeNull();
    expect(within(menu).getByRole("separator", { name: "Juno" })).toBeDefined();
    expect(within(menu).getAllByRole("separator")).toHaveLength(1);
  });

  test("each icon has a tooltip with the name of the app", () => {
    renderSidebar({ defaultOpen: false });

    // The tooltips are in the page, hidden by CSS until the pointer or the focus is on the icon.
    const tooltips = within(nav()).getAllByRole("tooltip");
    expect(tooltips.map((tooltip) => tooltip.textContent)).toEqual(["Hours", "Juno management"]);
  });

  test("the toggle button opens the menu again", async () => {
    const user = userEvent.setup();
    const onOpenChange = renderSidebar({ defaultOpen: false });

    const button = screen.getByRole("button", { name: "Open menu" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    await user.click(button);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(within(nav()).getByRole("heading", { name: "Juno" })).toBeDefined();
  });

  test('"linkComponent" renders the icons', () => {
    renderSidebar({ defaultOpen: false, linkComponent: AppLink });
    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("data-app-link")).toBe("true");
    }
  });
});
