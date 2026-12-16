import { useState } from "react";
import type { CSSProperties } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FilterBuilder, applyFilter, emptyFilter } from "@toraline.tech/ui";
import type { FilterBuilderProps, FilterCondition, FilterField, FilterGroup } from "@toraline.tech/ui";

type Product = { name: string; price: number | null; category: string; active: boolean; tags: string[] };

const products: Product[] = [
  { name: "Pão de queijo", price: 6.5, category: "bakery", active: true, tags: ["gluten free"] },
  { name: "Espresso coffee", price: 5, category: "drinks", active: true, tags: [] },
  { name: "Orange juice", price: 9, category: "drinks", active: false, tags: ["vegan"] },
  { name: "Carrot cake", price: null, category: "bakery", active: true, tags: ["vegan"] },
  { name: "Chicken pie", price: 12, category: "savory", active: true, tags: [] },
];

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
      { value: "savory", label: "Savory" },
    ],
    value: (product) => product.category,
  },
  { id: "active", label: "Active", type: "boolean", value: (product) => product.active },
  { id: "tags", label: "Tags", type: "list", value: (product) => product.tags },
];

const condition = (patch: Partial<FilterCondition>): FilterCondition => ({
  kind: "condition",
  field: "name",
  op: "contains",
  value: "",
  not: false,
  ...patch,
});

const group = (patch: Partial<FilterGroup>): FilterGroup => ({ ...emptyFilter(), ...patch });

/** The panel opens under the button, aligned to its right edge. This space keeps an open panel inside the story. */
const roomForThePanel: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  paddingBlockEnd: "calc(var(--spacing) * 96)",
};

/**
 * The filter builder with its state, as an app uses it: the app keeps the
 * filter, and filters its records with applyFilter. The list under the button
 * shows the products that pass.
 */
function FilterBuilderWithState({ value: start, onChange, ...args }: FilterBuilderProps<Product>) {
  const [value, setValue] = useState(start);
  const rows = applyFilter(products, value, args.fields);
  return (
    <div className="flex w-full flex-col items-end gap-3">
      <FilterBuilder
        {...args}
        value={value}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
      />
      <p className="text-sm/5 text-secondary" data-testid="result">
        {rows.length} of {products.length} products: {rows.map((product) => product.name).join(", ") || "none"}
      </p>
    </div>
  );
}

const openThePanel: Story["play"] = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const trigger = canvas.getByRole("button", { name: /advanced filters|filtros avançados/i });
  await userEvent.click(trigger);
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await waitFor(() => expect(canvasElement.querySelector('[data-slot="panel"]')).toBeVisible());
};

/**
 * A button "Filters" with a panel to build a filter from conditions on the
 * fields of a list: a field, an operator and a value for each condition,
 * joined with AND or OR, with NOT and groups. The app keeps the filter and
 * filters its records with applyFilter. Every story holds the filter in a
 * state, as an app does, and shows the products that pass under the button.
 */
const meta = {
  title: "Components/FilterBuilder",
  component: FilterBuilder<Product>,
  args: {
    fields,
    value: emptyFilter(),
    onChange: fn(),
  },
  argTypes: {
    fields: { control: false },
    value: { control: false },
    labels: { control: false },
  },
  render: (args) => <FilterBuilderWithState {...args} />,
  decorators: [(Story) => <div style={roomForThePanel}>{Story()}</div>],
} satisfies Meta<FilterBuilderProps<Product>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The state "closed" with no condition: only the button "Filters". */
export const Closed: Story = {};

/** The state "open" with no condition: the message, the NOT checkbox and the join of the filter, and the buttons that add. */
export const Open: Story = { play: openThePanel };

/** One condition of each kind of field: text, number, enum, boolean and list. The button counts them. */
export const EveryKindOfField: Story = {
  args: {
    value: group({
      children: [
        condition({ field: "name", op: "contains", value: "o" }),
        condition({ field: "price", op: "lte", value: "9" }),
        condition({ field: "category", op: "is", value: "drinks" }),
        condition({ field: "active", op: "is", value: "true" }),
        condition({ field: "tags", op: "empty" }),
      ],
    }),
  },
  play: async (context) => {
    await openThePanel(context);
    const canvas = within(context.canvasElement);
    await expect(canvas.getByRole("button", { name: "Advanced filters, 5 conditions" })).toHaveTextContent(
      "Filters (5)",
    );
    await expect(canvas.getAllByRole("combobox", { name: "Field" })).toHaveLength(5);
    await expect(canvas.getByTestId("result")).toHaveTextContent("1 of 5 products: Espresso coffee");
  },
};

/** Groups inside the filter, with NOT on a group and on a condition. A group has a quiet background and a border. */
export const WithGroups: Story = {
  args: {
    value: group({
      join: "and",
      children: [
        condition({ field: "active", op: "is", value: "true" }),
        group({
          join: "or",
          not: true,
          children: [
            condition({ field: "category", op: "is", value: "drinks" }),
            condition({ field: "price", op: "empty", not: true }),
          ],
        }),
      ],
    }),
  },
  play: async (context) => {
    await openThePanel(context);
    const canvas = within(context.canvasElement);
    const inner = canvas.getByRole("group", { name: "Group 2" });
    await expect(within(inner).getByRole("checkbox", { name: "Negate the group" })).toBeChecked();
    await expect(canvas.getByTestId("result")).toHaveTextContent("1 of 5 products: Carrot cake");
  },
};

/** A press on "Condition" adds a condition on the first field; "Clear filters" empties the filter. */
export const AddAndClear: Story = {
  play: async (context) => {
    await openThePanel(context);
    const canvas = within(context.canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Condition" }));
    await expect(canvas.getByRole("button", { name: "Advanced filters, 1 conditions" })).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Value" }), "cake");
    await expect(canvas.getByTestId("result")).toHaveTextContent("1 of 5 products: Carrot cake");
    await userEvent.click(canvas.getByRole("button", { name: "Clear filters" }));
    await expect(canvas.getByText("No condition. Add one to filter the list.")).toBeVisible();
    await expect(canvas.getByTestId("result")).toHaveTextContent("5 of 5 products");
  },
};

/** "maxDepth" 0: only conditions, no button "Group". */
export const OnlyConditions: Story = {
  args: { maxDepth: 0, value: group({ children: [condition({})] }) },
  play: async (context) => {
    await openThePanel(context);
    await expect(within(context.canvasElement).queryByRole("button", { name: "Group" })).toBeNull();
  },
};

/** With no field, the buttons that add are disabled. */
export const NoFields: Story = {
  args: { fields: [] },
  play: async (context) => {
    await openThePanel(context);
    const canvas = within(context.canvasElement);
    await expect(canvas.getByRole("button", { name: "Condition" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Group" })).toBeDisabled();
  },
};

/** A condition on a field that is not in "fields", for example from an old link: a warning, and the button that removes it. */
export const UnknownField: Story = {
  args: { value: group({ children: [condition({ field: "color", op: "is", value: "red" })] }) },
  play: async (context) => {
    await openThePanel(context);
    await expect(within(context.canvasElement).getByText('Unknown field "color" (ignored)')).toBeVisible();
  },
};

/** The state "disabled": the button cannot be pressed. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** The keyboard: Enter opens the panel, Tab goes to the NOT checkbox, Space checks it, and Escape closes the panel and gives the focus to the button. */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Advanced filters" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.tab();
    const not = canvas.getByRole("checkbox", { name: "Negate the whole filter" });
    await expect(not).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(not).toBeChecked();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvasElement.querySelector('[data-slot="panel"]')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** The texts of the app Intraweb, in Portuguese, through "labels". */
export const InPortuguese: Story = {
  args: {
    value: group({ children: [condition({ field: "price", op: "gt", value: "5" })] }),
    labels: {
      button: (count) => (count > 0 ? `Filtros (${count})` : "Filtros"),
      buttonName: (count) => (count > 0 ? `Filtros avançados, ${count} condições` : "Filtros avançados"),
      filter: "Filtro",
      group: (position) => `Grupo ${position}`,
      not: "NÃO",
      negateFilter: "Negar todo o filtro",
      negateGroup: "Negar grupo",
      negateCondition: "Negar condição",
      join: "Combinar condições",
      joinGroup: "Combinar condições do grupo",
      joinAll: "Todas as condições (E)",
      joinAny: "Qualquer condição (OU)",
      removeGroup: "Remover grupo",
      removeCondition: "Remover condição",
      noConditions: "Nenhuma condição. Adicione uma para filtrar a lista.",
      addCondition: "Condição",
      addGroup: "Grupo",
      field: "Característica",
      operator: "Operador",
      value: "Valor",
      valuePlaceholder: "Valor",
      numberPlaceholder: "0",
      yes: "Sim",
      no: "Não",
      unknownField: (fieldId) => `Característica desconhecida "${fieldId}" (ignorada)`,
      operators: {
        text: { contains: "contém", eq: "é igual a", starts: "começa com", empty: "está vazio" },
        number: { eq: "=", gt: ">", gte: "≥", lt: "<", lte: "≤", empty: "está vazio" },
        enum: { is: "é" },
        boolean: { is: "é" },
        list: { has: "contém", empty: "está vazio" },
      },
      hint: "O filtro fica no endereço da página: salve o link para voltar a ele.",
      clear: "Limpar filtros",
    },
  },
  play: async (context) => {
    await openThePanel(context);
    const canvas = within(context.canvasElement);
    await expect(canvas.getByRole("button", { name: "Filtros avançados, 1 condições" })).toHaveTextContent("Filtros (1)");
    await expect(canvas.getByRole("button", { name: "Limpar filtros" })).toBeVisible();
  },
};

/** "labels.hint" null: no line at the bottom of the panel, only the button that clears. */
export const NoHint: Story = {
  args: {
    value: group({ children: [condition({})] }),
    labels: { hint: null },
  },
  play: async (context) => {
    await openThePanel(context);
    await expect(context.canvasElement.querySelector('[data-slot="hint"]')).toBeNull();
  },
};
