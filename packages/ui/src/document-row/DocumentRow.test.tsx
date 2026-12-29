// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { DocumentRow, documentRowOrientations } from "./index";

afterEach(cleanup);

function FileIcon(props: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return <svg {...props} data-testid="icon" viewBox="0 0 24 24" />;
}

const required = { title: "Photo ID", status: <span>Needed</span> };
const slot = (container: HTMLElement, name: string) => container.querySelector(`[data-slot="${name}"]`);

describe("DocumentRow", () => {
  test("shows only the title and the status when nothing else is given", () => {
    const { container } = render(<DocumentRow {...required} />);
    expect(container.textContent).toBe("Photo IDNeeded");
    for (const name of ["icon", "meta", "file", "next-step", "issue", "end"]) {
      expect(slot(container, name)).toBeNull();
    }
    expect(container.querySelector("a, button")).toBeNull();
  });

  test("shows every part, in the order a screen reader reads them", () => {
    const { container } = render(
      <DocumentRow
        {...required}
        meta="Proves who you are"
        fileName="passport.pdf"
        nextStep="Your turn"
        action={<button type="button">Upload</button>}
        issue="It has expired"
        icon={FileIcon}
      />,
    );
    expect(container.textContent).toBe("Photo IDNeededProves who you areYour turnpassport.pdfUploadIt has expired");
    expect(slot(container, "row")?.contains(slot(container, "issue"))).toBe(false);
    expect(screen.getByTestId("icon").getAttribute("aria-hidden")).toBe("true");
  });

  test("with href, the title is a link with only the title as its name", () => {
    render(<DocumentRow {...required} meta="Proves who you are" href="/documents/1" />);
    expect(screen.getByRole("link", { name: "Photo ID" }).getAttribute("href")).toBe("/documents/1");
  });

  test("linkComponent renders the link", () => {
    const AppLink = (props: ComponentProps<"a">) => <a {...props} data-app-link="" />;
    render(<DocumentRow {...required} href="/documents/1" linkComponent={AppLink} />);
    expect(screen.getByRole("link").hasAttribute("data-app-link")).toBe(true);
  });

  test("with onOpen, the title is a button that Enter and Space press", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(<DocumentRow {...required} onOpen={onOpen} />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Photo ID" }));
    await user.keyboard("{Enter} ");
    expect(onOpen).toHaveBeenCalledTimes(2);
  });

  test("a press on the action or on the rest of the row does not open the document", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const onUpload = vi.fn();
    render(
      <DocumentRow
        {...required}
        meta="Proves who you are"
        onOpen={onOpen}
        action={<button type="button" onClick={onUpload}>Upload</button>}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Upload" }));
    await user.click(screen.getByText("Proves who you are"));
    expect(onUpload).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
  });

  test("with fileName and fileHref, the name of the file is a link that downloads it", () => {
    const { rerender } = render(<DocumentRow {...required} fileName="passport.pdf" fileHref="/files/1" />);
    const link = screen.getByRole("link", { name: "Download passport.pdf" });
    expect(link.getAttribute("href")).toBe("/files/1");
    expect(link.getAttribute("download")).toBe("passport.pdf");
    rerender(<DocumentRow {...required} fileName="passport.pdf" fileHref="/files/1" downloadLabel="Baixar" />);
    expect(screen.getByRole("link", { name: "Baixar passport.pdf" })).toBe(link);
  });

  test("with only one of fileName and fileHref there is no link", () => {
    const { container, rerender } = render(<DocumentRow {...required} fileName="passport.pdf" />);
    expect(slot(container, "file")?.textContent).toBe("passport.pdf");
    expect(screen.queryByRole("link")).toBeNull();
    rerender(<DocumentRow {...required} fileHref="/files/1" />);
    expect(slot(container, "file")).toBeNull();
  });

  test("className, the other props and ref go to the outermost element", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<DocumentRow {...required} ref={ref} id="photo-id" className="font-heading" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.id).toBe("photo-id");
    expect(ref.current?.classList.contains("font-heading")).toBe(true);
  });

  test("renders on the server", () => {
    expect(renderToString(<DocumentRow {...required} icon={FileIcon} />)).toContain("Photo ID");
  });

  test.each(documentRowOrientations)("%s: the status is beside the title, and the issue is before the file only in a card", (orientation) => {
    const { container } = render(
      <DocumentRow {...required} orientation={orientation} fileName="passport.pdf" issue="It has expired" />,
    );
    expect(container.firstElementChild?.getAttribute("data-orientation")).toBe(orientation);
    expect(slot(container, "heading")?.textContent).toBe("Photo IDNeeded");
    expect(container.textContent).toBe(
      orientation === "vertical" ? "Photo IDNeededIt has expiredpassport.pdf" : "Photo IDNeededpassport.pdfIt has expired",
    );
  });
});

describe("DocumentRow that takes a file", () => {
  const file = new File(["ID"], "passport.pdf");
  const input = () => screen.queryByLabelText("Upload Photo ID");

  /** An app that keeps the file. */
  function App(props: Partial<ComponentProps<typeof DocumentRow>>) {
    const [name, setName] = useState<string>();
    return (
      <DocumentRow
        {...required}
        fileName={name}
        onFileSelect={(chosen) => setName(chosen.name)}
        onFileRemove={() => setName(undefined)}
        {...props}
      />
    );
  }

  function drag(type: "dragOver" | "dragLeave" | "drop", target: Element, dataTransfer: object) {
    const event = createEvent[type](target, { dataTransfer });
    fireEvent(target, event);
    return event;
  }

  test("shows the chosen file with a button that removes it, and moves the focus with the control", async () => {
    const user = userEvent.setup();
    render(<App accept=".pdf" />);
    expect(input()?.getAttribute("accept")).toBe(".pdf");
    await user.upload(input() as HTMLElement, file);
    expect(screen.getByText("passport.pdf")).toBeDefined();
    expect(input()).toBeNull();
    const remove = screen.getByRole("button", { name: "Remove passport.pdf" });
    expect(document.activeElement).toBe(remove);
    await user.keyboard("{Enter}");
    expect(screen.queryByText("passport.pdf")).toBeNull();
    expect(document.activeElement).toBe(input());
  });

  test("while the file is sent, the focus waits in the row and goes to the button after it", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<DocumentRow {...required} onFileSelect={() => {}} onFileRemove={() => {}} />);
    await user.upload(input() as HTMLElement, file);
    rerender(<DocumentRow {...required} onFileSelect={() => {}} onFileRemove={() => {}} fileName="passport.pdf" loading progress={40} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("progressbar", { name: "Uploading" })).toBeDefined();
    expect(document.activeElement).toBe(slot(container, "file-area"));
    rerender(<DocumentRow {...required} onFileSelect={() => {}} onFileRemove={() => {}} fileName="passport.pdf" />);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove passport.pdf" }));
  });

  test("does not take the focus when the person did not press a control", () => {
    const { rerender } = render(<DocumentRow {...required} onFileSelect={() => {}} />);
    rerender(<DocumentRow {...required} onFileSelect={() => {}} onFileRemove={() => {}} fileName="passport.pdf" />);
    expect(document.activeElement).toBe(document.body);
  });

  test("takes a file dropped anywhere on the row, once", () => {
    const onFileSelect = vi.fn();
    const { container } = render(<DocumentRow {...required} onFileSelect={onFileSelect} />);
    const root = container.firstElementChild as HTMLElement;
    const transfer = { types: ["Files"], files: [file], dropEffect: "" };
    expect(drag("dragOver", screen.getByText("Photo ID"), transfer).defaultPrevented).toBe(true);
    expect(root.hasAttribute("data-dropping")).toBe(true);
    drag("dragLeave", root, transfer);
    expect(root.hasAttribute("data-dropping")).toBe(false);
    drag("dragOver", root, transfer);
    drag("drop", input() as HTMLElement, transfer);
    expect(onFileSelect.mock.calls).toEqual([[file]]);
    expect(root.hasAttribute("data-dropping")).toBe(false);
  });

  test("refuses a dropped file while one is sent or can be removed, and does not let the browser open it", () => {
    const onFileSelect = vi.fn();
    const { container, rerender } = render(<DocumentRow {...required} onFileSelect={onFileSelect} loading />);
    const root = container.firstElementChild as HTMLElement;
    const transfer = { types: ["Files"], files: [file], dropEffect: "" };
    expect(drag("dragOver", root, transfer).defaultPrevented).toBe(true);
    expect(drag("drop", root, transfer).defaultPrevented).toBe(true);
    rerender(<DocumentRow {...required} onFileSelect={onFileSelect} fileName="id.pdf" onFileRemove={() => {}} />);
    expect(drag("drop", root, transfer).defaultPrevented).toBe(true);
    expect(root.hasAttribute("data-dropping")).toBe(false);
    expect(onFileSelect).not.toHaveBeenCalled();
  });

  test("leaves alone a dragged text, and every drag when it takes no file", () => {
    const { container, rerender } = render(<DocumentRow {...required} onFileSelect={() => {}} />);
    const root = container.firstElementChild as HTMLElement;
    expect(drag("dragOver", root, { types: ["text/plain"], files: [] }).defaultPrevented).toBe(false);
    rerender(<DocumentRow {...required} />);
    expect(drag("dragOver", root, { types: ["Files"], files: [file] }).defaultPrevented).toBe(false);
  });

  test("a file that cannot be removed can be replaced", async () => {
    const user = userEvent.setup();
    const onFileSelect = vi.fn();
    render(<DocumentRow {...required} fileName="old.pdf" onFileSelect={onFileSelect} />);
    expect(screen.queryByRole("button")).toBeNull();
    await user.upload(screen.getByLabelText("Replace Photo ID"), file);
    expect(onFileSelect).toHaveBeenCalledWith(file);
  });

  test("shows a turning circle with no progress, and the texts of the app", () => {
    const labels = { upload: "Enviar", drop: "ou solte aqui", uploading: "Enviando", remove: "Remover" };
    const { container, rerender } = render(<DocumentRow {...required} onFileSelect={() => {}} labels={labels} />);
    expect(screen.getByLabelText("Enviar Photo ID")).toBeDefined();
    expect(slot(container, "drop")?.textContent).toBe("ou solte aqui");
    rerender(<DocumentRow {...required} onFileSelect={() => {}} labels={labels} loading />);
    expect(slot(container, "uploading")?.textContent).toBe("Enviando");
    expect(slot(container, "spinner")).not.toBeNull();
    rerender(<DocumentRow {...required} fileName="id.pdf" onFileRemove={() => {}} labels={labels} />);
    expect(screen.getByRole("button", { name: "Remover id.pdf" })).toBeDefined();
  });
});
