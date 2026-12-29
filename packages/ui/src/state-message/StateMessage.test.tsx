// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { StateMessage, stateMessageKinds } from "./index";
import type { StateMessageProps } from "./index";

afterEach(cleanup);

const issue = { kind: "error", title: "Your ID has expired", fix: "Upload a current passport." } as const;

describe("StateMessage", () => {
  test("is a bordered box with the text in a <p>", () => {
    const { container } = render(<StateMessage kind="loading">Loading the todos.</StateMessage>);
    const box = container.firstElementChild as HTMLElement;
    expect(box.tagName).toBe("DIV");
    expect(box.className.split(" ")).toEqual(
      expect.arrayContaining(["flex", "flex-col", "items-start", "gap-3", "rounded-md", "border", "p-4"]),
    );
    const text = screen.getByText("Loading the todos.");
    expect(text.tagName).toBe("P");
    expect(text.getAttribute("data-slot")).toBe("text");
    expect(text.parentElement).toBe(box);
  });

  test.each(stateMessageKinds)('has the kind "%s" as data-variant', (kind) => {
    const { container } = render(<StateMessage kind={kind}>Text</StateMessage>);
    expect((container.firstElementChild as HTMLElement).getAttribute("data-variant")).toBe(kind);
  });

  test("loading: a status that a screen reader reads when it has time, in the quiet colors", () => {
    render(<StateMessage kind="loading">Loading the todos.</StateMessage>);
    const box = screen.getByRole("status");
    expect(box.textContent).toBe("Loading the todos.");
    expect(box.className.split(" ")).toEqual(
      expect.arrayContaining(["border-default", "bg-surface", "text-secondary"]),
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("empty: a status too, in the quiet colors", () => {
    render(<StateMessage kind="empty">You have no todo yet.</StateMessage>);
    const box = screen.getByRole("status");
    expect(box.textContent).toBe("You have no todo yet.");
    expect(box.className.split(" ")).toEqual(
      expect.arrayContaining(["border-default", "bg-surface", "text-secondary"]),
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  test("error: an alert that a screen reader reads at once, in the error colors", () => {
    render(<StateMessage kind="error">The server did not answer.</StateMessage>);
    const box = screen.getByRole("alert");
    expect(box.textContent).toBe("The server did not answer.");
    expect(box.className.split(" ")).toEqual(
      expect.arrayContaining(["border-error", "bg-error", "text-error"]),
    );
    expect(screen.queryByRole("status")).toBeNull();
  });

  test("without an action the box holds only the text", () => {
    const { container } = render(<StateMessage kind="empty">You have no todo yet.</StateMessage>);
    expect((container.firstElementChild as HTMLElement).children).toHaveLength(1);
  });

  test("action: the control of the app is under the text, and a person can press it", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <StateMessage
        kind="error"
        action={
          <button type="button" onClick={onClick}>
            Try again
          </button>
        }
      >
        The server did not answer.
      </StateMessage>,
    );
    const button = screen.getByRole("button", { name: "Try again" });
    expect(button.parentElement).toBe(screen.getByRole("alert"));
    expect(button.previousElementSibling).toBe(screen.getByText("The server did not answer."));
    // Keyboard: the action is the only element that gets the focus.
    await user.tab();
    expect(document.activeElement).toBe(button);
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test("the text can be elements", () => {
    render(
      <StateMessage kind="error">
        The request failed. <strong>Check the connection.</strong>
      </StateMessage>,
    );
    expect(screen.getByRole("alert").textContent).toBe("The request failed. Check the connection.");
  });

  test("warning: a status in the warning colors", () => {
    render(<StateMessage kind="warning">Your ID expires soon.</StateMessage>);
    expect(screen.getByRole("status").className.split(" ")).toEqual(
      expect.arrayContaining(["border-warning", "bg-warning", "text-warning"]),
    );
  });

  test("with a title: what is wrong, why, how to fix it, then the action", () => {
    const { container } = render(
      <StateMessage {...issue} action={<button type="button">Upload</button>}>
        It expired on March 12, 2026.
      </StateMessage>,
    );
    expect(Array.from(container.querySelectorAll('[data-slot="texts"] > *'), (part) => part.getAttribute("data-slot"))).toEqual([
      "title",
      "text",
      "fix",
    ]);
    expect(container.textContent).toBe(
      "Your ID has expiredIt expired on March 12, 2026.Upload a current passport.Upload",
    );
  });

  test("the icon shows only with a title, and only for a warning and an error", () => {
    const icon = (props: Partial<StateMessageProps>) => {
      const { container, unmount } = render(
        <StateMessage kind="error" {...props}>
          Text
        </StateMessage>,
      );
      const svg = container.querySelector('[data-slot="error-icon"]');
      unmount();
      return svg?.getAttribute("aria-hidden");
    };
    expect(icon({ title: "Title" })).toBe("true");
    expect(icon({ title: "Title", kind: "warning" })).toBe("true");
    expect(icon({ title: "Title", kind: "empty" })).toBeUndefined();
    expect(icon({ onClose: () => {} })).toBeUndefined();
  });

  test("announce={false}: no role, with and without a title", () => {
    const { container, rerender } = render(
      <StateMessage {...issue} announce={false}>
        Text
      </StateMessage>,
    );
    expect(container.firstElementChild?.hasAttribute("role")).toBe(false);
    rerender(
      <StateMessage kind="error" announce={false}>
        Text
      </StateMessage>,
    );
    expect(container.firstElementChild?.hasAttribute("role")).toBe(false);
  });

  test("onClose: a button with a name calls the app, also from the keyboard", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(
      <StateMessage kind="error" onClose={onClose}>
        Text
      </StateMessage>,
    );
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.keyboard("{Enter}");
    expect(onClose.mock.calls).toEqual([[], []]);
    rerender(
      <StateMessage kind="error" onClose={onClose} closeLabel="Fechar">
        Text
      </StateMessage>,
    );
    expect(screen.getByRole("button", { name: "Fechar" })).toBeTruthy();
  });

  test("adds the app's className after the library's classes", () => {
    render(
      <StateMessage kind="empty" className="mt-4 p-2">
        Text
      </StateMessage>,
    );
    const classes = screen.getByRole("status").className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "p-2"]);
    // The app's "p-2" replaces the library's "p-4". The other classes of the library stay.
    expect(classes).not.toContain("p-4");
    expect(classes).toContain("rounded-md");
  });

  test("passes other attributes to the <div>, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <StateMessage ref={ref} kind="loading" id="todos-state" aria-label="The todos">
        Loading the todos.
      </StateMessage>,
    );
    const box = screen.getByRole("status", { name: "The todos" });
    expect(box.id).toBe("todos-state");
    expect(ref.current).toBe(box);
  });

  test("renders on the server", () => {
    expect(
      renderToString(
        <StateMessage kind="error" action={<button type="button">Try again</button>}>
          The server did not answer.
        </StateMessage>,
      ),
    ).toMatch(
      /^<div role="alert" class="[^"]+" data-variant="error"><p class="m-0" data-slot="text">The server did not answer.<\/p><button type="button">Try again<\/button><\/div>$/,
    );
  });
});
