// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { Avatar, avatarSizes, initialsOf } from "./index";

afterEach(cleanup);

const picture = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

describe("initialsOf", () => {
  test.each([
    ["Ana Souza", "AS"],
    ["Ana Maria de Souza", "AS"],
    ["  Ana   Souza  ", "AS"],
    ["Ana", "AN"],
    ["a", "A"],
    ["", ""],
  ])('the initials of "%s" are "%s"', (name, initials) => {
    expect(initialsOf(name)).toBe(initials);
  });
});

describe("Avatar", () => {
  test("renders the initials of the name, hidden from a screen reader, with the size md", () => {
    render(<Avatar name="Ana Souza" data-testid="avatar" />);
    const avatar = screen.getByTestId("avatar");
    expect(avatar.tagName).toBe("SPAN");
    expect(avatar.textContent).toBe("AS");
    expect(avatar.getAttribute("aria-hidden")).toBe("true");
    expect(avatar.getAttribute("data-size")).toBe("md");
    expect(avatar.className.split(" ")).toContain("bg-primary-muted");
    expect(avatar.querySelector("img")).toBeNull();
  });

  test("has the 3 sizes of the app Intraweb", () => {
    expect(avatarSizes).toEqual(["sm", "md", "lg"]);
  });

  test.each(avatarSizes)('has the size "%s"', (size) => {
    render(<Avatar name="Ana Souza" size={size} data-testid="avatar" />);
    expect(screen.getByTestId("avatar").getAttribute("data-size")).toBe(size);
  });

  test("with src, shows the picture with an empty alt on a quiet background", () => {
    render(<Avatar name="Ana Souza" src={picture} data-testid="avatar" />);
    const avatar = screen.getByTestId("avatar");
    const image = avatar.querySelector("img");
    expect(image?.getAttribute("src")).toBe(picture);
    expect(image?.getAttribute("alt")).toBe("");
    expect(image?.getAttribute("data-slot")).toBe("picture");
    expect(avatar.textContent).toBe("");
    expect(avatar.className.split(" ")).toContain("bg-subtle");
    expect(avatar.className.split(" ")).not.toContain("bg-primary-muted");
  });

  test("with an empty src, shows the initials", () => {
    render(<Avatar name="Ana Souza" src="" data-testid="avatar" />);
    expect(screen.getByTestId("avatar").textContent).toBe("AS");
  });

  test("an app can make it visible to a screen reader", () => {
    render(<Avatar name="Ana Souza" aria-hidden={false} role="img" aria-label="Ana Souza" />);
    expect(screen.getByRole("img", { name: "Ana Souza" }).textContent).toBe("AS");
  });

  test("adds the app's className after the library's classes", () => {
    render(<Avatar name="Ana Souza" className="mt-4 rounded-md" data-testid="avatar" />);
    const classes = screen.getByTestId("avatar").className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "rounded-md"]);
    // The app's "rounded-md" replaces the library's "rounded-full". The other classes of the library stay.
    expect(classes).not.toContain("rounded-full");
    expect(classes).toContain("size-10");
  });

  test("passes other attributes to the <span>, and ref points to it", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Avatar ref={ref} name="Ana Souza" id="avatar" title="Ana" />);
    const avatar = screen.getByTitle("Ana");
    expect(avatar.id).toBe("avatar");
    expect(ref.current).toBe(avatar);
  });

  test("renders on the server", () => {
    expect(renderToString(<Avatar name="Ana Souza" size="lg" />)).toMatch(
      /^<span aria-hidden="true" class="[^"]+" data-size="lg">AS<\/span>$/,
    );
  });
});
