// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { IssueMessage, issueMessageVariants } from "./index";

afterEach(cleanup);

const texts = {
  title: "Your ID has expired",
  reason: "It expired on March 12, 2026.",
  fix: "Upload a current passport.",
};

/** The names of the parts inside the content, in order. */
const partNames = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('[data-slot="content"] > *'), (part) => part.getAttribute("data-slot"));

describe("IssueMessage", () => {
  test("says what is wrong, why, and how to fix it, in this order", () => {
    const { container } = render(<IssueMessage {...texts} action={<button type="button">Upload</button>} />);
    expect(partNames(container)).toEqual(["title", "reason", "fix", "action"]);
    expect(container.textContent).toBe(`${texts.title}${texts.reason}${texts.fix}Upload`);
  });

  test("without a reason and an action, shows only the title and the fix", () => {
    const { container } = render(<IssueMessage title={texts.title} fix={texts.fix} />);
    expect(partNames(container)).toEqual(["title", "fix"]);
  });

  test("the variant is error when missing", () => {
    const { container } = render(<IssueMessage {...texts} />);
    expect((container.firstElementChild as HTMLElement).dataset.variant).toBe("error");
  });

  test.each(issueMessageVariants)("the variant %s has its colors", (variant) => {
    const { container } = render(<IssueMessage {...texts} variant={variant} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.variant).toBe(variant);
    expect(root.className.split(" ")).toEqual(
      expect.arrayContaining([`border-${variant}`, `bg-${variant}`, `text-${variant}`]),
    );
  });

  test("the icon is decoration", () => {
    const { container } = render(<IssueMessage {...texts} />);
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  test('has no role, and the app can give role="alert"', () => {
    const { container, rerender } = render(<IssueMessage {...texts} />);
    expect(container.firstElementChild?.hasAttribute("role")).toBe(false);
    rerender(<IssueMessage {...texts} role="alert" />);
    expect(screen.getByRole("alert").textContent).toContain(texts.title);
  });

  test("the action works with the keyboard", async () => {
    const user = userEvent.setup();
    const onFix = vi.fn();
    render(<IssueMessage {...texts} action={<button type="button" onClick={onFix}>Upload</button>} />);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(onFix).toHaveBeenCalledTimes(1);
  });

  test("without onClose there is no button", () => {
    render(<IssueMessage {...texts} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  test("with onClose, a button with a name calls the app, also from the keyboard", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(<IssueMessage {...texts} onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.keyboard("{Enter}");
    expect(onClose.mock.calls).toEqual([[], []]);
    rerender(<IssueMessage {...texts} onClose={onClose} closeLabel="Fechar" />);
    expect(screen.getByRole("button", { name: "Fechar" })).toBeTruthy();
  });

  test("className, the other props and ref go to the outermost element", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<IssueMessage {...texts} ref={ref} id="id-issue" className="p-2" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.id).toBe("id-issue");
    const classes = ref.current?.className.split(" ");
    expect(classes?.at(-1)).toBe("p-2");
    expect(classes).not.toContain("p-4");
  });

  test("renders on the server", () => {
    expect(renderToString(<IssueMessage {...texts} />)).toContain(texts.fix);
  });
});
