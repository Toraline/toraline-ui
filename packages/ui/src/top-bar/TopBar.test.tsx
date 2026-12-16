// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { TopBar } from "./index";
import type { TopBarBack } from "./index";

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
    const actions = screen.getByRole("banner").lastElementChild as HTMLElement;
    expect(actions.getAttribute("data-slot")).toBe("actions");
    expect(actions.firstElementChild).toBe(button);
  });

  test('"action" holds several buttons in a row, 4 pixels apart', () => {
    render(
      <TopBar
        action={
          <>
            <button type="button">Notifications</button>
            <button type="button">Your picture</button>
          </>
        }
      />,
    );
    const actions = screen.getByRole("banner").querySelector('[data-slot="actions"]') as HTMLElement;
    expect(actions.children).toHaveLength(2);
    expect(actions.className.split(" ")).toEqual(expect.arrayContaining(["flex", "gap-1"]));
  });

  describe("a main page of a mobile-first app", () => {
    test('"pageLabel" is optional: with no name the actions stay at the right', () => {
      render(<TopBar action={<button type="button">Notifications</button>} />);
      const bar = screen.getByRole("banner");
      expect(bar.querySelector('[data-slot="page"]')).toBeNull();
      const titles = bar.querySelector('[data-slot="titles"]') as HTMLElement;
      expect(titles.className.split(" ")).toContain("flex-1");
      expect(titles.textContent).toBe("");
    });

    test('"leading" is at the left, before the names, and the bar has 8 pixels at its left', () => {
      render(<TopBar pageLabel="Home" leading={<button type="button">Collections and favorites</button>} />);
      const bar = screen.getByRole("banner");
      const leading = bar.firstElementChild as HTMLElement;
      expect(leading.getAttribute("data-slot")).toBe("leading");
      expect(leading.textContent).toBe("Collections and favorites");
      const classes = bar.className.split(" ");
      expect(classes).toContain("pl-2");
      expect(classes).not.toContain("pl-4");
    });

    test("without a leading slot and a back arrow, the bar keeps its 16 pixels at the left", () => {
      render(<TopBar pageLabel="Home" />);
      expect(screen.getByRole("banner").className.split(" ")).toContain("pl-4");
    });
  });

  describe("the back arrow of an inside page", () => {
    test("with href it is a link named by its label, before the name of the page", () => {
      render(<TopBar pageLabel="Karma Police" back={{ label: "Back to Library", href: "/library" }} />);
      const link = screen.getByRole("link", { name: "Back to Library" });
      expect(link.getAttribute("href")).toBe("/library");
      expect(link.getAttribute("data-slot")).toBe("back");
      expect(screen.getByRole("banner").firstElementChild).toBe(link);
      expect(link.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    });

    test("with only onClick it is a button, pressed with a click, Enter and Space", async () => {
      const onClick = vi.fn();
      const user = userEvent.setup();
      render(<TopBar pageLabel="Notifications" back={{ label: "Back", onClick }} />);
      const button = screen.getByRole("button", { name: "Back" });
      expect(button.getAttribute("type")).toBe("button");
      await user.click(button);
      await user.keyboard("{Enter}");
      await user.keyboard(" ");
      expect(onClick).toHaveBeenCalledTimes(3);
    });

    test("has the look of a ghost IconButton of 40 pixels, with the focus ring, and its arrow turns in a right-to-left page", () => {
      render(<TopBar pageLabel="Notifications" back={{ label: "Back", onClick: () => undefined }} />);
      const button = screen.getByRole("button", { name: "Back" });
      expect(button.className.split(" ")).toEqual(
        expect.arrayContaining(["size-10", "text-icon", "hover:bg-muted", "focus-visible:outline-focus"]),
      );
      expect(button.querySelector("svg")?.getAttribute("class")).toContain("rtl:rotate-180");
    });

    test('the types need "href" or "onClick" with "label"', () => {
      // @ts-expect-error A back arrow with neither "href" nor "onClick" does nothing.
      const back: TopBarBack = { label: "Back" };
      expect(back.label).toBe("Back");
    });

    test('"back" takes the place of "leading"', () => {
      render(
        <TopBar
          pageLabel="Notifications"
          back={{ label: "Back", href: "/" }}
          leading={<button type="button">Collections and favorites</button>}
        />,
      );
      expect(screen.queryByRole("button", { name: "Collections and favorites" })).toBeNull();
      expect(screen.getByRole("banner").querySelector('[data-slot="leading"]')).toBeNull();
    });

    test("the app gives its link component, which receives href, the classes and the name", () => {
      function AppLink({ href, ...anchorProps }: ComponentProps<"a">) {
        return <a {...anchorProps} href={`/app${href}`} data-testid="app-link" />;
      }
      render(<TopBar pageLabel="Karma Police" back={{ label: "Back to Library", href: "/library" }} linkComponent={AppLink} />);
      const link = screen.getByTestId("app-link");
      expect(link.getAttribute("href")).toBe("/app/library");
      expect(link.getAttribute("aria-label")).toBe("Back to Library");
      expect(link.className.split(" ")).toContain("size-10");
    });

    test("an inside page: the arrow, the name and the three dots at the right", () => {
      render(
        <TopBar
          pageLabel="Karma Police"
          back={{ label: "Back", href: "/library" }}
          action={<button type="button">More actions</button>}
        />,
      );
      const slots = Array.from(screen.getByRole("banner").children).map((child) => child.getAttribute("data-slot"));
      expect(slots).toEqual(["back", "titles", "actions"]);
    });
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
