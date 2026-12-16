import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { MultiSelectList } from "@toraline.tech/ui";
import type { ListSelectOption, MultiSelectListLabels } from "@toraline.tech/ui";

const suppliers: ListSelectOption<number>[] = [
  { value: 1, label: "Açaí do Norte" },
  { value: 2, label: "Bananas Silva" },
  { value: 3, label: "Café Serrano" },
  { value: 4, label: "Doces da Vovó" },
  { value: 5, label: "Frutas do Vale" },
];

/** Enough items for the list to scroll inside itself. */
const manySuppliers: ListSelectOption<number>[] = Array.from({ length: 20 }, (_, index) => ({
  value: index + 1,
  label: `Supplier ${index + 1}`,
}));

type SupplierListProps = {
  initial?: number[];
  options?: ListSelectOption<number>[];
  disabled?: boolean;
  label?: string;
  labels?: Partial<MultiSelectListLabels>;
};

/** A list that keeps its choice, as a form does. */
function SupplierList({
  initial = [],
  options = suppliers,
  disabled,
  label = "Suppliers of the ingredient",
  labels,
}: SupplierListProps) {
  const [selected, setSelected] = useState<number[]>(initial);
  return (
    <MultiSelectList
      label={label}
      options={options}
      selected={selected}
      onChange={setSelected}
      disabled={disabled}
      labels={labels}
    />
  );
}

/**
 * A choice of several items of a long list, always open: a search field and
 * a list of checkboxes. The search keeps the items whose text contains the
 * typed text and does not change the choice. The group has a name for a
 * screen reader only: the app writes the visible title above the list, as
 * the stories do. The texts are the prop "labels", with English defaults.
 */
const meta = {
  title: "Components/MultiSelectList",
  component: MultiSelectList,
  args: { label: "Suppliers of the ingredient", options: suppliers, selected: [], onChange: () => {} },
  argTypes: {
    // Lists and functions cannot be edited in the panel "Controls".
    options: { control: false },
    selected: { control: false },
    onChange: { control: false },
    labels: { control: false },
  },
  decorators: [
    // The list is part of a form in a dialog or a card, on a surface: the quiet
    // texts (text-tertiary) have their contrast on bg-surface, not on the page.
    (Story) => (
      <div className="max-w-md rounded-xl border border-default bg-surface p-4">
        <p className="mb-2 text-sm font-medium text-strong">
          Suppliers <span className="font-normal text-tertiary">(we buy from them directly)</span>
        </p>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MultiSelectList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing chosen: the count says "0 selected". */
export const Default: Story = {
  render: () => <SupplierList />,
};

/** Two items chosen: their boxes are checked and the count says "2 selected". */
export const WithChoices: Story = {
  render: () => <SupplierList initial={[1, 3]} />,
};

/** The state "disabled": the search field and every box are disabled. */
export const Disabled: Story = {
  render: () => <SupplierList initial={[2]} disabled />,
};

/** No item to choose: the message of "labels.empty" in the place of the list. The search field stays. */
export const Empty: Story = {
  render: () => <SupplierList options={[]} />,
};

/** The search: the story types "sil" by itself, and only the items with that text stay. The choice does not change. */
export const Searching: Story = {
  render: () => <SupplierList initial={[1]} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox"), "sil");
    await expect(canvas.getAllByRole("checkbox")).toHaveLength(1);
    await expect(canvas.getByRole("checkbox", { name: "Bananas Silva" })).toBeInTheDocument();
    await expect(canvas.getByText("1 selected")).toBeInTheDocument();
  },
};

/** The search finds nothing: the row of "labels.noResults". */
export const NoResults: Story = {
  render: () => <SupplierList />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox"), "xyz");
    await expect(canvas.getByText("No result for the search.")).toBeInTheDocument();
  },
};

/** Many items: the list is at most 224 pixels high and scrolls inside itself. */
export const ManyItems: Story = {
  render: () => <SupplierList options={manySuppliers} initial={[7, 15]} />,
};

/** The texts in Brazilian Portuguese, from the prop "labels". */
export const InPortuguese: Story = {
  render: () => (
    <SupplierList
      label="Fornecedores do insumo"
      labels={{
        search: (label) => `Buscar em ${label.toLocaleLowerCase("pt-BR")}`,
        searchPlaceholder: "Buscar…",
        selectedCount: (count) => `${count} marcados`,
        empty: "Nenhum fornecedor cadastrado.",
        noResults: "Nenhum resultado para a busca.",
      }}
    />
  ),
};
