// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { AddPhotoTile } from "./index";

afterEach(cleanup);

function CameraIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return <svg {...props} data-testid="icon" viewBox="0 0 24 24" />;
}

const required = { label: "Add a photo", icon: CameraIcon };
const input = () => screen.getByLabelText<HTMLInputElement>("Add a photo");
const leaf = new File(["leaf"], "leaf.jpg", { type: "image/jpeg" });
const plant = new File(["plant"], "plant.png", { type: "image/png" });

describe("AddPhotoTile", () => {
  test("is a file input for images with the name of its text, and the icon is decoration", () => {
    render(<AddPhotoTile {...required} onAddPhotos={() => {}} />);
    expect(input().type).toBe("file");
    expect(input().accept).toBe("image/*");
    expect(input().multiple).toBe(false);
    expect(screen.getByTestId("icon").getAttribute("aria-hidden")).toBe("true");
  });

  test("gives the chosen files to the app, and the same file can be chosen again", async () => {
    const user = userEvent.setup();
    const onAddPhotos = vi.fn();
    render(<AddPhotoTile {...required} onAddPhotos={onAddPhotos} />);
    await user.upload(input(), leaf);
    expect(input().value).toBe("");
    await user.upload(input(), leaf);
    expect(onAddPhotos.mock.calls).toEqual([[[leaf]], [[leaf]]]);
  });

  test("with multiple, gives all the files at once", async () => {
    const user = userEvent.setup();
    const onAddPhotos = vi.fn();
    render(<AddPhotoTile {...required} onAddPhotos={onAddPhotos} multiple />);
    await user.upload(input(), [leaf, plant]);
    expect(onAddPhotos.mock.calls).toEqual([[[leaf, plant]]]);
  });

  test("closing the choice of files without a file does not call the app", () => {
    const onAddPhotos = vi.fn();
    render(<AddPhotoTile {...required} onAddPhotos={onAddPhotos} />);
    fireEvent.change(input(), { target: { files: [] } });
    expect(onAddPhotos).not.toHaveBeenCalled();
  });

  test("loading: a turning circle, a press or a dropped file does nothing, and the focus stays", () => {
    const onAddPhotos = vi.fn();
    const onClick = vi.fn();
    const { container, rerender } = render(<AddPhotoTile {...required} onAddPhotos={onAddPhotos} />);
    input().focus();
    rerender(<AddPhotoTile {...required} onAddPhotos={onAddPhotos} onClick={onClick} loading />);
    expect(document.activeElement).toBe(input());
    expect(input().getAttribute("aria-disabled")).toBe("true");
    expect(input().getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector('[data-slot="spinner"]')).not.toBeNull();
    expect(screen.queryByTestId("icon")).toBeNull();
    const press = createEvent.click(input());
    fireEvent(input(), press);
    expect(press.defaultPrevented).toBe(true);
    fireEvent.change(input(), { target: { files: [leaf] } });
    expect(onClick).not.toHaveBeenCalled();
    expect(onAddPhotos).not.toHaveBeenCalled();
  });

  test("disabled is the HTML attribute", () => {
    render(<AddPhotoTile {...required} onAddPhotos={() => {}} disabled />);
    expect(input().disabled).toBe(true);
  });

  test("className goes to the <label>, and every other prop and ref go to the <input>", () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <AddPhotoTile {...required} onAddPhotos={() => {}} ref={ref} id="new-photo" capture="environment" className="w-40" />,
    );
    expect((container.firstElementChild as HTMLElement).className.split(" ").at(-1)).toBe("w-40");
    expect(ref.current).toBe(input());
    expect(input().id).toBe("new-photo");
    expect(input().getAttribute("capture")).toBe("environment");
  });

  test("renders on the server", () => {
    expect(renderToString(<AddPhotoTile {...required} onAddPhotos={() => {}} />)).toContain("Add a photo");
  });
});
