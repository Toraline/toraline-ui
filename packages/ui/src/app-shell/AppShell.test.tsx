// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { FloatingActionButton } from "../floating-action-button/index";
import { AppShell } from "./index";

/** A small icon component, with the props an icon of "lucide-react" accepts. */
function PlusIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return <svg {...props} viewBox="0 0 24 24" />;
}

afterEach(cleanup);

const slot = (name: string) => document.querySelector(`[data-slot="${name}"]`);

describe("AppShell", () => {
  test("renders the skip link first, and the content in a main element it points to", () => {
    render(
      <AppShell>
        <p>The content</p>
      </AppShell>,
    );
    const links = screen.getAllByRole("link");
    expect(links[0]?.textContent).toBe("Skip to content");
    expect(links[0]?.getAttribute("href")).toBe("#main-content");
    expect(links[0]?.getAttribute("data-slot")).toBe("skip-link");
    const main = screen.getByRole("main");
    expect(main.id).toBe("main-content");
    expect(main.tabIndex).toBe(-1);
    expect(within(main).getByText("The content")).toBeDefined();
  });

  test("the first Tab of the page focuses the skip link, before the links of the menu", async () => {
    const user = userEvent.setup();
    render(
      <AppShell sidebar={<a href="/orders">Orders</a>}>
        <a href="/orders/1">Order 1</a>
      </AppShell>,
    );
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Skip to content" }));
  });

  test("Enter on the skip link moves the focus to the main element", async () => {
    const user = userEvent.setup();
    render(
      <AppShell sidebar={<a href="/orders">Orders</a>}>
        <p>The content</p>
      </AppShell>,
    );
    await user.tab();
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(screen.getByRole("main"));
  });

  test('"mainId" changes the id of the main element and the target of the skip link together', () => {
    render(<AppShell mainId="page" />);
    expect(screen.getByRole("main").id).toBe("page");
    expect(screen.getByRole("link", { name: "Skip to content" }).getAttribute("href")).toBe("#page");
  });

  test('"labels" changes the text of the skip link', () => {
    render(<AppShell labels={{ skipToContent: "Pular para o conteúdo" }} />);
    expect(screen.getByRole("link", { name: "Pular para o conteúdo" })).toBeDefined();
  });

  test("places the side menu before the content, shown only from 1024 pixels", () => {
    render(<AppShell sidebar={<nav aria-label="Main">The menu</nav>} />);
    const wrapper = screen.getByRole("navigation", { name: "Main" }).parentElement!;
    expect(wrapper.getAttribute("data-slot")).toBe("sidebar");
    expect(wrapper.className.split(" ")).toEqual(expect.arrayContaining(["hidden", "lg:flex", "sticky", "h-screen"]));
    expect(wrapper.nextElementSibling?.getAttribute("data-slot")).toBe("content");
  });

  test("without a side menu, there is no wrapper for it", () => {
    render(<AppShell />);
    expect(slot("sidebar")).toBeNull();
  });

  test("places the top bar, the banner and the content in that order; the top bar is hidden from 1024 pixels", () => {
    render(
      <AppShell topBar={<header>The bar</header>} banner={<div role="status">Offline</div>}>
        <p>The content</p>
      </AppShell>,
    );
    const content = slot("content")!;
    const topBar = screen.getByRole("banner").parentElement!;
    expect(topBar.getAttribute("data-slot")).toBe("top-bar");
    expect(topBar.className.split(" ")).toEqual(["contents", "lg:hidden"]);
    expect(Array.from(content.children)).toEqual([topBar, screen.getByRole("status"), screen.getByRole("main")]);
  });

  test("places the phone navigation after the content, hidden from 1024 pixels, and leaves room for it under the content", () => {
    render(<AppShell phoneNavigation={<nav aria-label="Modules">The bar at the bottom</nav>} />);
    const wrapper = screen.getByRole("navigation", { name: "Modules" }).parentElement!;
    expect(wrapper.getAttribute("data-slot")).toBe("phone-navigation");
    expect(wrapper.className).toBe("lg:hidden");
    expect(wrapper.previousElementSibling).toBe(screen.getByRole("main"));
    const mainClasses = screen.getByRole("main").className.split(" ");
    expect(mainClasses).toContain("pb-[calc(var(--spacing)*22+env(safe-area-inset-bottom))]");
    expect(mainClasses).toContain("lg:pb-5");
    expect(mainClasses).not.toContain("pb-5");
  });

  test("without phone navigation, the content has the padding of a desktop screen at every width", () => {
    render(<AppShell />);
    expect(slot("phone-navigation")).toBeNull();
    const mainClasses = screen.getByRole("main").className.split(" ");
    expect(mainClasses).toContain("pb-5");
    expect(mainClasses).not.toContain("lg:pb-5");
  });

  test("adds the app's className after the library's classes", () => {
    render(<AppShell className="mt-4 block" />);
    const root = screen.getByRole("main").parentElement!.parentElement!;
    const classes = root.className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "block"]);
    // The app's "block" replaces the library's "flex". The other classes stay.
    expect(classes).not.toContain("flex");
    expect(classes).toContain("flex-1");
  });

  test("passes other attributes to the outermost element, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    render(<AppShell ref={ref} id="shell" data-testid="shell" />);
    const root = screen.getByTestId("shell");
    expect(root.id).toBe("shell");
    expect(root.contains(screen.getByRole("main"))).toBe(true);
    expect(ref.current).toBe(root);
  });

  test("renders on the server", () => {
    expect(
      renderToString(
        <AppShell>
          <p>The content</p>
        </AppShell>,
      ),
    ).toMatch(
      /^<div class="flex flex-1"><a data-slot="skip-link" href="#main-content" class="[^"]+">Skip to content<\/a><div class="[^"]+" data-slot="content"><main id="main-content" tabindex="-1" class="[^"]+" data-slot="main"><p>The content<\/p><\/main><\/div><\/div>$/,
    );
  });

  describe('layout "mobile-first"', () => {
    const fab = <FloatingActionButton icon={PlusIcon} aria-label="Add" />;

    test("ignores the side menu, and shows the top bar and the phone navigation at every width", () => {
      render(
        <AppShell
          layout="mobile-first"
          sidebar={<nav aria-label="Side menu" />}
          topBar={<header>Top</header>}
          phoneNavigation={<nav aria-label="Main menu" />}
        />,
      );
      expect(slot("sidebar")).toBeNull();
      expect(screen.queryByRole("navigation", { name: "Side menu" })).toBeNull();
      expect(slot("top-bar")?.className).not.toContain("lg:hidden");
      expect(slot("phone-navigation")?.className).not.toContain("lg:hidden");
      expect(screen.getByRole("navigation", { name: "Main menu" })).toBeDefined();
    });

    test("puts the content in a centered column of 640 pixels, on the color of the page", () => {
      render(<AppShell layout="mobile-first" data-testid="shell" />);
      const root = screen.getByTestId("shell");
      expect(root.getAttribute("data-layout")).toBe("mobile-first");
      expect(root.className).toContain("justify-center");
      expect(root.className).toContain("bg-page");
      expect(slot("content")?.className).toContain("max-w-160");
    });

    test("the bars at the bottom are in wrappers as wide as the column, which hold their fixed children", () => {
      render(
        <AppShell layout="mobile-first" phoneNavigation={<nav aria-label="Main menu" />} floatingAction={fab} />,
      );
      for (const name of ["phone-navigation", "floating-action"]) {
        const wrapper = slot(name);
        expect(wrapper?.className).toContain("fixed");
        expect(wrapper?.className).toContain("max-w-160");
        expect(wrapper?.className).toContain("[transform:translateZ(0)]");
      }
    });

    test("the bars come after the main element in the reading order", () => {
      render(
        <AppShell layout="mobile-first" phoneNavigation={<nav aria-label="Main menu" />} floatingAction={fab}>
          <p>The content</p>
        </AppShell>,
      );
      const main = screen.getByRole("main");
      const nav = screen.getByRole("navigation", { name: "Main menu" });
      const button = screen.getByRole("button", { name: "Add" });
      expect(main.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(nav.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    test("gives the floating button aboveBottomNav, and leaves room for the nav and the button", () => {
      render(
        <AppShell layout="mobile-first" phoneNavigation={<nav aria-label="Main menu" />} floatingAction={fab} />,
      );
      expect(screen.getByRole("button", { name: "Add" }).className).toContain(
        "bottom-[calc(var(--spacing)*18+env(safe-area-inset-bottom))]",
      );
      expect(screen.getByRole("main").className).toContain("pb-[calc(var(--spacing)*40+env(safe-area-inset-bottom))]");
    });

    test("passes aboveBottomNav through a component that hands it on to the floating button", () => {
      function AddButton(props: { aboveBottomNav?: boolean }) {
        return <FloatingActionButton icon={PlusIcon} aria-label="Add" {...props} />;
      }
      render(
        <AppShell layout="mobile-first" phoneNavigation={<nav aria-label="Main menu" />} floatingAction={<AddButton />} />,
      );
      expect(screen.getByRole("button", { name: "Add" }).className).toContain(
        "bottom-[calc(var(--spacing)*18+env(safe-area-inset-bottom))]",
      );
    });

    test("with the phone navigation alone, leaves 88 pixels plus the safe area", () => {
      render(<AppShell layout="mobile-first" phoneNavigation={<nav aria-label="Main menu" />} />);
      expect(screen.getByRole("main").className).toContain("pb-[calc(var(--spacing)*22+env(safe-area-inset-bottom))]");
      expect(slot("floating-action")).toBeNull();
    });

    test("shows the floating button only with the phone navigation", () => {
      render(<AppShell layout="mobile-first" floatingAction={fab} />);
      expect(screen.queryByRole("button", { name: "Add" })).toBeNull();
      expect(slot("floating-action")).toBeNull();
    });

    test("an inside page: the bottom bar, and room for it under the content", () => {
      render(<AppShell layout="mobile-first" bottomBar={<div role="group" aria-label="Actions" />} />);
      expect(slot("bottom-bar")?.className).toContain("fixed");
      expect(screen.getByRole("group", { name: "Actions" })).toBeDefined();
      expect(screen.getByRole("main").className).toContain("pb-[calc(var(--spacing)*22+env(safe-area-inset-bottom))]");
    });

    test("with the phone navigation, the bottom bar is not shown: it would cover the menu", () => {
      render(
        <AppShell
          layout="mobile-first"
          phoneNavigation={<nav aria-label="Main menu" />}
          bottomBar={<div role="group" aria-label="Actions" />}
        />,
      );
      expect(slot("bottom-bar")).toBeNull();
      expect(screen.queryByRole("group", { name: "Actions" })).toBeNull();
      expect(screen.getByRole("navigation", { name: "Main menu" })).toBeDefined();
    });

    test("with no bar, the content has 20 pixels under itself", () => {
      render(<AppShell layout="mobile-first" />);
      expect(screen.getByRole("main").className).toContain("pb-5");
    });

    test("keeps the skip link first and the main element as its target", () => {
      render(<AppShell layout="mobile-first" mainId="page" />);
      const link = screen.getAllByRole("link")[0];
      expect(link?.getAttribute("href")).toBe("#page");
      expect(screen.getByRole("main").id).toBe("page");
    });
  });

  test('the layout "sidebar" ignores floatingAction and bottomBar', () => {
    render(<AppShell floatingAction={<button type="button">Add</button>} bottomBar={<div>Bar</div>} />);
    expect(screen.queryByRole("button", { name: "Add" })).toBeNull();
    expect(screen.queryByText("Bar")).toBeNull();
  });
});
