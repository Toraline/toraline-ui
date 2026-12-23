// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { ItemTag, itemTagVariants } from "./index";

afterEach(cleanup);

function classesOf(element: Element | null) {
  return (element as HTMLElement).className.split(" ");
}

describe("ItemTag", () => {
  test("is a <span> with its text", () => {
    const { container } = render(<ItemTag>R$ 89</ItemTag>);
    expect(container.firstElementChild?.tagName).toBe("SPAN");
    expect(container.querySelector('[data-slot="text"]')?.textContent).toBe("R$ 89");
  });

  test("the first variant is the default, and each variant has its own colors", () => {
    const { container } = render(<ItemTag>Main</ItemTag>);
    const looks = itemTagVariants.map((variant) => {
      const { container: box } = render(<ItemTag variant={variant}>Main</ItemTag>);
      return (box.firstElementChild as HTMLElement).className;
    });
    expect((container.firstElementChild as HTMLElement).className).toBe(looks[0]);
    expect(new Set(looks).size).toBe(itemTagVariants.length);
  });

  test("the right end is pointed, and straight with pointed={false}", () => {
    const { container, rerender } = render(<ItemTag>Main</ItemTag>);
    expect(classesOf(container.firstElementChild).some((name) => name.startsWith("[clip-path:"))).toBe(true);
    rerender(<ItemTag pointed={false}>Main</ItemTag>);
    expect(classesOf(container.firstElementChild).some((name) => name.startsWith("[clip-path:"))).toBe(false);
  });

  test("className, other props and ref go to the outermost <span>, after the library's classes", () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(
      <ItemTag ref={ref} id="price" className="pl-6">
        R$ 89
      </ItemTag>,
    );
    const classes = classesOf(container.firstElementChild);
    expect(classes.at(-1)).toBe("pl-6");
    expect(classes).not.toContain("pl-3");
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.id).toBe("price");
  });

  test("renders on the server", () => {
    expect(renderToString(<ItemTag>Main</ItemTag>)).toContain("Main");
  });
});
