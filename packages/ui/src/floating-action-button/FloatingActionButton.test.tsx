// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { FloatingActionButton } from "./index";

afterEach(cleanup);

/** A small icon component, with the props an icon of "lucide-react" accepts. */
function PlusIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return (
    <svg {...props} data-testid="icon" viewBox="0 0 24 24">
      <path d="M5 12h14M12 5v14" />
    </svg>
  );
}

const classesOf = (element: Element) => element.className.split(" ");

describe("FloatingActionButton", () => {
  test("is a real button whose name is its aria-label, and the icon is decoration", () => {
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" />);
    const button = screen.getByRole("button", { name: "Add an item" });
    expect(button.getAttribute("type")).toBe("button");
    const icon = screen.getByTestId("icon");
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.getAttribute("class")).toBe("size-6");
  });

  test("is a circle of 56 pixels in the brand color, with the shadow lg and the focus ring", () => {
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" />);
    expect(classesOf(screen.getByRole("button"))).toEqual(
      expect.arrayContaining([
        "size-14",
        "rounded-full",
        "cursor-pointer",
        "bg-primary",
        "text-inverse",
        "hover:bg-primary-hover",
        "shadow-lg",
        "active:shadow-sm",
        "focus-visible:outline-focus",
      ]),
    );
  });

  test("the icon is inside a part with data-slot icon that adds no box", () => {
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" />);
    const slot = screen.getByRole("button").querySelector('[data-slot="icon"]') as HTMLElement;
    expect(slot.className).toBe("contents");
    expect(slot.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  test("a disabled button shows the not-allowed pointer, which wins over the hand", () => {
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" disabled />);
    expect(classesOf(screen.getByRole("button"))).toEqual(
      expect.arrayContaining(["cursor-pointer", "disabled:cursor-not-allowed"]),
    );
  });

  test("is fixed at the bottom right, 16 pixels above the safe area of the phone", () => {
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" />);
    const classes = classesOf(screen.getByRole("button"));
    expect(classes).toEqual(expect.arrayContaining(["fixed", "end-4"]));
    expect(classes).toContain("bottom-[calc(var(--spacing)*4+env(safe-area-inset-bottom))]");
  });

  test("aboveBottomNav: 72 pixels above the safe area, over the 56 pixels of BottomNav", () => {
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" aboveBottomNav />);
    const classes = classesOf(screen.getByRole("button"));
    expect(classes).toContain("bottom-[calc(var(--spacing)*18+env(safe-area-inset-bottom))]");
    expect(classes).not.toContain("bottom-[calc(var(--spacing)*4+env(safe-area-inset-bottom))]");
  });

  test("a click, Enter and Space press the button", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" onClick={onClick} />);
    await user.click(screen.getByRole("button"));
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  test("disabled: it cannot get focus and cannot be pressed", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" onClick={onClick} disabled />);
    const button = screen.getByRole("button");
    await user.tab();
    expect(document.activeElement).not.toBe(button);
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(classesOf(button)).toContain("disabled:opacity-50");
  });

  test("with href it is a link named by its aria-label", () => {
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" href="/items/new" />);
    const link = screen.getByRole("link", { name: "Add an item" });
    expect(link.getAttribute("href")).toBe("/items/new");
    expect(classesOf(link)).toContain("rounded-full");
  });

  test("the app gives its link component, which receives href, the classes and the name", () => {
    function AppLink({ href, ...anchorProps }: ComponentProps<"a">) {
      return <a {...anchorProps} href={`/app${href}`} data-testid="app-link" />;
    }
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" href="/items/new" linkComponent={AppLink} />);
    const link = screen.getByTestId("app-link");
    expect(link.getAttribute("href")).toBe("/app/items/new");
    expect(link.getAttribute("aria-label")).toBe("Add an item");
    expect(classesOf(link)).toContain("bg-primary");
  });

  test("adds the app's className after the library's classes", () => {
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" className="end-6 bg-accent-subtle" />);
    const classes = classesOf(screen.getByRole("button"));
    expect(classes.slice(-2)).toEqual(["end-6", "bg-accent-subtle"]);
    expect(classes).not.toContain("end-4");
    expect(classes).not.toContain("bg-primary");
  });

  test("passes other attributes to the element, and ref points to it", () => {
    const ref = createRef<HTMLButtonElement | HTMLAnchorElement>();
    render(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" ref={ref} id="add" data-testid="fab" />);
    expect(ref.current).toBe(screen.getByTestId("fab"));
    expect(ref.current?.id).toBe("add");
  });

  test("renders on the server", () => {
    const html = renderToString(<FloatingActionButton icon={PlusIcon} aria-label="Add an item" />);
    expect(html).toMatch(/^<button [^>]*aria-label="Add an item"/);
  });
});
