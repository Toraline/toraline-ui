// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { ListItem, listItemSizes } from "./index";

afterEach(cleanup);

/** A small icon component, with the props an icon of "lucide-react" accepts. */
function ClockIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return (
    <svg {...props} data-testid="icon" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

describe("ListItem", () => {
  test("with href it is a link whose name has the title, the second line and the value", () => {
    render(<ListItem title="Day off request" meta="12/10" value="8 h" href="/hours/requests/1" />);
    const link = screen.getByRole("link", { name: /Day off request/ });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/hours/requests/1");
    expect(link.textContent).toBe("Day off request12/108 h");
    expect(link.querySelector('[data-slot="chevron"]')?.getAttribute("aria-hidden")).toBe("true");
  });

  test("with only onClick it is a button, and a press calls it", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ListItem title="Ana" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Ana" });
    expect(button.getAttribute("type")).toBe("button");
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test("the button works with the keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ListItem title="Ana" onClick={onClick} />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button"));
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  test("with no href and no onClick it cannot be pressed, and has no arrow and no hover", () => {
    render(<ListItem title="No action" data-testid="item" />);
    const item = screen.getByTestId("item");
    expect(item.tagName).toBe("DIV");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    expect(item.querySelector('[data-slot="chevron"]')).toBeNull();
    expect(item.className).not.toContain("hover:bg-subtle");
  });

  test("a link also calls onClick on a press", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(<ListItem title="Request" href="/requests/1" onClick={onClick} />);
    await user.click(screen.getByRole("link"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test("the selected item has aria-current, in each of the 3 elements", () => {
    render(
      <>
        <ListItem title="Link" href="/1" selected />
        <ListItem title="Button" onClick={() => undefined} selected />
        <ListItem title="Plain" data-testid="plain" selected />
        <ListItem title="Not selected" href="/2" />
      </>,
    );
    expect(screen.getByRole("link", { name: "Link" }).getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("button", { name: "Button" }).getAttribute("aria-current")).toBe("true");
    expect(screen.getByTestId("plain").getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("link", { name: "Not selected" }).hasAttribute("aria-current")).toBe(false);
    expect(screen.getByTestId("plain").className.split(" ")).toContain("aria-[current=true]:bg-selected");
  });

  test("the icon is decoration, inside a box", () => {
    render(<ListItem title="Hours" icon={ClockIcon} data-testid="item" />);
    const icon = screen.getByTestId("icon");
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.getAttribute("class")).toBe("size-5 text-icon-brand");
    expect(icon.parentElement?.getAttribute("data-slot")).toBe("icon");
  });

  test("with only a title it has no second line, no value, no status and no icon", () => {
    render(<ListItem title="Only a title" data-testid="item" />);
    const item = screen.getByTestId("item");
    expect(item.querySelector('[data-slot="meta"]')).toBeNull();
    expect(item.querySelector('[data-slot="end"]')).toBeNull();
    expect(item.querySelector('[data-slot="icon"]')).toBeNull();
  });

  test("the status is shown under the value, and a value of 0 is shown", () => {
    render(<ListItem title="Stock" value={0} status={<span data-testid="status">Low</span>} data-testid="item" />);
    const end = screen.getByTestId("item").querySelector('[data-slot="end"]') as HTMLElement;
    expect(end.querySelector('[data-slot="value"]')?.textContent).toBe("0");
    expect(end.lastElementChild).toBe(screen.getByTestId("status"));
  });

  test("the title and the second line stay on one line", () => {
    render(<ListItem title="A very long title" meta="A very long second line" data-testid="item" />);
    const item = screen.getByTestId("item");
    expect(item.querySelector('[data-slot="title"]')?.className.split(" ")).toContain("truncate");
    expect(item.querySelector('[data-slot="meta"]')?.className.split(" ")).toContain("truncate");
  });

  test("the app gives its link component, which receives href, the classes and aria-current", () => {
    function AppLink({ href, ...anchorProps }: ComponentProps<"a">) {
      return <a {...anchorProps} href={`/app${href}`} data-testid="app-link" />;
    }
    render(<ListItem title="Request" href="/requests/1" linkComponent={AppLink} selected />);
    const link = screen.getByTestId("app-link");
    expect(link.getAttribute("href")).toBe("/app/requests/1");
    expect(link.getAttribute("aria-current")).toBe("true");
    expect(link.className.split(" ")).toContain("min-h-16");
  });

  test("className comes after the library's classes and replaces a class for the same property", () => {
    render(<ListItem title="Request" href="/1" className="rounded-lg px-6" />);
    const classes = screen.getByRole("link").className.split(" ");
    expect(classes.slice(-2)).toEqual(["rounded-lg", "px-6"]);
    expect(classes).not.toContain("px-4");
  });

  test("another attribute and ref go to the element of the item", () => {
    const linkRef = createRef<HTMLAnchorElement>();
    const buttonRef = createRef<HTMLButtonElement>();
    const plainRef = createRef<HTMLDivElement>();
    render(
      <>
        <ListItem title="Link" href="/1" ref={linkRef} id="link" />
        <ListItem title="Button" onClick={() => undefined} ref={buttonRef} id="button" />
        <ListItem title="Plain" ref={plainRef} id="plain" />
      </>,
    );
    expect(linkRef.current).toBe(screen.getByRole("link"));
    expect(buttonRef.current).toBe(screen.getByRole("button"));
    expect(plainRef.current?.id).toBe("plain");
    expect(linkRef.current?.id).toBe("link");
  });

  test("renders on the server", () => {
    const html = renderToString(<ListItem title="Request" meta="12/10" href="/1" icon={ClockIcon} />);
    expect(html).toContain("<a");
    expect(html).toContain("Request");
  });

  describe("the chevron", () => {
    test("a link and a button show it when the prop is missing", () => {
      render(
        <>
          <ListItem title="Profile" href="/profile" />
          <ListItem title="Friends" onClick={() => undefined} />
        </>,
      );
      expect(screen.getByRole("link").querySelector('[data-slot="chevron"]')).not.toBeNull();
      expect(screen.getByRole("button").querySelector('[data-slot="chevron"]')).not.toBeNull();
    });

    test("chevron={false} hides it on a link and on a button", () => {
      render(
        <>
          <ListItem title="Profile" href="/profile" chevron={false} />
          <ListItem title="Mark as read" onClick={() => undefined} chevron={false} />
        </>,
      );
      expect(screen.getByRole("link").querySelector('[data-slot="chevron"]')).toBeNull();
      expect(screen.getByRole("button").querySelector('[data-slot="chevron"]')).toBeNull();
    });

    test("an item that cannot be pressed never has it, even with chevron", () => {
      render(<ListItem title="Profile" chevron data-testid="item" />);
      expect(screen.getByTestId("item").querySelector('[data-slot="chevron"]')).toBeNull();
    });

    test("comes after the value, at the right", () => {
      render(<ListItem title="Settings" value="3" href="/settings" />);
      const link = screen.getByRole("link");
      expect(link.lastElementChild?.getAttribute("data-slot")).toBe("chevron");
    });
  });

  describe("the sizes", () => {
    test("has the sizes md and sm, and md when the size is missing", () => {
      expect(listItemSizes).toEqual(["md", "sm"]);
      render(<ListItem title="Request" href="/1" icon={ClockIcon} />);
      const link = screen.getByRole("link");
      expect(link.getAttribute("data-size")).toBe("md");
      expect(link.className.split(" ")).toEqual(expect.arrayContaining(["min-h-16", "py-3"]));
      const box = link.querySelector('[data-slot="icon"]') as HTMLElement;
      expect(box.className.split(" ")).toEqual(expect.arrayContaining(["size-10", "rounded-[10px]"]));
      expect(screen.getByTestId("icon").getAttribute("class")).toContain("size-5");
    });

    test('size="sm": at least 48 pixels high, more than the 44 pixels of a target, with a box of 32 pixels', () => {
      render(<ListItem title="Profile" href="/profile" icon={ClockIcon} size="sm" />);
      const link = screen.getByRole("link");
      expect(link.getAttribute("data-size")).toBe("sm");
      const classes = link.className.split(" ");
      expect(classes).toEqual(expect.arrayContaining(["min-h-12", "py-2"]));
      expect(classes).not.toContain("min-h-16");
      const box = link.querySelector('[data-slot="icon"]') as HTMLElement;
      expect(box.className.split(" ")).toEqual(expect.arrayContaining(["size-8", "rounded-md"]));
      expect(screen.getByTestId("icon").getAttribute("class")).toContain("size-4");
    });
  });

  describe("trailing", () => {
    const more = <button type="button">More</button>;

    test("chevron only: no trailing part", () => {
      render(<ListItem title="Shelf" href="/shelf" />);
      const link = screen.getByRole("link", { name: /Shelf/ });
      expect(link.querySelector('[data-slot="chevron"]')).not.toBeNull();
      expect(document.querySelector('[data-slot="trailing"]')).toBeNull();
      expect(document.querySelector('[data-slot="row"]')).toBeNull();
    });

    test("action only: the action is next to the link, not inside it, and the link has no chevron", () => {
      render(<ListItem title="Shelf" href="/shelf" chevron={false} trailing={more} />);
      const link = screen.getByRole("link", { name: /Shelf/ });
      const action = screen.getByRole("button", { name: "More" });
      expect(link.contains(action)).toBe(false);
      expect(link.querySelector('[data-slot="chevron"]')).toBeNull();
      const row = document.querySelector('[data-slot="row"]') as HTMLElement;
      expect(row.tagName).toBe("DIV");
      expect([...row.children]).toEqual([link, action.parentElement]);
    });

    test("both: the chevron in the link, then the action next to it", () => {
      render(<ListItem title="Shelf" href="/shelf" trailing={more} />);
      const link = screen.getByRole("link", { name: /Shelf/ });
      expect(link.querySelector('[data-slot="chevron"]')).not.toBeNull();
      expect(link.contains(screen.getByRole("button", { name: "More" }))).toBe(false);
    });

    test("a click on the action does not follow the link or press the row button", async () => {
      const user = userEvent.setup();
      const onRow = vi.fn();
      const onMore = vi.fn();
      render(
        <ListItem
          title="Shelf"
          onClick={onRow}
          trailing={
            <button type="button" onClick={onMore}>
              More
            </button>
          }
        />,
      );
      await user.click(screen.getByRole("button", { name: "More" }));
      expect(onMore).toHaveBeenCalledTimes(1);
      expect(onRow).not.toHaveBeenCalled();
      const rowButton = screen.getByRole("button", { name: /Shelf/ });
      expect(rowButton.contains(screen.getByRole("button", { name: "More" }))).toBe(false);
    });

    test("with trailing, className goes to the outer div, other props and ref to the link", () => {
      const ref = createRef<HTMLAnchorElement>();
      render(<ListItem title="Shelf" href="/shelf" trailing={more} className="border-b" data-testid="link" ref={ref} />);
      const row = document.querySelector('[data-slot="row"]') as HTMLElement;
      expect(row.className.split(" ")).toContain("border-b");
      const link = screen.getByTestId("link");
      expect(link.tagName).toBe("A");
      expect(link.className.split(" ")).not.toContain("border-b");
      expect(ref.current).toBe(link);
    });

    test("the outer div takes the hover and the selected background of its link", () => {
      render(<ListItem title="Shelf" href="/shelf" trailing={more} selected />);
      const row = document.querySelector('[data-slot="row"]') as HTMLElement;
      expect(row.className.split(" ")).toEqual(
        expect.arrayContaining([
          "has-[>[data-slot=main]:hover]:bg-subtle",
          "has-[>[data-slot=main][aria-current=true]]:bg-selected",
        ]),
      );
      const link = screen.getByRole("link", { name: /Shelf/ });
      expect(link.getAttribute("data-slot")).toBe("main");
      expect(link.getAttribute("aria-current")).toBe("true");
    });

    test("without trailing, the link has no data-slot", () => {
      render(<ListItem title="Shelf" href="/shelf" />);
      expect(screen.getByRole("link", { name: /Shelf/ }).hasAttribute("data-slot")).toBe(false);
    });

    test("on a row that cannot be pressed, the trailing part is at the end inside the row", () => {
      render(<ListItem title="Loved" trailing={<span data-testid="heart" />} data-testid="item" />);
      const item = screen.getByTestId("item");
      expect(item.tagName).toBe("DIV");
      expect(item.lastElementChild?.getAttribute("data-slot")).toBe("trailing");
      expect(item.contains(screen.getByTestId("heart"))).toBe(true);
      expect(document.querySelector('[data-slot="row"]')).toBeNull();
    });
  });

  describe("disabled", () => {
    test("is a button that can get the focus, with aria-disabled, and does nothing", async () => {
      const onClick = vi.fn();
      render(<ListItem title="Export" meta="Only on a computer" onClick={onClick} disabled />);
      const item = screen.getByRole("button", { name: /Export/ });
      expect(item.getAttribute("aria-disabled")).toBe("true");
      expect(item.className).toContain("opacity-50");
      expect(item.className).not.toContain("hover:bg-subtle");
      expect(item.querySelector('[data-slot="chevron"]')).toBeNull();
      const user = userEvent.setup();
      await user.tab();
      expect(document.activeElement).toBe(item);
      await user.click(item);
      await user.keyboard("{Enter}");
      expect(onClick).not.toHaveBeenCalled();
    });

    test("with href it is still a button, not a link", () => {
      render(<ListItem title="Export" href="/export" disabled />);
      expect(screen.queryByRole("link")).toBeNull();
      expect(screen.getByRole("button", { name: "Export" }).getAttribute("aria-disabled")).toBe("true");
    });
  });
});
