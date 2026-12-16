// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { MoveButtons } from "./index";
import { moveKey } from "../drag-reorder/index";

afterEach(cleanup);

const upButton = () => screen.getByRole("button", { name: "Move Coffee up" });
const downButton = () => screen.getByRole("button", { name: "Move Coffee down" });

/** A list of 3 names, each with its buttons, as a screen of an app has it. */
function List({ disabled = false, onOrder }: { disabled?: boolean; onOrder?: (names: string[]) => void }) {
  const [names, setNames] = useState(["Tea", "Coffee", "Juice"]);
  return (
    <ol>
      {names.map((name, index) => (
        <li key={name}>
          {name}
          <MoveButtons
            label={name}
            previous={names[index - 1]}
            next={names[index + 1]}
            disabled={disabled}
            onMove={(target) => {
              const next = moveKey(names, name, target);
              setNames(next);
              onOrder?.(next);
            }}
          />
        </li>
      ))}
    </ol>
  );
}

describe("MoveButtons", () => {
  test("renders two buttons, named for a screen reader, with a tooltip each", () => {
    render(<MoveButtons label="Coffee" previous={1} next={3} onMove={() => undefined} />);
    expect(upButton().title).toBe("Move up one position");
    expect(downButton().title).toBe("Move down one position");
    expect(upButton().getAttribute("data-slot")).toBe("move-up");
    expect(downButton().getAttribute("data-slot")).toBe("move-down");
    // The buttons are IconButtons of the size "sm".
    expect(upButton().getAttribute("data-size")).toBe("sm");
    expect(upButton().getAttribute("type")).toBe("button");
  });

  test("the up button is disabled for the first row, and the down button for the last row", () => {
    const { rerender } = render(<MoveButtons label="Coffee" next={3} onMove={() => undefined} />);
    expect(upButton().disabled).toBe(true);
    expect(downButton().disabled).toBe(false);

    rerender(<MoveButtons label="Coffee" previous={1} onMove={() => undefined} />);
    expect(upButton().disabled).toBe(false);
    expect(downButton().disabled).toBe(true);
  });

  test("disabled: both buttons are disabled", () => {
    render(<MoveButtons label="Coffee" previous={1} next={3} disabled onMove={() => undefined} />);
    expect(upButton().disabled).toBe(true);
    expect(downButton().disabled).toBe(true);
  });

  test("a press calls onMove with the key of the neighbour", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    render(<MoveButtons label="Coffee" previous={1} next={3} onMove={onMove} />);
    await user.click(upButton());
    expect(onMove).toHaveBeenLastCalledWith(1);
    await user.click(downButton());
    expect(onMove).toHaveBeenLastCalledWith(3);
    expect(onMove).toHaveBeenCalledTimes(2);
  });

  test("the keyboard: Tab reaches the buttons, and Enter moves the row", async () => {
    const user = userEvent.setup();
    const onOrder = vi.fn();
    render(<List onOrder={onOrder} />);
    // The first stop is the down button of Tea: its up button is disabled.
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(upButton());
    await user.keyboard("{Enter}");
    expect(onOrder).toHaveBeenLastCalledWith(["Coffee", "Tea", "Juice"]);
    // The row is the first one now, so the up button is disabled.
    expect(upButton().disabled).toBe(true);
  });

  test("a screen reader hears the move in a live region", async () => {
    const user = userEvent.setup();
    render(<List />);
    // The live region of the buttons of Coffee, wherever the row is.
    const status = () => upButton().parentElement?.querySelector('[data-slot="status"]') as HTMLElement;
    expect(status().textContent).toBe("");
    expect(status().className).toBe("sr-only");
    expect(status().getAttribute("data-slot")).toBe("status");
    await user.click(downButton());
    expect(status().textContent).toBe("Coffee moved down");
    await user.click(upButton());
    expect(status().textContent).toBe("Coffee moved up");
  });

  test("when the pressed button becomes disabled, the focus goes to the other button", async () => {
    const user = userEvent.setup();
    render(<List />);
    await user.click(upButton());
    // Coffee is the first row: the up button is disabled, and the focus is on the down button.
    expect(upButton().disabled).toBe(true);
    expect(document.activeElement).toBe(downButton());
    await user.click(downButton());
    await user.click(downButton());
    // Coffee is the last row.
    expect(downButton().disabled).toBe(true);
    expect(document.activeElement).toBe(upButton());
  });

  test("when the app disables the buttons while it saves, the focus comes back to the pressed button", async () => {
    const user = userEvent.setup();
    function Saving() {
      const [isSaving, setIsSaving] = useState(false);
      return (
        <>
          <MoveButtons label="Coffee" previous={1} next={3} disabled={isSaving} onMove={() => setIsSaving(true)} />
          <button type="button" onClick={() => setIsSaving(false)}>
            Saved
          </button>
        </>
      );
    }
    render(<Saving />);
    await user.click(downButton());
    expect(downButton().disabled).toBe(true);
    // What a browser that blurs a disabled button does (jsdom does not).
    act(() => downButton().blur());
    expect(document.activeElement).toBe(document.body);
    act(() => screen.getByRole("button", { name: "Saved" }).click());
    expect(document.activeElement).toBe(downButton());
  });

  test("the focus is not taken from an element the person moved it to", async () => {
    const user = userEvent.setup();
    function Saving() {
      const [isSaving, setIsSaving] = useState(false);
      return (
        <>
          <MoveButtons label="Coffee" previous={1} next={3} disabled={isSaving} onMove={() => setIsSaving(true)} />
          <button type="button" onClick={() => setIsSaving(false)}>
            Saved
          </button>
        </>
      );
    }
    render(<Saving />);
    await user.click(downButton());
    const saved = screen.getByRole("button", { name: "Saved" });
    await user.click(saved);
    expect(downButton().disabled).toBe(false);
    expect(document.activeElement).toBe(saved);
  });

  test("labels: the texts in another language", async () => {
    const user = userEvent.setup();
    render(
      <MoveButtons
        label="Café"
        previous={1}
        next={3}
        onMove={() => undefined}
        labels={{
          moveUp: (label) => `Subir ${label}`,
          moveDown: (label) => `Descer ${label}`,
          moveUpTitle: "Subir uma posição",
          moveDownTitle: "Descer uma posição",
          movedUp: (label) => `${label} subiu`,
          movedDown: (label) => `${label} desceu`,
        }}
      />,
    );
    const up = screen.getByRole("button", { name: "Subir Café" });
    expect(up.title).toBe("Subir uma posição");
    expect(screen.getByRole("button", { name: "Descer Café" }).title).toBe("Descer uma posição");
    await user.click(up);
    expect(screen.getByRole("status").textContent).toBe("Café subiu");
  });

  test("adds the app's className after the library's classes, on the wrapper", () => {
    render(<MoveButtons label="Coffee" previous={1} next={3} onMove={() => undefined} className="mt-4 gap-2" />);
    const wrapper = upButton().parentElement as HTMLElement;
    const classes = wrapper.className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "gap-2"]);
    // The app's "gap-2" replaces the library's "gap-1". The other classes of the library stay.
    expect(classes).not.toContain("gap-1");
    expect(classes).toContain("inline-flex");
  });

  test("passes other attributes to the wrapper, and ref points to it", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<MoveButtons ref={ref} id="order" data-testid="wrapper" label="Coffee" next={3} onMove={() => undefined} />);
    const wrapper = screen.getByTestId("wrapper");
    expect(wrapper.tagName).toBe("SPAN");
    expect(wrapper.id).toBe("order");
    expect(ref.current).toBe(wrapper);
    expect(wrapper.contains(upButton())).toBe(true);
  });
});
