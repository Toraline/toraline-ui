// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useRef, useState } from "react";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { SHEET_SWIPE_DISTANCE, Sheet } from "./Sheet";
import type { SheetProps } from "./index";

afterEach(cleanup);

/** A page with a button that opens the Sheet, as an app does it. */
function Page({
  children = (
    <>
      <button>Add to a list</button>
      <button>Remove from my library</button>
    </>
  ),
  ...sheetProps
}: Partial<SheetProps> & { children?: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)}>Options</button>
      <button>Another button of the page</button>
      {isOpen ? (
        <Sheet title="Item options" onClose={() => setIsOpen(false)} {...sheetProps}>
          {children}
        </Sheet>
      ) : null}
    </>
  );
}

const getOpener = () => screen.getByRole("button", { name: "Options" });
const getDialog = () => screen.getByRole("dialog", { name: "Item options" });
const queryDialog = () => screen.queryByRole("dialog");
const getHandle = () => getDialog().querySelector('[data-slot="handle"]') as HTMLElement;

async function openSheet() {
  const user = userEvent.setup();
  await user.click(getOpener());
  return user;
}

/** A swipe on the handle: down at "from", a move, and up at "to", "duration" milliseconds later. */
function swipe(handle: HTMLElement, from: number, to: number, duration: number) {
  const now = vi.spyOn(performance, "now").mockReturnValue(1000);
  fireEvent.pointerDown(handle, { clientY: from, pointerId: 1 });
  now.mockReturnValue(1000 + duration);
  fireEvent.pointerMove(handle, { clientY: to, pointerId: 1 });
  fireEvent.pointerUp(handle, { clientY: to, pointerId: 1 });
  now.mockRestore();
}

describe("Sheet", () => {
  test("is a dialog with its title as its name, rendered in <body>", () => {
    render(
      <Sheet title="Item options" onClose={() => undefined}>
        The rows
      </Sheet>,
    );
    const dialog = getDialog();
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.textContent).toContain("The rows");
    expect(screen.getByRole("heading", { level: 2, name: "Item options" })).toBeDefined();
    expect(dialog.parentElement?.parentElement).toBe(document.body);
    expect(dialog.parentElement?.getAttribute("data-slot")).toBe("backdrop");
  });

  test("on a phone it is at the bottom with round corners at the top; from md it is in the middle", () => {
    render(
      <Sheet title="Item options" onClose={() => undefined}>
        The rows
      </Sheet>,
    );
    const backdropClasses = (getDialog().parentElement as HTMLElement).className.split(" ");
    expect(backdropClasses).toEqual(expect.arrayContaining(["items-end", "md:items-center", "bg-overlay"]));
    const classes = getDialog().className.split(" ");
    expect(classes).toEqual(expect.arrayContaining(["rounded-t-2xl", "md:rounded-xl", "bg-surface", "shadow-2xl"]));
  });

  test("slides up only when the person accepts motion", () => {
    render(
      <Sheet title="Item options" onClose={() => undefined}>
        The rows
      </Sheet>,
    );
    const classes = getDialog().className.split(" ");
    expect(classes).toContain("motion-safe:starting:translate-y-full");
    expect(classes.filter((name) => name.includes("translate") && !name.startsWith("motion-safe:") && !name.startsWith("md:motion-safe:"))).toEqual([]);
  });

  test("the dialog is 512 pixels wide at most from 768 pixels", () => {
    render(
      <Sheet title="Item options" onClose={() => undefined}>
        The rows
      </Sheet>,
    );
    expect(getDialog().className.split(" ")).toContain("md:max-w-lg");
    expect(getDialog().hasAttribute("data-size")).toBe(false);
  });

  test("when it opens, the focus goes to the sheet", async () => {
    render(<Page />);
    await openSheet();
    expect(document.activeElement).toBe(getDialog());
  });

  test("when it opens, the focus goes to the element with data-overlay-autofocus when there is one", async () => {
    render(
      <Page>
        <button>Add to a list</button>
        <button data-overlay-autofocus="">Cancel</button>
      </Page>,
    );
    await openSheet();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
  });

  test("the keyboard: Tab stays inside the sheet and goes around", async () => {
    render(<Page />);
    const user = await openSheet();
    const close = screen.getByRole("button", { name: "Close" });
    const add = screen.getByRole("button", { name: "Add to a list" });
    const remove = screen.getByRole("button", { name: "Remove from my library" });

    await user.tab();
    expect(document.activeElement).toBe(close);
    await user.tab();
    expect(document.activeElement).toBe(add);
    await user.tab();
    expect(document.activeElement).toBe(remove);
    await user.tab();
    expect(document.activeElement).toBe(close);
  });

  test("the keyboard: Escape closes the sheet and gives the focus back to the button that opened it", async () => {
    render(<Page />);
    const user = await openSheet();
    await user.keyboard("{Escape}");
    expect(queryDialog()).toBeNull();
    expect(document.activeElement).toBe(getOpener());
  });

  test("the button with the cross closes the sheet; closeLabel is its name", async () => {
    render(<Page closeLabel="Fechar" />);
    const user = await openSheet();
    await user.click(screen.getByRole("button", { name: "Fechar" }));
    expect(queryDialog()).toBeNull();
    expect(document.activeElement).toBe(getOpener());
  });

  test("a click on the dark layer closes the sheet; a click inside does not", async () => {
    render(<Page />);
    const user = await openSheet();
    await user.click(screen.getByRole("heading", { name: "Item options" }));
    expect(queryDialog()).not.toBeNull();
    await user.click(getDialog().parentElement as HTMLElement);
    expect(queryDialog()).toBeNull();
  });

  test("a press that starts inside the sheet and ends on the dark layer does not close it", async () => {
    render(<Page />);
    await openSheet();
    fireEvent.mouseDown(screen.getByRole("button", { name: "Add to a list" }));
    fireEvent.click(getDialog().parentElement as HTMLElement);
    expect(queryDialog()).not.toBeNull();
  });

  test("a swipe down on the handle, far enough, closes the sheet", async () => {
    render(<Page />);
    await openSheet();
    swipe(getHandle(), 100, 100 + SHEET_SWIPE_DISTANCE, 1000);
    expect(queryDialog()).toBeNull();
  });

  test("a short and fast swipe down closes the sheet", async () => {
    render(<Page />);
    await openSheet();
    swipe(getHandle(), 100, 140, 40);
    expect(queryDialog()).toBeNull();
  });

  test("a short and slow swipe puts the sheet back in its place", async () => {
    render(<Page />);
    await openSheet();
    const handle = getHandle();
    const now = vi.spyOn(performance, "now").mockReturnValue(1000);
    fireEvent.pointerDown(handle, { clientY: 100, pointerId: 1 });
    now.mockReturnValue(1500);
    fireEvent.pointerMove(handle, { clientY: 140, pointerId: 1 });
    expect(getDialog().style.transform).toBe("translateY(40px)");
    fireEvent.pointerUp(handle, { clientY: 140, pointerId: 1 });
    now.mockRestore();
    expect(queryDialog()).not.toBeNull();
    expect(getDialog().style.transform).toBe("");
  });

  test("a swipe up does not close the sheet and does not move it", async () => {
    render(<Page />);
    await openSheet();
    const handle = getHandle();
    fireEvent.pointerDown(handle, { clientY: 300, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientY: 100, pointerId: 1 });
    expect(getDialog().style.transform).toBe("");
    fireEvent.pointerUp(handle, { clientY: 100, pointerId: 1 });
    expect(queryDialog()).not.toBeNull();
  });

  test("the handle is decoration, shown only on a phone", async () => {
    render(<Page />);
    await openSheet();
    const handle = getHandle();
    expect(handle.getAttribute("aria-hidden")).toBe("true");
    expect(handle.className.split(" ")).toEqual(expect.arrayContaining(["md:hidden", "touch-none"]));
    expect((handle.firstElementChild as HTMLElement).className.split(" ")).toContain("bg-handle");
  });

  test("the page behind does not scroll while the sheet is open", async () => {
    document.body.style.overflow = "auto";
    render(<Page />);
    const user = await openSheet();
    expect(document.body.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.body.style.overflow).toBe("auto");
    document.body.style.overflow = "";
  });

  test("hideTitle hides the title from the eye and keeps it as the name of the sheet", async () => {
    render(<Page hideTitle />);
    await openSheet();
    const heading = screen.getByRole("heading", { name: "Item options" });
    expect(heading.className).toBe("sr-only");
    expect(getDialog()).toBeDefined();
  });

  test("with hideTitle, the header has no line under it", async () => {
    render(<Page hideTitle />);
    await openSheet();
    const header = getDialog().querySelector('[data-slot="header"]') as HTMLElement;
    expect(header.className.split(" ")).not.toContain("border-b");
  });

  test("with hideTitle, the header floats over the first row of the content", async () => {
    render(<Page hideTitle />);
    await openSheet();
    const header = getDialog().querySelector('[data-slot="header"]') as HTMLElement;
    expect(header.className.split(" ")).toEqual(expect.arrayContaining(["absolute", "end-0", "top-6", "md:top-0"]));
    expect(getDialog().className.split(" ")).toContain("relative");
  });

  test("with a visible title, the header keeps its line", async () => {
    render(<Page />);
    await openSheet();
    const header = getDialog().querySelector('[data-slot="header"]') as HTMLElement;
    expect(header.className.split(" ")).toContain("border-b");
  });

  test("actions are shown next to the title, before the button that closes", async () => {
    render(<Page actions={<a href="/items/1">Open the item</a>} />);
    await openSheet();
    const actions = getDialog().querySelector('[data-slot="actions"]') as HTMLElement;
    expect(actions.firstElementChild).toBe(screen.getByRole("link", { name: "Open the item" }));
    expect(actions.lastElementChild).toBe(screen.getByRole("button", { name: "Close" }));
  });

  test("the footer stays at the bottom, outside the body that scrolls, above the safe area", async () => {
    render(<Page footer={<button>Save</button>} />);
    await openSheet();
    const footer = getDialog().querySelector('[data-slot="footer"]') as HTMLElement;
    const body = getDialog().querySelector('[data-slot="body"]') as HTMLElement;
    expect(footer.contains(screen.getByRole("button", { name: "Save" }))).toBe(true);
    expect(body.contains(footer)).toBe(false);
    expect(body.className.split(" ")).toContain("overflow-y-auto");
    expect(footer.className).toContain("env(safe-area-inset-bottom)");
    expect(body.className).not.toContain("env(safe-area-inset-bottom)");
  });

  test("with no footer, the body leaves room for the safe area", async () => {
    render(<Page />);
    await openSheet();
    const body = getDialog().querySelector('[data-slot="body"]') as HTMLElement;
    expect(body.className).toContain("env(safe-area-inset-bottom)");
  });

  test("the inner parts have data-slot", async () => {
    render(<Page footer={<button>Save</button>} />);
    await openSheet();
    const slots = Array.from(getDialog().querySelectorAll("[data-slot]")).map((element) =>
      element.getAttribute("data-slot"),
    );
    expect(slots).toEqual(["handle", "header", "title", "actions", "body", "footer"]);
  });

  test("puts the app's className on the sheet, after the library's classes", () => {
    render(
      <Sheet title="Item options" onClose={() => undefined} className="md:max-w-md">
        The rows
      </Sheet>,
    );
    const classes = getDialog().className.split(" ");
    expect(classes.at(-1)).toBe("md:max-w-md");
    expect(classes).not.toContain("md:max-w-lg");
  });

  test("passes other attributes to the sheet, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Sheet title="Item options" onClose={() => undefined} ref={ref} data-testid="sheet" aria-describedby="help">
        The rows
      </Sheet>,
    );
    expect(ref.current).toBe(screen.getByTestId("sheet"));
    expect(getDialog().getAttribute("aria-describedby")).toBe("help");
  });

  test("renders nothing on the server: the sheet needs <body>", () => {
    expect(
      renderToString(
        <Sheet title="Item options" onClose={() => undefined}>
          The rows
        </Sheet>,
      ),
    ).toBe("");
  });

  test("open={false} renders nothing and does not lock the scroll of the page", () => {
    render(
      <Sheet open={false} title="Item options" onClose={() => undefined}>
        The rows
      </Sheet>,
    );
    expect(queryDialog()).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  test("fallbackFocus gets the focus when the button that opened the sheet left the page", async () => {
    function RemovablePage() {
      const [isOpen, setIsOpen] = useState(false);
      const [hasOpener, setHasOpener] = useState(true);
      const fallback = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button ref={fallback}>Back to the list</button>
          {hasOpener ? <button onClick={() => setIsOpen(true)}>Options</button> : null}
          <Sheet open={isOpen} title="Item options" onClose={() => setIsOpen(false)} fallbackFocus={fallback}>
            <button
              onClick={() => {
                setHasOpener(false);
                setIsOpen(false);
              }}
            >
              Remove from my library
            </button>
          </Sheet>
        </>
      );
    }
    render(<RemovablePage />);
    const user = await openSheet();
    await user.click(screen.getByRole("button", { name: "Remove from my library" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Back to the list" }));
  });

  test("onClose is called once for one Escape", async () => {
    const onClose = vi.fn();
    render(
      <Sheet title="Item options" onClose={onClose}>
        The rows
      </Sheet>,
    );
    await userEvent.setup().keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
