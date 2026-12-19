// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useRef, useState } from "react";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { darkTheme, lightTheme } from "@toraline.tech/tokens";
import { Modal, modalSizes } from "./index";
import type { ModalProps } from "./index";

afterEach(cleanup);

/** A page with a button that opens the Modal, as an app does it. */
function Page({
  children = (
    <>
      <input aria-label="Name" />
      <button>Save</button>
    </>
  ),
  ...modalProps
}: Partial<ModalProps> & { children?: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)}>New client</button>
      <button>Another button of the page</button>
      {isOpen ? (
        <Modal title="New client" onClose={() => setIsOpen(false)} {...modalProps}>
          {children}
        </Modal>
      ) : null}
    </>
  );
}

const getOpener = () => screen.getByRole("button", { name: "New client" });
const getDialog = () => screen.getByRole("dialog", { name: "New client" });
const queryDialog = () => screen.queryByRole("dialog");

async function openModal() {
  const user = userEvent.setup();
  await user.click(getOpener());
  return user;
}

describe("Modal", () => {
  test("is a dialog with its title as its name, rendered in <body>", () => {
    render(
      <Modal title="New client" onClose={() => undefined}>
        The form
      </Modal>,
    );
    const dialog = getDialog();
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.textContent).toContain("The form");
    expect(screen.getByRole("heading", { level: 2, name: "New client" })).toBeDefined();
    expect(dialog.parentElement?.parentElement).toBe(document.body);
    expect(dialog.parentElement?.getAttribute("data-slot")).toBe("backdrop");
  });

  test("has the sizes of the app Intraweb, and lg when the size is missing", () => {
    expect(modalSizes).toEqual(["md", "lg", "xl", "full"]);
    render(
      <Modal title="New client" onClose={() => undefined}>
        The form
      </Modal>,
    );
    expect(getDialog().getAttribute("data-size")).toBe("lg");
    expect(getDialog().className.split(" ")).toContain("max-w-2xl");
  });

  test.each([
    ["md", "max-w-lg"],
    ["lg", "max-w-2xl"],
    ["xl", "max-w-4xl"],
    ["full", "max-w-6xl"],
  ] as const)('has the size "%s": the class "%s"', (size, widthClass) => {
    render(
      <Modal title="New client" size={size} onClose={() => undefined}>
        The form
      </Modal>,
    );
    expect(getDialog().getAttribute("data-size")).toBe(size);
    expect(getDialog().className.split(" ")).toContain(widthClass);
  });

  test("when it opens, the focus goes to the dialog", async () => {
    render(<Page />);
    await openModal();
    expect(document.activeElement).toBe(getDialog());
  });

  test("when it opens, the focus goes to the element with data-overlay-autofocus when there is one", async () => {
    render(
      <Page>
        <button>Delete</button>
        <button data-overlay-autofocus="">Cancel</button>
      </Page>,
    );
    await openModal();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
  });

  test("the keyboard: Tab stays inside the dialog and goes around", async () => {
    render(<Page />);
    const user = await openModal();
    const close = screen.getByRole("button", { name: "Close" });
    const name = screen.getByRole("textbox", { name: "Name" });
    const save = screen.getByRole("button", { name: "Save" });

    await user.tab();
    expect(document.activeElement).toBe(close);
    await user.tab();
    expect(document.activeElement).toBe(name);
    await user.tab();
    expect(document.activeElement).toBe(save);
    // After the last element comes the first, not the page behind.
    await user.tab();
    expect(document.activeElement).toBe(close);
  });

  test("the keyboard: Shift+Tab stays inside the dialog and goes around", async () => {
    render(<Page />);
    const user = await openModal();
    const close = screen.getByRole("button", { name: "Close" });
    const save = screen.getByRole("button", { name: "Save" });

    // From the dialog itself, right after it opened.
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(save);
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(close);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(save);
  });

  test("the keyboard: Tab skips a disabled element and an element with tabindex -1", async () => {
    render(
      <Page>
        <button disabled>Disabled</button>
        <button tabIndex={-1}>Not in the Tab order</button>
        <a href="/help">Help</a>
      </Page>,
    );
    const user = await openModal();
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Help" }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }));
  });

  test("the focus that lands on the page behind is brought back to the dialog", async () => {
    render(<Page />);
    const user = await openModal();
    screen.getByRole("button", { name: "Another button of the page" }).focus();
    expect(document.activeElement).toBe(getDialog());

    // After a click on the dark layer the focus is on no element: Tab goes into the dialog.
    (document.activeElement as HTMLElement).blur();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }));
  });

  test("the keyboard: Escape closes the dialog and gives the focus back to the button that opened it", async () => {
    render(<Page />);
    const user = await openModal();
    await user.tab();
    await user.keyboard("{Escape}");
    expect(queryDialog()).toBeNull();
    expect(document.activeElement).toBe(getOpener());
  });

  test("the button with the cross closes the dialog and gives the focus back", async () => {
    render(<Page />);
    const user = await openModal();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(queryDialog()).toBeNull();
    expect(document.activeElement).toBe(getOpener());
  });

  test("closeLabel is the name of the button with the cross", async () => {
    render(<Page closeLabel="Fechar" />);
    await openModal();
    expect(screen.getByRole("button", { name: "Fechar" })).toBeDefined();
  });

  test("Escape closes only the newest of two open dialogs", async () => {
    const user = userEvent.setup();
    const onCloseFirst = vi.fn();
    const onCloseSecond = vi.fn();
    const { rerender } = render(
      <Modal title="Product" onClose={onCloseFirst}>
        The product
      </Modal>,
    );
    rerender(
      <>
        <Modal title="Product" onClose={onCloseFirst}>
          The product
        </Modal>
        <Modal title="Recipe" onClose={onCloseSecond}>
          The recipe
        </Modal>
      </>,
    );
    expect(document.activeElement).toBe(screen.getByRole("dialog", { name: "Recipe" }));

    await user.keyboard("{Escape}");
    expect(onCloseSecond).toHaveBeenCalledTimes(1);
    expect(onCloseFirst).not.toHaveBeenCalled();

    rerender(
      <Modal title="Product" onClose={onCloseFirst}>
        The product
      </Modal>,
    );
    // The focus is back in the first dialog, where it was.
    expect(document.activeElement).toBe(screen.getByRole("dialog", { name: "Product" }));
    await user.keyboard("{Escape}");
    expect(onCloseFirst).toHaveBeenCalledTimes(1);
  });

  test("while it is open, the page behind is inert; when it closes, the page is usable and gets the focus back", async () => {
    const { container } = render(<Page />);
    const user = await openModal();
    expect(container.hasAttribute("inert")).toBe(true);
    const backdrop = getDialog().parentElement as HTMLElement;
    expect(backdrop.hasAttribute("inert")).toBe(false);

    await user.keyboard("{Escape}");
    expect(queryDialog()).toBeNull();
    expect(container.hasAttribute("inert")).toBe(false);
    expect(document.activeElement).toBe(getOpener());
  });

  test("an element added to <body> after the dialog opened stays usable, for example the menu of an ActionMenu", async () => {
    render(<Page />);
    await openModal();
    const menuLayer = document.createElement("div");
    document.body.append(menuLayer);
    expect(menuLayer.hasAttribute("inert")).toBe(false);
    menuLayer.remove();
  });

  test("an element that the app made inert stays inert after the dialog closes", async () => {
    const appLayer = document.createElement("div");
    appLayer.setAttribute("inert", "");
    document.body.append(appLayer);
    render(<Page />);
    const user = await openModal();
    await user.keyboard("{Escape}");
    expect(appLayer.hasAttribute("inert")).toBe(true);
    appLayer.remove();
  });

  test("with two dialogs open, the page stays inert until the last one closes, in any order", () => {
    const { container, rerender } = render(
      <>
        <Modal title="Product" onClose={() => undefined}>
          The product
        </Modal>
        <Modal title="Recipe" onClose={() => undefined}>
          The recipe
        </Modal>
      </>,
    );
    const firstBackdrop = screen.getByRole("dialog", { name: "Product" }).parentElement as HTMLElement;
    const secondBackdrop = screen.getByRole("dialog", { name: "Recipe" }).parentElement as HTMLElement;
    // The newest dialog covers the first one.
    expect(firstBackdrop.hasAttribute("inert")).toBe(true);
    expect(secondBackdrop.hasAttribute("inert")).toBe(false);

    // The first one closes before the newest.
    rerender(
      <Modal title="Recipe" onClose={() => undefined}>
        The recipe
      </Modal>,
    );
    expect(container.hasAttribute("inert")).toBe(true);

    rerender(<></>);
    expect(container.hasAttribute("inert")).toBe(false);
  });

  test("a click on the dark layer closes the dialog; a click inside does not", async () => {
    render(<Page />);
    const user = await openModal();
    await user.click(screen.getByRole("textbox", { name: "Name" }));
    expect(queryDialog()).not.toBeNull();

    await user.click(getDialog().parentElement as HTMLElement);
    expect(queryDialog()).toBeNull();
  });

  test("a press that starts inside the dialog and ends on the dark layer does not close it", async () => {
    render(<Page />);
    await openModal();
    const backdrop = getDialog().parentElement as HTMLElement;
    // A person selects text in the field and lets go outside the dialog.
    fireEvent.mouseDown(screen.getByRole("textbox", { name: "Name" }));
    fireEvent.click(backdrop);
    expect(queryDialog()).not.toBeNull();
  });

  test("the page behind does not scroll while the dialog is open", async () => {
    document.body.style.overflow = "auto";
    render(<Page />);
    const user = await openModal();
    expect(document.body.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.body.style.overflow).toBe("auto");
    document.body.style.overflow = "";
  });

  test("actions are shown next to the title, before the button that closes", async () => {
    render(<Page actions={<a href="/clients/new">Open the full page</a>} />);
    await openModal();
    const actions = getDialog().querySelector('[data-slot="actions"]') as HTMLElement;
    expect(actions.firstElementChild).toBe(screen.getByRole("link", { name: "Open the full page" }));
    expect(actions.lastElementChild).toBe(screen.getByRole("button", { name: "Close" }));
  });

  test("the inner parts have data-slot", async () => {
    render(<Page />);
    await openModal();
    const slots = Array.from(getDialog().querySelectorAll("[data-slot]")).map((element) =>
      element.getAttribute("data-slot"),
    );
    expect(slots).toEqual(["handle", "header", "title", "actions", "body"]);
    expect(getDialog().querySelector('[data-slot="handle"]')?.getAttribute("aria-hidden")).toBe("true");
  });

  test("the small bar of the sheet has the grey of Intraweb's bar, a token with the same value in both themes", async () => {
    render(<Page />);
    await openModal();
    const handle = getDialog().querySelector('[data-slot="handle"]') as HTMLElement;
    expect(handle.className.split(" ")).toContain("bg-handle");
    expect(lightTheme.tokens["bg-handle"]).toBe("var(--color-slate-300)");
    expect(darkTheme.tokens["bg-handle"]).toBe(lightTheme.tokens["bg-handle"]);
  });

  test("puts the app's className on the dialog, after the library's classes", async () => {
    render(<Page className="max-w-md rounded-none" />);
    await openModal();
    const classes = getDialog().className.split(" ");
    expect(classes.slice(-2)).toEqual(["max-w-md", "rounded-none"]);
    expect(classes).not.toContain("max-w-2xl");
    expect(classes).toContain("bg-surface");
  });

  test("passes other attributes to the dialog, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Modal title="New client" onClose={() => undefined} ref={ref} data-testid="modal" aria-describedby="help">
        The form
      </Modal>,
    );
    expect(ref.current).toBe(screen.getByTestId("modal"));
    expect(ref.current).toBe(getDialog());
    expect(getDialog().getAttribute("aria-describedby")).toBe("help");
  });

  test("renders nothing on the server: the dialog needs <body>", () => {
    expect(
      renderToString(
        <Modal title="New client" onClose={() => undefined}>
          The form
        </Modal>,
      ),
    ).toBe("");
  });

  describe("the prop open", () => {
    /**
     * A page that keeps the Modal in its tree and opens it with the prop open,
     * as the apps that had Dialog do it. "Delete" closes the dialog; with
     * removeOpener it also takes the button that opened the dialog off the page.
     */
    function PageWithOpen({ removeOpener = false }: { removeOpener?: boolean }) {
      const [isOpen, setIsOpen] = useState(false);
      const [hasOpener, setHasOpener] = useState(true);
      const fallback = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button ref={fallback}>Fallback</button>
          {hasOpener ? <button onClick={() => setIsOpen(true)}>New client</button> : null}
          <Modal open={isOpen} title="New client" onClose={() => setIsOpen(false)} fallbackFocus={fallback}>
            <button data-overlay-autofocus="">Cancel</button>
            <button
              onClick={() => {
                setHasOpener(!removeOpener);
                setIsOpen(false);
              }}
            >
              Delete
            </button>
          </Modal>
        </>
      );
    }

    test("open={false}: renders nothing, moves no focus and does not lock the scroll of the page", () => {
      document.body.style.overflow = "auto";
      render(
        <>
          <button>A button of the page</button>
          <Modal open={false} title="New client" onClose={() => undefined}>
            The form
          </Modal>
        </>,
      );
      const button = screen.getByRole("button", { name: "A button of the page" });
      button.focus();
      expect(queryDialog()).toBeNull();
      expect(document.body.querySelector('[data-slot="backdrop"]')).toBeNull();
      expect(document.activeElement).toBe(button);
      expect(document.body.style.overflow).toBe("auto");
      document.body.style.overflow = "";
    });

    test("open={true} shows the dialog, as when the prop is missing", () => {
      render(
        <Modal open title="New client" onClose={() => undefined}>
          The form
        </Modal>,
      );
      expect(getDialog().textContent).toContain("The form");
    });

    test("open from false to true: the focus moves inside and the page stops scrolling; back to false: the focus returns to the button that opened it", async () => {
      document.body.style.overflow = "auto";
      render(<PageWithOpen />);
      const user = userEvent.setup();
      expect(queryDialog()).toBeNull();

      await user.click(getOpener());
      expect(getDialog()).toBeDefined();
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
      expect(document.body.style.overflow).toBe("hidden");

      await user.keyboard("{Escape}");
      expect(queryDialog()).toBeNull();
      expect(document.activeElement).toBe(getOpener());
      expect(document.body.style.overflow).toBe("auto");
      document.body.style.overflow = "";
    });

    test("fallbackFocus gets the focus when the button that opened the dialog left the page", async () => {
      render(<PageWithOpen removeOpener />);
      const user = userEvent.setup();
      await user.click(getOpener());
      await user.click(screen.getByRole("button", { name: "Delete" }));
      expect(queryDialog()).toBeNull();
      expect(screen.queryByRole("button", { name: "New client" })).toBeNull();
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Fallback" }));
    });

    test("fallbackFocus gets the focus after the page behind is no longer inert", async () => {
      render(<PageWithOpen removeOpener />);
      const user = userEvent.setup();
      await user.click(getOpener());
      const fallback = screen.getByRole("button", { name: "Fallback" });
      // A browser does not move the focus to an inert element; jsdom does, so the test looks at the page when the focus comes.
      let wasInertOnFocus: boolean | undefined;
      fallback.addEventListener("focus", () => {
        wasInertOnFocus = fallback.closest("[inert]") !== null;
      });
      expect(fallback.closest("[inert]")).not.toBeNull();
      await user.click(screen.getByRole("button", { name: "Delete" }));
      expect(document.activeElement).toBe(fallback);
      expect(wasInertOnFocus).toBe(false);
    });

    test("fallbackFocus is not used while the button that opened the dialog is on the page", async () => {
      render(<PageWithOpen />);
      const user = userEvent.setup();
      await user.click(getOpener());
      await user.click(screen.getByRole("button", { name: "Delete" }));
      expect(queryDialog()).toBeNull();
      expect(document.activeElement).toBe(getOpener());
    });

    test("renders nothing on the server with open={false}", () => {
      expect(
        renderToString(
          <Modal open={false} title="New client" onClose={() => undefined}>
            The form
          </Modal>,
        ),
      ).toBe("");
    });
  });
});
