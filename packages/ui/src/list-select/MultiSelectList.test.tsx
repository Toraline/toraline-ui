// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { MultiSelectList } from "./index";
import type { ListSelectOption, MultiSelectListProps } from "./index";

afterEach(cleanup);

const suppliers: ListSelectOption<number>[] = [
  { value: 1, label: "Açaí do Norte" },
  { value: 2, label: "Bananas Silva" },
  { value: 3, label: "Café Serrano" },
];

type ListProps = Partial<Omit<MultiSelectListProps<number>, "onChange" | "selected">> & {
  onChange?: (selected: number[]) => void;
  initial?: number[];
};

/** A list that keeps its choice, as a form does. */
function List({ onChange, initial = [], ...props }: ListProps) {
  const [selected, setSelected] = useState<number[]>(initial);
  return (
    <MultiSelectList
      label="Suppliers of the ingredient"
      options={suppliers}
      {...props}
      selected={selected}
      onChange={(next) => {
        setSelected(next);
        onChange?.(next);
      }}
    />
  );
}

const group = () => screen.getByRole("group", { name: "Suppliers of the ingredient" });
const searchField = () => screen.getByRole("searchbox", { name: "Search in Suppliers of the ingredient" });
const boxes = () => screen.getAllByRole("checkbox");

describe("MultiSelectList", () => {
  test("is a group with its name, a search field, the count of the chosen items and one checkbox per item", () => {
    render(<List />);
    expect(group().tagName).toBe("FIELDSET");
    expect(searchField().getAttribute("placeholder")).toBe("Search…");
    expect(screen.getByText("0 selected")).toBeTruthy();
    expect(boxes().map((box) => box.getAttribute("aria-checked") ?? (box as HTMLInputElement).checked)).toEqual([
      false,
      false,
      false,
    ]);
    expect(screen.getByRole("checkbox", { name: "Açaí do Norte" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Bananas Silva" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Café Serrano" })).toBeTruthy();
  });

  test("marks the chosen items, adds an item in the order it was chosen, and removes it", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<List onChange={onChange} initial={[3]} />);
    expect((screen.getByRole("checkbox", { name: "Café Serrano" }) as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText("1 selected")).toBeTruthy();

    await user.click(screen.getByRole("checkbox", { name: "Açaí do Norte" }));
    expect(onChange).toHaveBeenLastCalledWith([3, 1]);
    expect(screen.getByText("2 selected")).toBeTruthy();

    // A press on the text of the row changes the box too.
    await user.click(screen.getByText("Café Serrano"));
    expect(onChange).toHaveBeenLastCalledWith([1]);
  });

  test("keyboard: Tab goes to the search field and then to the boxes, and Space changes a box", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<List onChange={onChange} />);

    await user.tab();
    expect(document.activeElement).toBe(searchField());
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Açaí do Norte" }));
    await user.keyboard("[Space]");
    expect(onChange).toHaveBeenLastCalledWith([1]);
    await user.tab();
    await user.keyboard("[Space]");
    expect(onChange).toHaveBeenLastCalledWith([1, 2]);
  });

  test("the search keeps the rows whose text contains the typed text, with no difference of capital letters, and does not change the choice", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<List onChange={onChange} initial={[1]} />);

    await user.type(searchField(), "SILVA");

    expect(boxes().map((box) => box.closest("label")?.textContent)).toEqual(["Bananas Silva"]);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText("1 selected")).toBeTruthy();

    await user.clear(searchField());
    expect(boxes()).toHaveLength(3);
    expect((screen.getByRole("checkbox", { name: "Açaí do Norte" }) as HTMLInputElement).checked).toBe(true);
  });

  test("says when the search finds nothing", async () => {
    const user = userEvent.setup();
    render(<List />);

    await user.type(searchField(), "xyz");

    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(within(screen.getByRole("list")).getByText("No result for the search.")).toBeTruthy();
  });

  test("the search field does not count as a change for the question of an overlay", () => {
    render(<List />);
    expect(searchField().hasAttribute("data-overlay-ignore-dirty")).toBe(true);
  });

  test("shows the empty message, and no list, when there is nothing to choose", () => {
    render(<List options={[]} />);
    expect(screen.getByText("Nothing to choose.")).toBeTruthy();
    expect(screen.queryByRole("list")).toBeNull();
    // The search field stays, as in Intraweb.
    expect(searchField()).toBeTruthy();
  });

  test("disabled: the search field and every box are disabled", () => {
    render(<List disabled />);
    expect(group().hasAttribute("disabled")).toBe(true);
    // A control inside a disabled <fieldset> is disabled: the browser selects it with ":disabled".
    expect(searchField().matches(":disabled")).toBe(true);
    for (const box of boxes()) {
      expect(box.matches(":disabled")).toBe(true);
    }
  });

  test("the texts in the app's language", async () => {
    const user = userEvent.setup();
    render(
      <List
        label="Fornecedores do insumo"
        labels={{
          search: (label) => `Buscar em ${label.toLocaleLowerCase("pt-BR")}`,
          searchPlaceholder: "Buscar…",
          selectedCount: (count) => `${count} marcados`,
          empty: "Nenhum fornecedor cadastrado.",
          noResults: "Nenhum resultado para a busca.",
        }}
      />,
    );
    const field = screen.getByRole("searchbox", { name: "Buscar em fornecedores do insumo" });
    expect(field.getAttribute("placeholder")).toBe("Buscar…");
    expect(screen.getByText("0 marcados")).toBeTruthy();
    await user.type(field, "xyz");
    expect(screen.getByText("Nenhum resultado para a busca.")).toBeTruthy();
  });

  test("accepts values that are texts", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <MultiSelectList
        label="Topics"
        options={[
          { value: "ai", label: "AI" },
          { value: "css", label: "CSS" },
        ]}
        selected={["css"]}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole("checkbox", { name: "AI" }));
    expect(onChange).toHaveBeenLastCalledWith(["css", "ai"]);
  });

  test("adds the app's className to the fieldset, after the library's classes", () => {
    render(<List className="mt-4 space-y-4" />);
    const classes = group().className.split(" ");
    expect(classes.slice(-2)).toEqual(["mt-4", "space-y-4"]);
    // The app's "space-y-4" replaces the library's "space-y-2".
    expect(classes).not.toContain("space-y-2");
  });

  test("passes other attributes to the fieldset, and ref points to it", () => {
    const ref = createRef<HTMLFieldSetElement>();
    render(<List ref={ref} id="suppliers" data-testid="suppliers" />);
    const element = screen.getByTestId("suppliers");
    expect(element).toBe(group());
    expect(element.id).toBe("suppliers");
    expect(ref.current).toBe(element);
  });
});
