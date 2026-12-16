// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { FilterBuilder, emptyFilter, newCondition } from "./index";
import type { FilterBuilderProps, FilterCondition, FilterField, FilterGroup } from "./index";

afterEach(cleanup);

type Product = { name: string; price: number | null; category: string; active: boolean; tags: string[] };

const fields: FilterField<Product>[] = [
  { id: "name", label: "Name", type: "text", value: (product) => product.name },
  { id: "price", label: "Price", type: "number", value: (product) => product.price },
  {
    id: "category",
    label: "Category",
    type: "enum",
    options: [
      { value: "bakery", label: "Bakery" },
      { value: "drinks", label: "Drinks" },
    ],
    value: (product) => product.category,
  },
  { id: "active", label: "Active", type: "boolean", value: (product) => product.active },
  { id: "tags", label: "Tags", type: "list", value: (product) => product.tags },
];

const cond = (patch: Partial<FilterCondition>): FilterCondition => ({
  ...newCondition(fields[0]!),
  ...patch,
});

const withChildren = (...children: FilterGroup["children"]): FilterGroup => ({ ...emptyFilter(), children });

type Props = Partial<FilterBuilderProps<Product>>;

/** The filter builder with its state, as an app uses it. "onChange" of the test still receives each change. */
function Controlled({ value: start = emptyFilter(), onChange, ...props }: Props) {
  const [value, setValue] = useState(start);
  return (
    <FilterBuilder
      fields={fields}
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

const trigger = (name: string | RegExp = /filt/i) => screen.getByRole("button", { name });
const panel = () => document.querySelector('[data-slot="panel"]') as HTMLElement;

async function renderOpen(props: Props = {}) {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Controlled onChange={onChange} {...props} />);
  await user.click(trigger());
  return { user, onChange };
}

/** The last filter given to onChange. */
const last = (onChange: ReturnType<typeof vi.fn>) => onChange.mock.calls.at(-1)?.[0] as FilterGroup;

describe("FilterBuilder", () => {
  test("renders a secondary button named for a screen reader, closed, and counts the conditions", () => {
    const { rerender } = render(<FilterBuilder fields={fields} value={emptyFilter()} onChange={() => {}} />);
    const button = trigger("Advanced filters");
    expect(button.tagName).toBe("BUTTON");
    expect(button.textContent).toBe("Filters");
    expect(button.getAttribute("data-variant")).toBe("secondary");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector('[data-slot="panel"]')).toBeNull();

    rerender(
      <FilterBuilder
        fields={fields}
        value={withChildren(cond({}), withChildren(cond({ field: "price" })))}
        onChange={() => {}}
      />,
    );
    expect(trigger("Advanced filters, 2 conditions").textContent).toBe("Filters (2)");
  });

  test("the open panel with no condition: the root group, the message, the two buttons that add, no clear button", async () => {
    await renderOpen();
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    const root = screen.getByRole("group", { name: "Filter" });
    expect(root.getAttribute("data-depth")).toBe("0");
    expect(within(root).getByRole("checkbox", { name: "Negate the whole filter" })).toBeDefined();
    const join = within(root).getByRole("combobox", { name: "Combine the conditions" }) as HTMLSelectElement;
    expect(join.value).toBe("and");
    expect(join.options[0]?.textContent).toBe("All the conditions (AND)");
    expect(join.options[1]?.textContent).toBe("Any condition (OR)");
    expect(screen.getByText("No condition. Add one to filter the list.")).toBeDefined();
    expect(screen.getByRole("button", { name: "Condition" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Group" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
    expect(screen.getByText(/The filter is in the address of the page/)).toBeDefined();
    expect(panel().className.split(" ")).toContain("w-176");
  });

  test("the button Condition adds a condition on the first field", async () => {
    const { user, onChange } = await renderOpen();
    await user.click(screen.getByRole("button", { name: "Condition" }));
    expect(last(onChange)).toEqual(withChildren({ kind: "condition", field: "name", op: "contains", value: "", not: false }));
    expect(screen.queryByText(/No condition/)).toBeNull();
    expect(trigger("Advanced filters, 1 conditions").textContent).toBe("Filters (1)");
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeDefined();
  });

  test("the button Group adds a group with the other join and one condition; a group at maxDepth has no Group button", async () => {
    const { user, onChange } = await renderOpen();
    await user.click(screen.getByRole("button", { name: "Group" }));
    expect(last(onChange)).toEqual(withChildren({ ...emptyFilter(), join: "or", children: [cond({})] }));
    const group = screen.getByRole("group", { name: "Group 1" });
    expect(group.getAttribute("data-depth")).toBe("1");
    expect(group.className.split(" ")).toContain("bg-subtle");
    expect(within(group).getByRole("checkbox", { name: "Negate the group" })).toBeDefined();
    expect(within(group).getByRole("combobox", { name: "Combine the conditions of the group" })).toBeDefined();
    // Inside the group (depth 1), a second group is still allowed: maxDepth is 2.
    await user.click(within(group).getByRole("button", { name: "Group" }));
    const inner = screen.getByRole("group", { name: "Group 1.2" });
    expect(within(inner).queryByRole("button", { name: "Group" })).toBeNull();
    expect(within(inner).getByRole("button", { name: "Condition" })).toBeDefined();
  });

  test("maxDepth 0: only conditions", async () => {
    await renderOpen({ maxDepth: 0 });
    expect(screen.queryByRole("button", { name: "Group" })).toBeNull();
  });

  test("with no field, the buttons that add are disabled", async () => {
    await renderOpen({ fields: [] });
    expect((screen.getByRole("button", { name: "Condition" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Group" }) as HTMLButtonElement).disabled).toBe(true);
  });

  test("each kind of field has its operators and its control of the value", async () => {
    await renderOpen({
      value: withChildren(
        cond({ field: "name" }),
        cond({ field: "price" }),
        cond({ field: "category", op: "is", value: "bakery" }),
        cond({ field: "active", op: "is", value: "true" }),
        cond({ field: "tags", op: "has" }),
      ),
    });
    const conditions = document.querySelectorAll('[data-slot="condition"]');
    expect(conditions).toHaveLength(5);
    const operatorsOf = (index: number) =>
      Array.from((within(conditions[index] as HTMLElement).getByRole("combobox", { name: "Operator" }) as HTMLSelectElement).options).map(
        (option) => [option.value, option.textContent],
      );
    const valueOf = (index: number) => within(conditions[index] as HTMLElement).getByLabelText("Value");

    expect(operatorsOf(0)).toEqual([
      ["contains", "contains"],
      ["eq", "is equal to"],
      ["starts", "starts with"],
      ["empty", "is empty"],
    ]);
    const text = valueOf(0) as HTMLInputElement;
    expect(text.tagName).toBe("INPUT");
    expect(text.placeholder).toBe("Value");
    expect(text.className.split(" ")).toContain("w-40");
    expect(text.className.split(" ")).not.toContain("w-full");

    expect(operatorsOf(1)).toEqual([
      ["eq", "="],
      ["gt", ">"],
      ["gte", "≥"],
      ["lt", "<"],
      ["lte", "≤"],
      ["empty", "is empty"],
    ]);
    const number = valueOf(1) as HTMLInputElement;
    expect(number.getAttribute("inputmode")).toBe("decimal");
    expect(number.placeholder).toBe("0");

    expect(operatorsOf(2)).toEqual([["is", "is"]]);
    const choice = valueOf(2) as HTMLSelectElement;
    expect(choice.tagName).toBe("SELECT");
    expect(Array.from(choice.options).map((option) => option.textContent)).toEqual(["Bakery", "Drinks"]);
    expect(choice.value).toBe("bakery");

    expect(operatorsOf(3)).toEqual([["is", "is"]]);
    const boolean = valueOf(3) as HTMLSelectElement;
    expect(Array.from(boolean.options).map((option) => [option.value, option.textContent])).toEqual([
      ["true", "Yes"],
      ["false", "No"],
    ]);

    expect(operatorsOf(4)).toEqual([
      ["has", "contains"],
      ["empty", "is empty"],
    ]);
    expect((valueOf(4) as HTMLInputElement).placeholder).toBe("Value");
  });

  test("the operator empty has no control of the value", async () => {
    await renderOpen({ value: withChildren(cond({ op: "empty" })) });
    expect(screen.queryByLabelText("Value")).toBeNull();
  });

  test("a change of the field starts the condition again on the new field and keeps NOT", async () => {
    const { user, onChange } = await renderOpen({ value: withChildren(cond({ value: "pão", not: true })) });
    await user.selectOptions(screen.getByRole("combobox", { name: "Field" }), "active");
    expect(last(onChange)).toEqual(
      withChildren({ kind: "condition", field: "active", op: "is", value: "true", not: true }),
    );
  });

  test("a change of the operator, of the value and of NOT changes only that part", async () => {
    const { user, onChange } = await renderOpen({ value: withChildren(cond({})) });
    await user.selectOptions(screen.getByRole("combobox", { name: "Operator" }), "starts");
    expect(last(onChange)).toEqual(withChildren(cond({ op: "starts" })));
    await user.type(screen.getByLabelText("Value"), "pão");
    expect(last(onChange)).toEqual(withChildren(cond({ op: "starts", value: "pão" })));
    await user.click(screen.getByRole("checkbox", { name: "Negate the condition" }));
    expect(last(onChange)).toEqual(withChildren(cond({ op: "starts", value: "pão", not: true })));
  });

  test("the NOT of the filter and the join of the filter", async () => {
    const { user, onChange } = await renderOpen();
    await user.click(screen.getByRole("checkbox", { name: "Negate the whole filter" }));
    expect(last(onChange)).toEqual({ ...emptyFilter(), not: true });
    await user.selectOptions(screen.getByRole("combobox", { name: "Combine the conditions" }), "or");
    expect(last(onChange)).toEqual({ ...emptyFilter(), not: true, join: "or" });
  });

  test("removes a condition and a group", async () => {
    const { user, onChange } = await renderOpen({
      value: withChildren(cond({}), { ...emptyFilter(), join: "or", children: [cond({ field: "price" })] }),
    });
    await user.click(screen.getAllByRole("button", { name: "Remove the condition" })[0]!);
    expect(last(onChange)).toEqual(withChildren({ ...emptyFilter(), join: "or", children: [cond({ field: "price" })] }));
    await user.click(screen.getByRole("button", { name: "Remove the group" }));
    expect(last(onChange)).toEqual(emptyFilter());
  });

  test("a condition on an unknown field shows a warning and can be removed", async () => {
    const { user, onChange } = await renderOpen({ value: withChildren(cond({ field: "color" })) });
    const unknown = document.querySelector('[data-slot="unknown-field"]') as HTMLElement;
    expect(unknown.textContent).toContain('Unknown field "color" (ignored)');
    expect(unknown.className.split(" ")).toContain("text-warning");
    await user.click(within(unknown).getByRole("button", { name: "Remove the condition" }));
    expect(last(onChange)).toEqual(emptyFilter());
  });

  test("the button Clear filters empties the filter", async () => {
    const { user, onChange } = await renderOpen({ value: { ...withChildren(cond({})), not: true, join: "or" } });
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(last(onChange)).toEqual(emptyFilter());
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
  });

  test("labels: an app gives its own texts, and null hides the hint", async () => {
    await renderOpen({
      value: withChildren(cond({ field: "price" }), cond({ field: "name" })),
      labels: {
        button: (count) => `Filtros (${count})`,
        buttonName: (count) => `Filtros avançados, ${count} condições`,
        filter: "Filtro",
        negateFilter: "Negar todo o filtro",
        not: "NÃO",
        joinAll: "Todas as condições (E)",
        addCondition: "Condição",
        clear: "Limpar filtros",
        operators: {
          text: { contains: "contém", eq: "é igual a", starts: "começa com", empty: "está vazio" },
          number: { eq: "=", gt: ">", gte: "≥", lt: "<", lte: "≤", empty: "está vazio" },
          enum: { is: "é" },
          boolean: { is: "é" },
          list: { has: "contém", empty: "está vazio" },
        },
        hint: null,
      },
    });
    expect(trigger("Filtros avançados, 2 condições").textContent).toBe("Filtros (2)");
    const root = screen.getByRole("group", { name: "Filtro" });
    expect(within(root).getByRole("checkbox", { name: "Negar todo o filtro" })).toBeDefined();
    expect(screen.getAllByText("NÃO")).toHaveLength(3);
    expect(screen.getByRole("option", { name: "Todas as condições (E)" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Condição" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Limpar filtros" })).toBeDefined();
    expect(screen.getByRole("option", { name: "começa com" })).toBeDefined();
    expect(document.querySelector('[data-slot="hint"]')).toBeNull();
    // A label that was not given keeps its English default.
    expect(screen.getAllByRole("combobox", { name: "Operator" })).toHaveLength(2);
  });

  test("the keyboard: Enter opens the panel, Tab goes into it, Space changes NOT, Escape closes and gives the focus back", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    trigger().focus();
    await user.keyboard("{Enter}");
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    await user.tab();
    const not = screen.getByRole("checkbox", { name: "Negate the whole filter" });
    expect(document.activeElement).toBe(not);
    await user.keyboard(" ");
    expect(last(onChange)).toEqual({ ...emptyFilter(), not: true });
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("combobox", { name: "Combine the conditions" }));
    await user.keyboard("{Escape}");
    expect(document.querySelector('[data-slot="panel"]')).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  test("align right by default, and panelClassName goes after the width of the library", async () => {
    await renderOpen({ panelClassName: "w-96" });
    expect(trigger().parentElement?.getAttribute("data-align")).toBe("right");
    const classes = panel().className.split(" ");
    expect(classes).toContain("w-96");
    expect(classes).not.toContain("w-176");
  });

  test("puts the app's className on the outermost element, and passes other attributes and ref to the <button>", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <FilterBuilder
        ref={ref}
        fields={fields}
        value={emptyFilter()}
        onChange={() => {}}
        className="mt-4"
        id="filters"
        align="left"
      />,
    );
    const button = trigger();
    expect(button.id).toBe("filters");
    expect(ref.current).toBe(button);
    const root = button.parentElement as HTMLElement;
    expect(root.className.split(" ").at(-1)).toBe("mt-4");
    expect(root.getAttribute("data-align")).toBe("left");
  });

  test("the closed filter builder renders on the server", () => {
    const html = renderToString(<FilterBuilder fields={fields} value={withChildren(cond({}))} onChange={() => {}} />);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("Filters (1)");
    expect(html).not.toContain("Condition");
  });
});
