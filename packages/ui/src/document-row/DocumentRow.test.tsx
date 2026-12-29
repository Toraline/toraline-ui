// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { DocumentRow } from "./index";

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
    for (const name of ["icon", "meta", "file", "next-step", "issue"]) {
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
    expect(container.textContent).toBe("Photo IDProves who you arepassport.pdfYour turnNeededUploadIt has expired");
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
    expect(ref.current?.className).toBe("font-heading");
  });

  test("renders on the server", () => {
    expect(renderToString(<DocumentRow {...required} icon={FileIcon} />)).toContain("Photo ID");
  });
});
