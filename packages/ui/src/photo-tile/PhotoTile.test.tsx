// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { PhotoTile, photoTileSizes } from "./index";

afterEach(cleanup);

function PictureIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return <svg {...props} data-testid="icon" viewBox="0 0 24 24" />;
}

const classesOf = (element: Element | null) => (element as HTMLElement).className.split(" ");

describe("PhotoTile", () => {
  test("shows the photo with its text, and is not a link or a button", () => {
    render(<PhotoTile src="/plant.jpg" alt="The whole plant" />);
    expect(screen.getByRole("img", { name: "The whole plant" }).getAttribute("src")).toBe("/plant.jpg");
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  test("the first size is the default, and each size has its own shape", () => {
    const { container } = render(<PhotoTile src="/plant.jpg" alt="Plant" />);
    expect(container.firstElementChild?.getAttribute("data-size")).toBe(photoTileSizes[0]);
    expect(classesOf(container.firstElementChild)).toEqual(expect.arrayContaining(["aspect-[5/6]", "w-full"]));
    const { container: small } = render(<PhotoTile src="/plant.jpg" alt="Plant" size="sm" />);
    expect(classesOf(small.firstElementChild)).toEqual(expect.arrayContaining(["h-18", "w-16"]));
  });

  test("without a photo it shows the icon, and a screen reader reads the text", () => {
    const { container } = render(<PhotoTile alt="No photo" emptyIcon={PictureIcon} />);
    expect(screen.getByRole("img", { name: "No photo" })).toBe(container.querySelector('[data-slot="empty"]'));
    expect(screen.getByTestId("icon").getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("img")).toBeNull();
  });

  test("with href it is a link, rendered with linkComponent", () => {
    function AppLink(props: ComponentProps<"a">) {
      return <a {...props} data-app-link="" />;
    }
    render(<PhotoTile src="/plant.jpg" alt="The whole plant" href="/photos/1" linkComponent={AppLink} />);
    const link = screen.getByRole("link", { name: "The whole plant" });
    expect(link.getAttribute("href")).toBe("/photos/1");
    expect(link.hasAttribute("data-app-link")).toBe(true);
  });

  test("a press on the photo and a press on an action do not mix", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const onMore = vi.fn();
    render(
      <PhotoTile
        src="/plant.jpg"
        alt="The whole plant"
        onClick={onOpen}
        actions={
          <button type="button" onClick={onMore}>
            More
          </button>
        }
      />,
    );
    const photo = screen.getByRole("button", { name: "The whole plant" });
    expect(photo.getAttribute("type")).toBe("button");
    expect(photo.contains(screen.getByRole("button", { name: "More" }))).toBe(false);
    await user.click(screen.getByRole("button", { name: "More" }));
    expect([onOpen.mock.calls.length, onMore.mock.calls.length]).toEqual([0, 1]);
    await user.click(photo);
    expect([onOpen.mock.calls.length, onMore.mock.calls.length]).toEqual([1, 1]);
  });

  test("the tag is shown, and is not part of the button", () => {
    const { container } = render(<PhotoTile src="/plant.jpg" alt="Plant" onClick={() => {}} tag="Main" />);
    expect(container.querySelector('[data-slot="tag"]')?.textContent).toBe("Main");
    expect(screen.getByRole("button").textContent).toBe("");
  });

  test("an empty place has no element", () => {
    const { container } = render(<PhotoTile src="/plant.jpg" alt="Plant" />);
    for (const slot of ["tag", "actions", "status"]) {
      expect(container.querySelector(`[data-slot="${slot}"]`)).toBeNull();
    }
  });

  test("sending and failed show their text, with their own mark", () => {
    const { container, rerender } = render(
      <PhotoTile src="/plant.jpg" alt="Plant" status="sending" statusText="Sending" />,
    );
    expect(screen.getByText("Sending")).toBeTruthy();
    expect(container.querySelector('[data-slot="spinner"]')).not.toBeNull();
    rerender(<PhotoTile src="/plant.jpg" alt="Plant" status="failed" statusText="Not sent" />);
    expect(screen.getByText("Not sent")).toBeTruthy();
    expect(container.querySelector('[data-slot="error-icon"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="spinner"]')).toBeNull();
  });

  test("in the small size only a screen reader reads the text of the state", () => {
    render(<PhotoTile src="/plant.jpg" alt="Plant" size="sm" status="failed" statusText="Not sent" />);
    expect(classesOf(screen.getByText("Not sent"))).toEqual(["sr-only"]);
  });

  test("className, other props and ref go to the outermost <div>, after the library's classes", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<PhotoTile ref={ref} id="photo-1" src="/plant.jpg" alt="Plant" className="w-40" />);
    const classes = classesOf(container.firstElementChild);
    expect(classes.at(-1)).toBe("w-40");
    expect(classes).not.toContain("w-full");
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.id).toBe("photo-1");
  });

  test("renders on the server", () => {
    expect(renderToString(<PhotoTile src="/plant.jpg" alt="The whole plant" />)).toContain("The whole plant");
  });
});
