// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import type { FormEvent } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Field } from "../field/index";
import { FileUpload } from "./index";

afterEach(cleanup);

const input = () => screen.getByLabelText<HTMLInputElement>("Photo ID");
const passport = new File(["passport"], "passport.pdf", { type: "application/pdf" });
const nothing = () => {};

/** The text of the elements that describe the <input>, in the order a screen reader says them. */
const description = () =>
  (input().getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent)
    .join(" | ");

describe("FileUpload", () => {
  test("empty: a file input with the name of Field, described by its text and the hint", () => {
    const { container } = render(
      <Field label="Photo ID" hint="PDF, up to 10 MB.">
        <FileUpload onFileSelect={nothing} accept=".pdf" />
      </Field>,
    );
    expect(input().type).toBe("file");
    expect(input().accept).toBe(".pdf");
    expect(input().multiple).toBe(false);
    expect(description()).toBe("Choose a file or drop it here | PDF, up to 10 MB.");
    expect(container.querySelector('[data-slot="upload-icon"]')?.getAttribute("aria-hidden")).toBe("true");
  });

  test("gives the chosen file to the app, and the same file can be chosen again", async () => {
    const user = userEvent.setup();
    const onFileSelect = vi.fn();
    render(<FileUpload aria-label="Photo ID" onFileSelect={onFileSelect} />);
    await user.upload(input(), passport);
    expect(input().value).toBe("");
    await user.upload(input(), passport);
    expect(onFileSelect.mock.calls).toEqual([[passport], [passport]]);
  });

  test("closing the choice of files without a file does not call the app", () => {
    const onFileSelect = vi.fn();
    render(<FileUpload aria-label="Photo ID" onFileSelect={onFileSelect} />);
    fireEvent.change(input(), { target: { files: [] } });
    expect(onFileSelect).not.toHaveBeenCalled();
  });

  test("done: the name of the file, the second line, and the text to choose another one", () => {
    const { container } = render(
      <FileUpload aria-label="Photo ID" onFileSelect={nothing} fileName="passport.pdf" fileMeta="2.4 MB" />,
    );
    expect(description()).toBe("passport.pdf2.4 MBChoose another file");
    expect(container.querySelector('[data-slot="upload-icon"]')).toBeNull();
  });

  test("loading: a press or a dropped file does nothing, and the focus stays", () => {
    const onFileSelect = vi.fn();
    const onClick = vi.fn();
    const props = { "aria-label": "Photo ID", onFileSelect, fileName: "passport.pdf" };
    const { container, rerender } = render(<FileUpload {...props} />);
    input().focus();
    rerender(<FileUpload {...props} onClick={onClick} loading />);
    expect(document.activeElement).toBe(input());
    expect(input().getAttribute("aria-disabled")).toBe("true");
    expect(input().getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector('[data-slot="spinner"]')).not.toBeNull();
    expect(screen.getByText("Uploading")).toBeTruthy();
    expect(screen.queryByText("Choose another file")).toBeNull();
    const press = createEvent.click(input());
    fireEvent(input(), press);
    expect(press.defaultPrevented).toBe(true);
    fireEvent.change(input(), { target: { files: [passport] } });
    expect(onClick).not.toHaveBeenCalled();
    expect(onFileSelect).not.toHaveBeenCalled();
  });

  test("loading with progress, also at 0: a progress bar in the place of the turning circle", () => {
    const props = { "aria-label": "Photo ID", onFileSelect: nothing, fileName: "passport.pdf", loading: true };
    const { container, rerender } = render(<FileUpload {...props} progress={0} />);
    const bar = () => screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar().getAttribute("aria-valuenow")).toBe("0");
    expect(container.querySelector('[data-slot="spinner"]')).toBeNull();
    rerender(<FileUpload {...props} progress={40} />);
    expect(bar().getAttribute("aria-valuenow")).toBe("40");
  });

  test("failed: Field marks the input as not valid, and its message describes it", () => {
    render(
      <Field label="Photo ID" error="The file is larger than 10 MB.">
        <FileUpload onFileSelect={nothing} />
      </Field>,
    );
    expect(input().getAttribute("aria-invalid")).toBe("true");
    expect(description()).toContain("The file is larger than 10 MB.");
  });

  test("a press on an action does not press the input", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onRetry = vi.fn();
    render(
      <FileUpload
        aria-label="Photo ID"
        onFileSelect={nothing}
        onClick={onClick}
        actions={<button type="button" onClick={onRetry}>Try again</button>}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  test("the keyboard goes to the input, then to the actions", async () => {
    const user = userEvent.setup();
    render(
      <FileUpload aria-label="Photo ID" onFileSelect={nothing} actions={<button type="button">Remove</button>} />,
    );
    await user.tab();
    expect(document.activeElement).toBe(input());
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove" }));
  });

  test("the app can give some of the texts", () => {
    const { rerender } = render(
      <FileUpload aria-label="Photo ID" onFileSelect={nothing} labels={{ choose: "Escolha um arquivo" }} />,
    );
    expect(screen.getByText("Escolha um arquivo")).toBeTruthy();
    rerender(
      <FileUpload aria-label="Photo ID" onFileSelect={nothing} labels={{ choose: "Escolha um arquivo" }} fileName="rg.pdf" />,
    );
    expect(screen.getByText("Choose another file")).toBeTruthy();
  });

  test("disabled is the HTML attribute, and the text of the area is disabled too", () => {
    const { container } = render(<FileUpload aria-label="Photo ID" onFileSelect={nothing} disabled />);
    expect(input().disabled).toBe(true);
    expect(container.querySelector('[data-slot="content"]')?.getAttribute("aria-disabled")).toBe("true");
  });

  test("required: a native form is stopped only while the app has no file", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    function RequiredForm() {
      const [file, setFile] = useState<File>();
      return (
        <form onSubmit={onSubmit}>
          <FileUpload aria-label="Photo ID" required onFileSelect={setFile} fileName={file?.name} />
          <button type="button" onClick={() => setFile(undefined)}>
            Remove
          </button>
          <button type="submit">Send</button>
        </form>
      );
    }
    render(<RequiredForm />);
    const send = () => user.click(screen.getByRole("button", { name: "Send" }));

    await send();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input().validity.valueMissing).toBe(true);
    expect(input().getAttribute("aria-required")).toBe("true");

    await user.upload(input(), passport);
    await send();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(input().getAttribute("aria-required")).toBe("true");

    await user.click(screen.getByRole("button", { name: "Remove" }));
    await send();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test("not required: a native form is sent with no file", () => {
    render(<FileUpload aria-label="Photo ID" onFileSelect={nothing} />);
    expect(input().checkValidity()).toBe(true);
    expect(input().hasAttribute("aria-required")).toBe(false);
  });

  test("className goes to the outermost element, and every other prop and ref go to the input", () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <FileUpload aria-label="Photo ID" onFileSelect={nothing} ref={ref} id="photo-id" required className="w-40" />,
    );
    expect((container.firstElementChild as HTMLElement).className.split(" ").at(-1)).toBe("w-40");
    expect(ref.current).toBe(input());
    expect(input().id).toBe("photo-id");
    expect(input().required).toBe(true);
  });

  test("renders on the server", () => {
    expect(renderToString(<FileUpload aria-label="Photo ID" onFileSelect={nothing} />)).toContain("Choose a file");
  });
});
