// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { darkTheme, lightTheme, primitives } from "@toraline.tech/tokens";
import type { PrimitiveName, ThemeDefinition, ThemeTokenName } from "@toraline.tech/tokens";
import { TagBadge, isTagColor } from "./index";

afterEach(cleanup);

/** The text and the background of the badge: token classes, never the color of the tag. */
const textClass = "text-primary";
const backgroundClass = "bg-subtle";

/*
 * The WCAG contrast ratio, computed as packages/tokens/src/tokens.test.ts
 * computes it (that file does not export its helper). 1 is no contrast, 21 is
 * black on white.
 */
const resolveValue = (value: string) => {
  const reference = /^var\(--([a-z0-9-]+)\)$/.exec(value);
  return reference ? primitives[reference[1] as PrimitiveName] : value;
};

const relativeLuminance = (hexColor: string) => {
  const channels = [1, 3, 5].map((start) => {
    const channel = parseInt(hexColor.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return (
    0.2126 * (channels[0] as number) +
    0.7152 * (channels[1] as number) +
    0.0722 * (channels[2] as number)
  );
};

const contrastRatio = (theme: ThemeDefinition, first: ThemeTokenName, second: ThemeTokenName) => {
  const firstLuminance = relativeLuminance(resolveValue(theme.tokens[first]));
  const secondLuminance = relativeLuminance(resolveValue(theme.tokens[second]));
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
};

const dotOf = (badge: HTMLElement) => badge.querySelector('[data-slot="tag-color"]') as HTMLElement;

describe("TagBadge", () => {
  test("renders the name of the tag as the text of a <span>", () => {
    render(<TagBadge name="Work" color="#1565C0" />);
    const name = screen.getByText("Work");
    expect(name.getAttribute("data-slot")).toBe("name");
    expect(name.className.split(" ")).toContain("truncate");
    const badge = name.parentElement as HTMLElement;
    expect(badge.tagName).toBe("SPAN");
    expect(badge.getAttribute("data-slot")).toBe("tag");
    expect(badge.textContent).toBe("Work");
    expect(badge.className.split(" ")).toEqual(
      expect.arrayContaining([
        "inline-flex",
        "max-w-full",
        "items-center",
        "gap-1.5",
        "rounded-full",
        "border",
        "border-default",
        backgroundClass,
        "px-2",
        "py-0.5",
        "text-sm",
        textClass,
      ]),
    );
  });

  test("shows the color as a dot before the name, which a screen reader skips", () => {
    render(<TagBadge name="Work" color="#1565C0" />);
    const badge = screen.getByText("Work").parentElement as HTMLElement;
    const dot = badge.firstElementChild as HTMLElement;
    expect(dot.getAttribute("data-slot")).toBe("tag-color");
    expect(dot.getAttribute("aria-hidden")).toBe("true");
    expect(dot.style.backgroundColor).toBe("rgb(21, 101, 192)");
    expect(dot.className.split(" ")).toEqual(
      expect.arrayContaining(["size-2.5", "flex-none", "rounded-full", "border", "border-strong"]),
    );
    expect(dot.className.split(" ")).not.toContain("bg-data-neutral");
  });

  test("the color of the tag colors only the dot: the badge and the name have no inline style", () => {
    render(<TagBadge name="Work" color="#1565C0" />);
    const name = screen.getByText("Work");
    const badge = name.parentElement as HTMLElement;
    expect(badge.getAttribute("style")).toBeNull();
    expect(badge.getAttribute("color")).toBeNull();
    expect(name.getAttribute("style")).toBeNull();
  });

  test("the text and the background are token classes with a contrast of 4.5 or more in both themes", () => {
    render(<TagBadge name="Work" color="#000000" />);
    const classes = (screen.getByText("Work").parentElement as HTMLElement).className.split(" ");
    const colorClasses = classes.filter((className) => /^(text|bg)-/.test(className));
    // "text-sm" is a font size, not a color.
    expect(colorClasses).toEqual(["bg-subtle", "text-sm", "text-primary"]);
    const textToken = textClass as ThemeTokenName;
    const backgroundToken = backgroundClass as ThemeTokenName;
    for (const theme of [lightTheme, darkTheme]) {
      expect(
        contrastRatio(theme, textToken, backgroundToken),
        `${textClass} on ${backgroundClass} in the ${theme.name} theme`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  test.each(["#1565C0", "#ffffff", "#000000", "#AbCdEf"])('accepts the color "%s"', (color) => {
    expect(isTagColor(color)).toBe(true);
    render(<TagBadge name="Work" color={color} />);
    const dot = dotOf(screen.getByText("Work").parentElement as HTMLElement);
    expect(dot.style.backgroundColor).not.toBe("");
    expect(dot.className.split(" ")).not.toContain("bg-data-neutral");
  });

  test.each(["", "red", "#FFF", "#1565C", "#1565C0FF", "1565C0", "#GGGGGG", "rgb(0, 0, 0)", " #1565C0"])(
    'the color "%s" is not in the form #RRGGBB: the dot is grey, with no inline style',
    (color) => {
      expect(isTagColor(color)).toBe(false);
      render(<TagBadge name="Work" color={color} />);
      const dot = dotOf(screen.getByText("Work").parentElement as HTMLElement);
      expect(dot.getAttribute("style")).toBeNull();
      expect(dot.className.split(" ")).toContain("bg-data-neutral");
    },
  );

  test("a long name stays in the badge: the name is cut, the dot is not", () => {
    render(<TagBadge name="A tag with a very long name that does not fit" color="#1565C0" />);
    const name = screen.getByText("A tag with a very long name that does not fit");
    expect(name.className.split(" ")).toContain("truncate");
    const badge = name.parentElement as HTMLElement;
    expect(badge.className.split(" ")).toContain("max-w-full");
    expect(dotOf(badge).className.split(" ")).toContain("flex-none");
  });

  test("it cannot get the focus", () => {
    render(<TagBadge name="Work" color="#1565C0" />);
    expect((screen.getByText("Work").parentElement as HTMLElement).tabIndex).toBe(-1);
  });

  test("adds the app's className after the library's classes", () => {
    render(<TagBadge name="Work" color="#1565C0" className="mt-4 bg-surface" />);
    const classes = (screen.getByText("Work").parentElement as HTMLElement).className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "bg-surface"]);
    expect(classes).not.toContain("bg-subtle");
    expect(classes).toContain("text-primary");
  });

  test("passes other attributes to the <span>, and ref points to it", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<TagBadge ref={ref} name="Work" color="#1565C0" id="tag-work" title="The tag Work" />);
    const badge = screen.getByTitle("The tag Work");
    expect(badge.id).toBe("tag-work");
    expect(badge.getAttribute("data-slot")).toBe("tag");
    expect(ref.current).toBe(badge);
  });

  test("renders on the server", () => {
    expect(renderToString(<TagBadge name="Work" color="#1565C0" />)).toMatch(
      /^<span class="[^"]+" data-slot="tag"><span aria-hidden="true" class="[^"]+" data-slot="tag-color" style="background-color:#1565C0"><\/span><span class="truncate" data-slot="name">Work<\/span><\/span>$/,
    );
  });
});
