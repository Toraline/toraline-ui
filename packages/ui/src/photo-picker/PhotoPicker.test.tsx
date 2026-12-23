// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { PhotoPicker, photoPickerOrientations } from "./index";
import type { PhotoPickerProps } from "./index";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const photos = [
  { id: "whole", src: "/whole.jpg", label: "The whole plant" },
  { id: "leaf", src: "/leaf.jpg", label: "A leaf" },
  { id: "room", src: "/room.jpg", label: "In a room" },
];

function Example({ onSelect, ...props }: Partial<PhotoPickerProps>) {
  const [selectedId, setSelectedId] = useState("whole");
  return (
    <PhotoPicker
      aria-label="Photos of the plant"
      photos={photos}
      selectedId={selectedId}
      onSelect={(id) => {
        setSelectedId(id);
        onSelect?.(id);
      }}
      {...props}
    />
  );
}

const isChosen = (name: string) => (screen.getByRole("radio", { name }) as HTMLInputElement).checked;

describe("PhotoPicker", () => {
  test("is a named group with one radio button for each photo, and only the chosen one is checked", () => {
    const { container } = render(<Example />);
    expect(screen.getByRole("radiogroup", { name: "Photos of the plant" })).toBe(container.firstElementChild);
    expect(photos.map((photo) => isChosen(photo.label))).toEqual([true, false, false]);
    expect([...container.querySelectorAll("img")].map((picture) => picture.getAttribute("src"))).toEqual(
      photos.map((photo) => photo.src),
    );
  });

  test("a press and an arrow key choose a photo and tell the app its id", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Example onSelect={onSelect} />);
    await user.click(screen.getByRole("radio", { name: "A leaf" }));
    expect(isChosen("A leaf")).toBe(true);
    await user.keyboard("{ArrowRight}");
    expect(isChosen("In a room")).toBe(true);
    expect(onSelect.mock.calls).toEqual([["leaf"], ["room"]]);
  });

  test("two lists of a page do not change each other", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Example aria-label="First" />
        <Example aria-label="Second" />
      </>,
    );
    await user.click(screen.getAllByRole("radio", { name: "A leaf" })[0] as HTMLElement);
    const checked = screen.getAllByRole("radio").map((input) => (input as HTMLInputElement).checked);
    expect(checked).toEqual([false, true, false, true, false, false]);
  });

  test("the list scrolls until the chosen photo is inside it", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "photo" ? new DOMRect(500, 0, 60, 68) : new DOMRect(0, 0, 300, 76);
    });
    const { container } = render(<Example selectedId="room" />);
    expect((container.firstElementChild as HTMLElement).scrollLeft).toBe(264);
  });

  test("the first orientation is the default, and each one places the photos in its own way", () => {
    const { container } = render(<Example />);
    const looks = photoPickerOrientations.map((orientation) => {
      const { container: box } = render(<Example orientation={orientation} />);
      return (box.firstElementChild as HTMLElement).className;
    });
    expect((container.firstElementChild as HTMLElement).className).toBe(looks[0]);
    expect(new Set(looks).size).toBe(photoPickerOrientations.length);
  });

  test("className, other props and ref go to the outermost element, after the library's classes", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<Example ref={ref} id="photos" className="gap-4" />);
    const classes = (container.firstElementChild as HTMLElement).className.split(" ");
    expect(classes.at(-1)).toBe("gap-4");
    expect(classes).not.toContain("gap-2");
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.id).toBe("photos");
  });

  test("renders on the server", () => {
    expect(renderToString(<Example />)).toContain('role="radiogroup"');
  });
});
