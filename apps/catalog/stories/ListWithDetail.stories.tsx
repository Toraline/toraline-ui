import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ListWithDetail, RecordDetail, StatusBadge } from "@toraline.tech/ui";

const products = [
  { id: 1, name: "Whole milk", category: "Dairy" },
  { id: 2, name: "Wheat flour", category: "Grains" },
  { id: 3, name: "Brown sugar", category: "Sugars" },
];

/** A small table, in the place of the DataGrid of a screen. */
function ProductsTable() {
  return (
    <table className="w-full rounded-xl bg-surface text-sm shadow-card">
      <caption className="sr-only">Products</caption>
      <thead>
        <tr className="border-b border-default text-left text-xs font-medium text-tertiary">
          <th scope="col" className="px-4 py-2">
            Name
          </th>
          <th scope="col" className="px-4 py-2">
            Category
          </th>
        </tr>
      </thead>
      <tbody>
        {products.map((product) => (
          <tr key={product.id}>
            <td className="px-4 py-2 font-medium text-strong">{product.name}</td>
            <td className="px-4 py-2 text-body">{product.category}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const detail = (
  <RecordDetail mode="panel" title="Whole milk" status={<StatusBadge label="Active" variant="success" />}>
    <p className="text-sm/5 text-body">Whole milk, 1 liter, from the dairy of the region.</p>
  </RecordDetail>
);

/**
 * A table with the detail of the open record next to it, without covering
 * it. From a screen 1280 pixels wide the two share the width: the detail
 * takes 52%, and at most 768 pixels. Below that the detail comes before the table.
 */
const meta = {
  title: "Components/ListWithDetail",
  component: ListWithDetail,
  args: {
    detail,
    children: <ProductsTable />,
  },
  argTypes: {
    // Elements cannot be edited in the panel "Controls".
    detail: { control: false },
    children: { control: false },
  },
} satisfies Meta<typeof ListWithDetail>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The table with the open detail next to it. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("table", { name: "Products" })).toBeVisible();
    await expect(canvas.getByRole("region", { name: "Whole milk" })).toBeVisible();
  },
};

/** No record is open: the table takes the whole width. */
export const WithoutDetail: Story = {
  args: { detail: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("region")).toBeNull();
  },
};
