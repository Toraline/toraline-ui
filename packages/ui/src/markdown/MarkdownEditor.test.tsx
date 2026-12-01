// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Field } from "../field/index";
import { MarkdownEditor } from "./index";
import type { MarkdownEditorProps } from "./index";

afterEach(cleanup);

/** The editor the way an app uses it: the app holds the text. */
function Editor({ value: initialValue = "", onChange, ...props }: Partial<MarkdownEditorProps>) {
  const [value, setValue] = useState(initialValue);
  return (
    <MarkdownEditor
      aria-label="Notes"
      {...props}
      value={value}
      onChange={(nextValue) => {
        setValue(nextValue);
        onChange?.(nextValue);
      }}
    />
  );
}

const getTextarea = () => screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement;

describe("MarkdownEditor", () => {
  test("renders the two tabs, the textarea in the write mode, and the help text", () => {
    render(<Editor value="# Title" />);
    expect(screen.getByRole("tablist", { name: "Editor mode" })).toBeTruthy();
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["Write", "Preview"]);
    expect(screen.getByRole("tab", { name: "Write" }).getAttribute("aria-selected")).toBe("true");
    const textarea = getTextarea();
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea.value).toBe("# Title");
    expect(textarea.rows).toBe(8);
    expect(screen.getByText(/Accepts Markdown:/).textContent).toBe(
      "Accepts Markdown: ## title, - item, 1. step, **bold**.",
    );
  });

  test("the textarea has the fixed-width font in the place of the body font, and the box of a form control", () => {
    render(<Editor />);
    const classes = getTextarea().className.split(" ");
    expect(classes).toContain("font-mono");
    expect(classes).not.toContain("font-body");
    expect(classes).toEqual(expect.arrayContaining(["rounded-md", "border", "border-default", "bg-surface"]));
  });

  test("typing calls onChange with the whole new text", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Editor value="a" onChange={onChange} />);
    await user.type(getTextarea(), "b");
    expect(onChange).toHaveBeenCalledWith("ab");
    expect(getTextarea().value).toBe("ab");
  });

  test("the tab Preview shows the rendered text in the place of the textarea, and the tab Write brings the textarea back", async () => {
    const user = userEvent.setup();
    render(<Editor value={"# Title\n\n- item"} />);
    await user.click(screen.getByRole("tab", { name: "Preview" }));
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("heading", { name: "Title", level: 3 })).toBeTruthy();
    expect(screen.getByRole("listitem").textContent).toBe("item");
    const preview = screen.getByRole("heading", { name: "Title" }).closest("[data-slot='preview']") as HTMLElement;
    expect(preview.className.split(" ")).toEqual(
      expect.arrayContaining(["min-h-24", "rounded-md", "border", "border-default", "bg-subtle"]),
    );

    await user.click(screen.getByRole("tab", { name: "Write" }));
    expect(getTextarea().value).toBe("# Title\n\n- item");
  });

  test("the preview of an empty text says that there is nothing to preview", async () => {
    const user = userEvent.setup();
    render(<Editor value={"  \n"} />);
    await user.click(screen.getByRole("tab", { name: "Preview" }));
    const empty = screen.getByText("Nothing to preview.");
    expect(empty.getAttribute("data-slot")).toBe("empty");
    expect(empty.className.split(" ")).toEqual(expect.arrayContaining(["text-sm", "text-tertiary"]));
  });

  test("keyboard: Tab goes to the selected tab and then into the textarea; the Right arrow key selects the preview", async () => {
    const user = userEvent.setup();
    render(<Editor value="Text" />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Write" }));
    await user.tab();
    expect(document.activeElement).toBe(getTextarea());

    await user.tab({ shift: true });
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Preview" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByText("Text").tagName).toBe("P");
  });

  test("disabled: the textarea cannot be changed, and the tabs still work", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Editor value="Text" disabled onChange={onChange} />);
    const textarea = getTextarea();
    expect(textarea.disabled).toBe(true);
    await user.type(textarea, "a");
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("tab", { name: "Preview" }));
    expect(screen.getByText("Text").tagName).toBe("P");
  });

  test("rows is the height of the textarea", () => {
    render(<Editor rows={3} />);
    expect(getTextarea().rows).toBe(3);
  });

  test("labels: an app gives its own texts, and each one that is missing has its English default", async () => {
    const user = userEvent.setup();
    render(
      <Editor
        labels={{
          modes: "Modo do editor",
          write: "Escrever",
          preview: "Visualizar",
          nothingToPreview: "Nada para visualizar.",
        }}
      />,
    );
    expect(screen.getByRole("tablist", { name: "Modo do editor" })).toBeTruthy();
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["Escrever", "Visualizar"]);
    expect(screen.getByText(/Accepts Markdown:/)).toBeTruthy();
    await user.click(screen.getByRole("tab", { name: "Visualizar" }));
    expect(screen.getByText("Nada para visualizar.")).toBeTruthy();
  });

  test("the help text is read with the textarea", () => {
    render(<Editor />);
    const help = screen.getByText(/Accepts Markdown:/);
    expect(help.getAttribute("data-slot")).toBe("help");
    expect(help.className.split(" ")).toEqual(expect.arrayContaining(["text-xs", "text-tertiary"]));
    expect(getTextarea().getAttribute("aria-describedby")).toBe(help.id);
  });

  test("className goes to the outermost element, after the library's classes", () => {
    const { container } = render(<Editor className="space-y-4 mt-2" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.contains(getTextarea())).toBe(true);
    const classes = root.className.split(" ");
    expect(classes.slice(-2)).toEqual(["space-y-4", "mt-2"]);
    expect(classes).not.toContain("space-y-2");
  });

  test("passes other attributes to the <textarea>, and ref points to it", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Editor ref={ref} name="notes" placeholder="What happened" maxLength={200} required />);
    const textarea = getTextarea();
    expect(ref.current).toBe(textarea);
    expect(textarea.name).toBe("notes");
    expect(textarea.placeholder).toBe("What happened");
    expect(textarea.maxLength).toBe(200);
    expect(textarea.required).toBe(true);
    expect(textarea.getAttribute("data-slot")).toBe("textarea");
  });

  test("inside Field: the label, the hint, the error message and the help text are linked to the textarea", async () => {
    const user = userEvent.setup();
    function Form() {
      const [value, setValue] = useState("");
      return (
        <>
          <Field id="notes" label="Notes" hint="Shown to the client.">
            <MarkdownEditor value={value} onChange={setValue} />
          </Field>
          <Field id="reason" label="Reason" error="The reason is required.">
            <MarkdownEditor value={value} onChange={setValue} />
          </Field>
        </>
      );
    }
    render(<Form />);
    const notes = screen.getByRole("textbox", { name: "Notes" });
    expect(notes.id).toBe("notes");
    expect(notes.hasAttribute("aria-invalid")).toBe(false);
    const notesDescribedBy = notes.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(notesDescribedBy[0]).toBe("notes-hint");
    expect(document.getElementById(notesDescribedBy[1] ?? "")?.textContent).toContain("Accepts Markdown:");

    const reason = screen.getByRole("textbox", { name: "Reason" });
    expect(reason.getAttribute("aria-invalid")).toBe("true");
    expect(reason.getAttribute("aria-describedby")?.startsWith("reason-error ")).toBe(true);

    // A click on the label moves the focus to the textarea.
    await user.click(screen.getByText("Notes"));
    expect(document.activeElement).toBe(notes);
  });
});
