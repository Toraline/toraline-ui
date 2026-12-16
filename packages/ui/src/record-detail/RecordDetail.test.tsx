// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ComponentProps, MouseEvent } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import {
  RecordDetail,
  RecordDetailActions,
  isPlainClick,
  recordDetailModes,
  useInRecordDetail,
} from "./index";

afterEach(cleanup);

/** Stands for the link component of an app. It marks its links with data-app-link. */
function AppLink(props: ComponentProps<"a">) {
  return <a {...props} data-app-link="true" />;
}

/** A form whose save button is in RecordDetailActions, as the forms of Intraweb. */
function SaveForm({ onSubmit }: { onSubmit: () => void }) {
  const inDetail = useInRecordDetail();
  return (
    <form
      id="record-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <input aria-label="Name" />
      <RecordDetailActions className="sm:col-span-2">
        {inDetail ? null : <button type="button">Cancel</button>}
        <button type="submit" form="record-form">
          Save
        </button>
      </RecordDetailActions>
    </form>
  );
}

describe("RecordDetail", () => {
  test("is a region named by its title, which is a heading of level 2, in the mode panel", () => {
    render(<RecordDetail title="Milk">The record</RecordDetail>);
    const detail = screen.getByRole("region", { name: "Milk" });
    expect(detail.tagName).toBe("SECTION");
    expect(detail.getAttribute("data-mode")).toBe("panel");
    expect(within(detail).getByRole("heading", { level: 2, name: "Milk" })).toBeDefined();
    expect(screen.getByText("The record").getAttribute("data-slot")).toBe("body");
  });

  test.each(recordDetailModes)('has the mode "%s"', (mode) => {
    render(
      <RecordDetail mode={mode} title="Milk">
        The record
      </RecordDetail>,
    );
    expect(screen.getByRole("region").getAttribute("data-mode")).toBe(mode);
  });

  test("the mode panel stays in place from a wide screen, with a section title; the mode page has a page title and a larger padding", () => {
    const { rerender } = render(
      <RecordDetail mode="panel" title="Milk">
        The record
      </RecordDetail>,
    );
    const detail = screen.getByRole("region");
    expect(detail.className.split(" ")).toEqual(expect.arrayContaining(["xl:sticky", "xl:top-5"]));
    expect(screen.getByRole("heading").className.split(" ")).toEqual(
      expect.arrayContaining(["text-lg/7", "font-medium"]),
    );
    expect(screen.getByText("The record").className.split(" ")).toContain("xl:overflow-y-auto");

    rerender(
      <RecordDetail mode="page" title="Milk">
        The record
      </RecordDetail>,
    );
    expect(detail.className.split(" ")).not.toContain("xl:sticky");
    expect(screen.getByRole("heading").className.split(" ")).toEqual(
      expect.arrayContaining(["text-2xl/8", "font-semibold"]),
    );
    expect(screen.getByText("The record").className.split(" ")).toContain("md:p-6");
  });

  test("the header stays at the top, and holds the status and the actions", () => {
    render(
      <RecordDetail
        title="Milk"
        status={<span data-testid="status">Active</span>}
        actions={<button type="button">Actions</button>}
      >
        The record
      </RecordDetail>,
    );
    const header = screen.getByRole("banner");
    expect(header.className.split(" ")).toContain("sticky");
    expect(screen.getByRole("heading").nextElementSibling).toBe(screen.getByTestId("status"));
    const actions = within(header).getByRole("button", { name: "Actions" });
    expect(actions.parentElement?.getAttribute("data-slot")).toBe("actions");
  });

  test("in the mode panel, fullPageHref is the link Full screen, rendered by the app's link component", () => {
    render(
      <RecordDetail title="Milk" fullPageHref="/products/12" linkComponent={AppLink}>
        The record
      </RecordDetail>,
    );
    const link = screen.getByRole("link", { name: "Full screen" });
    expect(link.getAttribute("href")).toBe("/products/12");
    expect(link.getAttribute("data-app-link")).toBe("true");
    expect(link.getAttribute("data-variant")).toBe("ghost");
    expect(link.getAttribute("data-size")).toBe("sm");
    expect(link.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  test("without fullPageHref, and in the mode page, there is no link", () => {
    const { rerender } = render(<RecordDetail title="Milk">The record</RecordDetail>);
    expect(screen.queryByRole("link")).toBeNull();
    rerender(
      <RecordDetail mode="page" title="Milk" fullPageHref="/products/12">
        The record
      </RecordDetail>,
    );
    expect(screen.queryByRole("link")).toBeNull();
  });

  test("in the mode panel, onClose gives a close button, and a press calls it", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <RecordDetail title="Milk" onClose={onClose}>
        The record
      </RecordDetail>,
    );
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("without onClose, and in the mode page, there is no close button", () => {
    const { rerender } = render(<RecordDetail title="Milk">The record</RecordDetail>);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(
      <RecordDetail mode="page" title="Milk" onClose={() => undefined}>
        The record
      </RecordDetail>,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });

  test("keyboard: Tab goes from the actions of the form to the link, the actions and the close button; Enter closes", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <RecordDetail
        title="Milk"
        fullPageHref="/products/12"
        actions={<button type="button">Actions</button>}
        onClose={onClose}
      >
        <SaveForm onSubmit={() => undefined} />
      </RecordDetail>,
    );
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Save" }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Full screen" }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Actions" }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }));
    await user.keyboard("{Enter}");
    expect(onClose).toHaveBeenCalledTimes(1);
    // The content comes after the header.
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" }));
  });

  test("labels: the app gives the texts in its language", () => {
    render(
      <RecordDetail
        title="Leite"
        fullPageHref="/produtos/12"
        onClose={() => undefined}
        labels={{ fullScreen: "Tela cheia", close: "Fechar" }}
      >
        O registro
      </RecordDetail>,
    );
    expect(screen.getByRole("link", { name: "Tela cheia" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Fechar" })).toBeDefined();
  });

  test("className comes after the library's classes and replaces a class for the same property", () => {
    render(
      <RecordDetail title="Milk" className="mt-4 rounded-none">
        The record
      </RecordDetail>,
    );
    const classes = screen.getByRole("region").className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "rounded-none"]);
    expect(classes).not.toContain("rounded-xl");
    expect(classes).toContain("bg-surface");
  });

  test("another attribute and ref go to the <section>", () => {
    const ref = createRef<HTMLElement>();
    render(
      <RecordDetail title="Milk" ref={ref} id="detail" aria-busy="true" data-testid="detail">
        Loading…
      </RecordDetail>,
    );
    const detail = screen.getByTestId("detail");
    expect(ref.current).toBe(detail);
    expect(detail.id).toBe("detail");
    expect(detail.getAttribute("aria-busy")).toBe("true");
  });

  test("renders on the server: the card and the title, without the actions of the form", () => {
    const html = renderToString(
      <RecordDetail title="Milk" fullPageHref="/products/12">
        <SaveForm onSubmit={() => undefined} />
      </RecordDetail>,
    );
    expect(html).toContain("<section");
    expect(html).toContain("Milk");
    expect(html).toContain("Full screen");
    // The header is not on the page yet; the browser puts the button there after the first render.
    expect(html).not.toContain("Save");
  });
});

describe("RecordDetailActions", () => {
  test("inside a RecordDetail, puts the actions of the form in the header, and the button still submits the form", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <RecordDetail mode="page" title="Milk">
        <SaveForm onSubmit={onSubmit} />
      </RecordDetail>,
    );
    const save = await screen.findByRole("button", { name: "Save" });
    const header = screen.getByRole("banner");
    expect(header.contains(save)).toBe(true);
    expect(save.closest("form")).toBeNull();
    expect(save.parentElement?.getAttribute("data-slot")).toBe("record-detail-actions");
    expect(save.parentElement?.parentElement?.getAttribute("data-slot")).toBe("form-actions");
    // The className of the app is for the row at the end of a form: it is not used in the header.
    expect(save.parentElement?.className.split(" ")).not.toContain("sm:col-span-2");
    // useInRecordDetail is true: the form shows no Cancel.
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();

    await user.click(save);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test("outside a RecordDetail, is a row at the end of the form, with the className of the app", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SaveForm onSubmit={onSubmit} />);
    const save = screen.getByRole("button", { name: "Save" });
    expect(save.closest("form")?.id).toBe("record-form");
    const row = save.parentElement as HTMLElement;
    expect(row.getAttribute("data-slot")).toBe("record-detail-actions");
    const classes = row.className.split(" ");
    expect(classes.slice(-1)).toEqual(["sm:col-span-2"]);
    expect(classes).toEqual(expect.arrayContaining(["flex", "justify-end", "gap-3"]));
    // useInRecordDetail is false: the form shows Cancel.
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDefined();

    await user.keyboard("{Tab}{Tab}{Tab}{Enter}");
    expect(document.activeElement).toBe(save);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test("another attribute and ref go to the <div>, inside and outside a RecordDetail", async () => {
    const outsideRef = createRef<HTMLDivElement>();
    const insideRef = createRef<HTMLDivElement>();
    render(
      <>
        <RecordDetailActions ref={outsideRef} data-testid="outside">
          <button type="button">Save</button>
        </RecordDetailActions>
        <RecordDetail title="Milk">
          <RecordDetailActions ref={insideRef} data-testid="inside">
            <button type="button">Save</button>
          </RecordDetailActions>
        </RecordDetail>
      </>,
    );
    expect(outsideRef.current).toBe(screen.getByTestId("outside"));
    expect(insideRef.current).toBe(await screen.findByTestId("inside"));
  });
});

describe("isPlainClick", () => {
  const click = (fields: Partial<MouseEvent>) =>
    ({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...fields }) as MouseEvent;

  test("true for a plain press of the main button", () => {
    expect(isPlainClick(click({}))).toBe(true);
  });

  test.each([
    ["the middle button", { button: 1 }],
    ["Cmd", { metaKey: true }],
    ["Ctrl", { ctrlKey: true }],
    ["Shift", { shiftKey: true }],
    ["Alt", { altKey: true }],
  ])("false with %s: the browser follows the link", (_name, fields) => {
    expect(isPlainClick(click(fields))).toBe(false);
  });
});
