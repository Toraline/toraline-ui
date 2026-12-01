// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { Markdown } from "./index";

afterEach(cleanup);

const text = [
  "# Recipe",
  "",
  "## Ingredients",
  "",
  "### Dough",
  "",
  "Mix the **flour** with the *water*.",
  "",
  "- Flour",
  "- Water",
  "",
  "1. Mix",
  "2. Rest",
  "",
  "[The source](https://example.com/recipe)",
].join("\n");

describe("Markdown", () => {
  test("renders the text in a <div>, with the small body text", () => {
    const { container } = render(<Markdown content="A paragraph." />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe("DIV");
    expect(root.className.split(" ")).toEqual(
      expect.arrayContaining(["space-y-3", "text-sm", "leading-relaxed", "text-body"]),
    );
    expect(screen.getByText("A paragraph.").tagName).toBe("P");
  });

  test("a heading is two levels lower than its mark: # is an <h3>, ## an <h4>, ### an <h5>", () => {
    render(<Markdown content={text} />);
    const recipe = screen.getByRole("heading", { name: "Recipe", level: 3 });
    expect(recipe.className.split(" ")).toEqual(
      expect.arrayContaining(["font-heading", "text-base/6", "font-medium", "text-primary"]),
    );
    const ingredients = screen.getByRole("heading", { name: "Ingredients", level: 4 });
    expect(ingredients.className.split(" ")).toEqual(
      expect.arrayContaining(["font-heading", "text-sm/5", "font-medium", "text-primary"]),
    );
    const dough = screen.getByRole("heading", { name: "Dough", level: 5 });
    expect(dough.className.split(" ")).toEqual(expect.arrayContaining(["font-medium", "text-primary"]));
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
    expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
  });

  test("bold and italic text, a bullet list and a numbered list", () => {
    render(<Markdown content={text} />);
    expect(screen.getByText("flour").tagName).toBe("STRONG");
    expect(screen.getByText("water").tagName).toBe("EM");
    const [bullets, numbers] = screen.getAllByRole("list");
    expect(bullets?.tagName).toBe("UL");
    expect(bullets?.className.split(" ")).toEqual(expect.arrayContaining(["list-disc", "space-y-1", "pl-5"]));
    expect(numbers?.tagName).toBe("OL");
    expect(numbers?.className.split(" ")).toEqual(expect.arrayContaining(["list-decimal", "space-y-1", "pl-5"]));
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Flour",
      "Water",
      "Mix",
      "Rest",
    ]);
  });

  test("a link opens in a new tab, in the brand color, underlined", () => {
    render(<Markdown content={text} />);
    const link = screen.getByRole("link", { name: "The source" });
    expect(link.getAttribute("href")).toBe("https://example.com/recipe");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link.className.split(" ")).toEqual(
      expect.arrayContaining(["text-brand", "underline", "underline-offset-2"]),
    );
  });

  test("a table (GitHub flavour) is inside an element that scrolls sideways", () => {
    render(
      <Markdown
        content={["| Item | Price |", "|---|---|", "| Coffee | 7 |"].join("\n")}
      />,
    );
    const table = screen.getByRole("table");
    expect(table.className.split(" ")).toEqual(
      expect.arrayContaining(["w-full", "border-collapse", "text-left"]),
    );
    const scroll = table.parentElement as HTMLElement;
    expect(scroll.getAttribute("data-slot")).toBe("table-scroll");
    expect(scroll.className.split(" ")).toContain("overflow-x-auto");
    expect(screen.getByRole("columnheader", { name: "Item" }).className.split(" ")).toEqual(
      expect.arrayContaining(["border-b", "border-default", "px-2", "py-1"]),
    );
    expect(screen.getByRole("cell", { name: "Coffee" }).className.split(" ")).toEqual(
      expect.arrayContaining(["border-b", "border-subtle", "px-2", "py-1"]),
    );
  });

  test("the inner parts have data-slot, and no element gets the parsed node as an attribute", () => {
    const { container } = render(<Markdown content={text} />);
    const slots = [...container.querySelectorAll("[data-slot]")].map((element) =>
      element.getAttribute("data-slot"),
    );
    expect(slots).toEqual(["heading", "heading", "heading", "list", "list", "link"]);
    expect(container.querySelector("[node]")).toBeNull();
  });

  test("HTML inside the text is shown as text, not interpreted", () => {
    const { container } = render(<Markdown content={'Hello <b>world</b> <script>alert("x")</script>'} />);
    expect(container.querySelector("b")).toBeNull();
    expect(container.querySelector("script")).toBeNull();
    expect(container.textContent).toContain("<b>world</b>");
  });

  test("a link with an unsafe address has no address", () => {
    render(<Markdown content="[Press](javascript:alert(1))" />);
    const link = screen.getByText("Press");
    expect(link.getAttribute("href") ?? "").not.toContain("javascript:");
  });

  test("renders nothing when the text is empty or has only spaces and line breaks", () => {
    const { container } = render(
      <>
        <Markdown content="" />
        <Markdown content={"  \n\n "} />
      </>,
    );
    expect(container.innerHTML).toBe("");
  });

  test("adds the app's className after the library's classes", () => {
    const { container } = render(<Markdown content="A paragraph." className="mt-2 text-base" />);
    const classes = (container.firstElementChild as HTMLElement).className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-2", "text-base"]);
    // The app's "text-base" replaces the library's "text-sm". The other classes of the library stay.
    expect(classes).not.toContain("text-sm");
    expect(classes).toContain("text-body");
  });

  test("passes other attributes to the <div>, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Markdown ref={ref} content="A paragraph." id="notes" lang="en" />);
    const root = screen.getByText("A paragraph.").parentElement as HTMLElement;
    expect(root.id).toBe("notes");
    expect(root.getAttribute("lang")).toBe("en");
    expect(ref.current).toBe(root);
  });

  test("renders on the server", () => {
    const html = renderToString(<Markdown content={"# Recipe\n\nMix the **flour**."} />);
    expect(html).toMatch(/^<div class="[^"]+"><h3 class="[^"]+" data-slot="heading">Recipe<\/h3>/);
    expect(html).toContain("<strong>flour</strong>");
  });
});
