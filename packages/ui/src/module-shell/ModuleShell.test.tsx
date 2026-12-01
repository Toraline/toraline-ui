// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { ModuleShell } from "./index";
import type { ModuleApp } from "./index";

afterEach(cleanup);

/** The apps of the module "Juno management" of Intraweb, with the texts in English. */
const apps: ModuleApp[] = [
  { href: "/juno-management/catalog", label: "Catalog", description: "The products and their prices." },
  { href: "/juno-management/stock", label: "Stock", description: "What is in the store today." },
  { href: "/juno-management/sales", label: "Sales" },
];

describe("ModuleShell", () => {
  test("titles the page with the current app, with the name of the module above and the description under", () => {
    render(
      <ModuleShell moduleLabel="Juno management" apps={apps} currentPath="/juno-management/catalog/products">
        <p>The content</p>
      </ModuleShell>,
    );
    const title = screen.getByRole("heading", { level: 1, name: "Catalog" });
    expect(title.getAttribute("data-slot")).toBe("title");
    expect(screen.getByText("Juno management").getAttribute("data-slot")).toBe("module");
    expect(screen.getByText("The products and their prices.").getAttribute("data-slot")).toBe("description");
    expect(screen.getByText("The content")).toBeDefined();
    expect(screen.getByRole("banner").getAttribute("data-slot")).toBe("header");
  });

  test("titles the page with the name of the module when no app is current, with no description", () => {
    render(<ModuleShell moduleLabel="Juno management" apps={apps} currentPath="/juno-management" />);
    expect(screen.getByRole("heading", { level: 1, name: "Juno management" })).toBeDefined();
    expect(document.querySelector('[data-slot="description"]')).toBeNull();
  });

  test("an app without a description shows no description", () => {
    render(<ModuleShell moduleLabel="Juno management" apps={apps} currentPath="/juno-management/sales" />);
    expect(screen.getByRole("heading", { level: 1, name: "Sales" })).toBeDefined();
    expect(document.querySelector('[data-slot="description"]')).toBeNull();
  });

  test('renders "actions" in the header', () => {
    render(
      <ModuleShell
        moduleLabel="Juno management"
        apps={apps}
        currentPath="/juno-management/stock"
        actions={<button type="button">New product</button>}
      />,
    );
    const button = screen.getByRole("button", { name: "New product" });
    expect(button.parentElement?.getAttribute("data-slot")).toBe("actions");
    expect(screen.getByRole("banner").contains(button)).toBe(true);
  });

  test("explains when the person has access to no app of the module, and renders no content", () => {
    render(
      <ModuleShell moduleLabel="Juno management" apps={[]} currentPath="/juno-management">
        <p>The content</p>
      </ModuleShell>,
    );
    const box = screen.getByText(
      "You do not have access to Juno management. Talk to the management if you think it is a mistake.",
    );
    expect(box.getAttribute("data-slot")).toBe("no-access");
    expect(screen.queryByText("The content")).toBeNull();
    expect(screen.queryByRole("heading")).toBeNull();
  });

  test('"labels" changes the message', () => {
    render(
      <ModuleShell
        moduleLabel="Gestão Juno"
        apps={[]}
        currentPath="/gestao-juno"
        labels={{ noAccess: (moduleLabel) => `Você não tem acesso a ${moduleLabel}.` }}
      />,
    );
    expect(screen.getByText("Você não tem acesso a Gestão Juno.")).toBeDefined();
  });

  test("adds the app's className after the library's classes, in both states", () => {
    const { unmount } = render(
      <ModuleShell moduleLabel="Juno" apps={apps} currentPath="/juno-management/stock" className="mt-4 gap-2" />,
    );
    const classes = screen.getByRole("banner").parentElement!.className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "gap-2"]);
    // The app's "gap-2" replaces the library's "gap-6". The other classes stay.
    expect(classes).not.toContain("gap-6");
    expect(classes).toContain("flex-col");
    unmount();

    render(<ModuleShell moduleLabel="Juno" apps={[]} currentPath="/juno-management" className="mt-4 p-2" />);
    const boxClasses = document.querySelector('[data-slot="no-access"]')!.className.split(" ");
    expect(boxClasses.slice(-2)).toEqual(["mt-4", "p-2"]);
    expect(boxClasses).not.toContain("p-6");
    expect(boxClasses).toContain("shadow-card");
  });

  test("passes other attributes to the element, and ref points to it", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ModuleShell ref={ref} moduleLabel="Juno" apps={apps} currentPath="/juno-management/stock" id="module" />,
    );
    const root = screen.getByRole("banner").parentElement;
    expect(root?.id).toBe("module");
    expect(ref.current).toBe(root);
  });

  test("renders on the server", () => {
    expect(
      renderToString(
        <ModuleShell moduleLabel="Juno" apps={apps} currentPath="/juno-management/sales">
          <p>The content</p>
        </ModuleShell>,
      ),
    ).toMatch(
      /^<div class="[^"]+"><header class="[^"]+" data-slot="header"><div class="[^"]+" data-slot="titles"><p class="[^"]+" data-slot="module">Juno<\/p><h1 class="[^"]+" data-slot="title">Sales<\/h1><\/div><\/header><p>The content<\/p><\/div>$/,
    );
  });
});
