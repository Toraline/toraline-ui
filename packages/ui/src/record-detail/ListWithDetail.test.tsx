// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { ListWithDetail } from "./index";

afterEach(cleanup);

describe("ListWithDetail", () => {
  test("shows the table in the part that takes the width left, and the detail in the part next to it", () => {
    render(
      <ListWithDetail detail={<aside data-testid="detail">The record</aside>}>
        <table data-testid="table" />
      </ListWithDetail>,
    );
    const list = screen.getByTestId("table").parentElement as HTMLElement;
    expect(list.getAttribute("data-slot")).toBe("list");
    expect(list.className.split(" ")).toEqual(expect.arrayContaining(["min-w-0", "flex-1"]));
    const detail = screen.getByTestId("detail").parentElement as HTMLElement;
    expect(detail.getAttribute("data-slot")).toBe("detail");
    expect(detail.className.split(" ")).toEqual(
      expect.arrayContaining(["order-first", "xl:order-none", "xl:w-[min(--spacing(192),52%)]", "xl:shrink-0"]),
    );
    // The detail comes after the table in the HTML, and before it on a narrow screen ("order-first").
    expect(list.nextElementSibling).toBe(detail);
    expect(list.parentElement?.className.split(" ")).toEqual(
      expect.arrayContaining(["flex", "flex-col", "gap-4", "xl:flex-row", "xl:items-start"]),
    );
  });

  test("without a detail, only the table", () => {
    const { container } = render(
      <ListWithDetail>
        <table data-testid="table" />
      </ListWithDetail>,
    );
    expect(container.querySelector('[data-slot="detail"]')).toBeNull();
    expect(container.querySelector('[data-slot="list"]')?.childElementCount).toBe(1);
  });

  test("className comes after the library's classes and replaces a class for the same property", () => {
    render(<ListWithDetail className="mt-4 gap-6" data-testid="root" />);
    const classes = screen.getByTestId("root").className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "gap-6"]);
    expect(classes).not.toContain("gap-4");
    expect(classes).toContain("flex");
  });

  test("another attribute and ref go to the outer <div>", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ListWithDetail ref={ref} id="products" data-testid="root" />);
    const root = screen.getByTestId("root");
    expect(ref.current).toBe(root);
    expect(root.id).toBe("products");
  });

  test("renders on the server", () => {
    const html = renderToString(
      <ListWithDetail detail={<p>The record</p>}>
        <p>The table</p>
      </ListWithDetail>,
    );
    expect(html).toContain("The table");
    expect(html).toContain("The record");
  });
});
