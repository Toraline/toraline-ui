// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { IconWithCount, iconWithCountBackgrounds } from "./index";

afterEach(cleanup);

/** A small icon component, with the props an icon of "lucide-react" accepts. */
function CartIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return (
    <svg {...props} viewBox="0 0 24 24" data-testid="icon">
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

const countOf = (element: HTMLElement) => element.querySelector('[data-slot="count"]');

describe("IconWithCount", () => {
  test("shows the icon and the number", () => {
    render(<IconWithCount icon={CartIcon} count={3} data-testid="root" />);
    expect(screen.getByTestId("icon").getAttribute("class")).toContain("size-6");
    expect(countOf(screen.getByTestId("root"))?.textContent).toBe("3");
  });

  test("with 0, shows only the icon", () => {
    render(<IconWithCount icon={CartIcon} count={0} data-testid="root" />);
    expect(screen.getByTestId("icon")).not.toBeNull();
    expect(countOf(screen.getByTestId("root"))).toBeNull();
  });

  test("the number takes no space, and a long number grows over the icon", () => {
    render(<IconWithCount icon={CartIcon} count={128} data-testid="root" />);
    const count = countOf(screen.getByTestId("root"));
    expect(count?.textContent).toBe("128");
    // Placed from its right side, with a smallest width and no fixed width.
    expect(count?.className.split(" ")).toEqual(expect.arrayContaining(["absolute", "-right-[7px]", "min-w-4"]));
  });

  test("a screen reader skips it: the text of the link says the count", () => {
    render(
      <a href="/cart">
        <IconWithCount icon={CartIcon} count={3} />
        <span aria-hidden="true">Cart</span>
        <span className="sr-only">Cart, 3 items</span>
      </a>,
    );
    expect(screen.getByRole("link", { name: "Cart, 3 items" })).not.toBeNull();
  });

  test("the first background is the default", () => {
    expect(iconWithCountBackgrounds).toEqual(["surface", "page", "inverse"]);
    render(<IconWithCount icon={CartIcon} count={3} data-testid="root" />);
    expect(countOf(screen.getByTestId("root"))?.className).toContain("ring-(color:--bg-surface)");
  });

  test.each(iconWithCountBackgrounds)('with behind "%s" the ring has its color', (behind) => {
    render(<IconWithCount icon={CartIcon} count={3} behind={behind} data-testid="root" />);
    expect(countOf(screen.getByTestId("root"))?.className).toContain(`ring-(color:--bg-${behind})`);
  });

  test("className, other props and ref go to the outermost <span>", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<IconWithCount ref={ref} icon={CartIcon} count={3} className="shrink" id="cart" data-testid="root" />);
    const root = screen.getByTestId("root");
    expect(ref.current).toBe(root);
    expect(root.id).toBe("cart");
    expect(root.className.split(" ")).toContain("shrink");
    expect(root.className.split(" ")).not.toContain("shrink-0");
  });

  test("renders on the server", () => {
    expect(renderToString(<IconWithCount icon={CartIcon} count={3} />)).toContain('data-slot="count"');
  });
});
