import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { DataGrid, DragHandle, MoveButtons, dragRowClass, moveKey, useDragReorder } from "@toraline.tech/ui";
import type { DataGridColumn, DragHandleProps } from "@toraline.tech/ui";

type Product = { id: number; name: string; category: string };

const products: Product[] = [
  { id: 1, name: "Pão de queijo", category: "Bakery" },
  { id: 2, name: "Espresso coffee", category: "Drinks" },
  { id: 3, name: "Carrot cake", category: "Bakery" },
  { id: 4, name: "Orange juice", category: "Drinks" },
];

/** Starts a drag of a row and drops it on another row, the way a browser does with a pointer. */
async function dragRow(handle: HTMLElement, target: HTMLElement) {
  await fireEvent.dragStart(handle, { dataTransfer: new DataTransfer() });
  await fireEvent.dragOver(target, { dataTransfer: new DataTransfer() });
  await fireEvent.drop(target, { dataTransfer: new DataTransfer() });
}

/**
 * A list with a handle and the two buttons in each row. The hook gives the
 * props of each handle and of each row; the list gives the class of the marks.
 */
function ReorderableList({ onReorder, ...args }: Partial<DragHandleProps> & { onReorder?: (ids: number[]) => void }) {
  const [rows, setRows] = useState(products);
  const ids = rows.map((product) => product.id);
  function reorder(_list: string, nextIds: number[]) {
    setRows(nextIds.map((id) => rows.find((product) => product.id === id) as Product));
    onReorder?.(nextIds);
  }
  const drag = useDragReorder<number>(reorder);
  return (
    <ol aria-label="Products" className="max-w-md divide-y divide-subtle rounded-md border border-default bg-surface">
      {rows.map((product, index) => (
        <li
          key={product.id}
          {...drag.rowProps("products", product.id, ids)}
          className={`flex items-center gap-2 px-3 py-1.5 text-sm text-primary ${dragRowClass}`}
        >
          <DragHandle {...args} label={product.name} {...drag.handleProps("products", product.id)} />
          <span className="flex-1">{product.name}</span>
          <MoveButtons
            label={product.name}
            previous={ids[index - 1]}
            next={ids[index + 1]}
            onMove={(target) => reorder("products", moveKey(ids, product.id, target))}
          />
        </li>
      ))}
    </ol>
  );
}

const columns: DataGridColumn<Product>[] = [
  { id: "name", header: "Product", cell: (product) => product.name },
  { id: "category", header: "Category", cell: (product) => product.category },
];

/**
 * A DataGrid whose rows can be reordered: the hook's "rowProps" and the class
 * of the marks go in the grid's "rowProps"; the handle and the buttons go in
 * "rowActions". The grid has no sort and no pages, so the order on the screen
 * is the order of the records.
 */
function ReorderableGrid({ onReorder }: { onReorder?: (ids: number[]) => void }) {
  const [rows, setRows] = useState(products);
  const ids = rows.map((product) => product.id);
  function reorder(_list: string, nextIds: number[]) {
    setRows(nextIds.map((id) => rows.find((product) => product.id === id) as Product));
    onReorder?.(nextIds);
  }
  const drag = useDragReorder<number>(reorder);
  return (
    <DataGrid
      caption="Products"
      columns={columns}
      rows={rows}
      getRowKey={(product) => product.id}
      getRowLabel={(product) => product.name}
      locale="en"
      rowProps={(product) => ({ ...drag.rowProps("products", product.id, ids), className: dragRowClass })}
      rowActions={(product) => {
        const index = ids.indexOf(product.id);
        return (
          <div className="flex items-center justify-end gap-1">
            <DragHandle label={product.name} {...drag.handleProps("products", product.id)} />
            <MoveButtons
              label={product.name}
              previous={ids[index - 1]}
              next={ids[index + 1]}
              onMove={(target) => reorder("products", moveKey(ids, product.id, target))}
            />
          </div>
        );
      }}
    />
  );
}

/**
 * Reorder the rows of a list or a table. DragHandle is the six dots at the
 * start of a row: it starts a drag with the native drag and drop of the
 * browser, through the hook useDragReorder. The drag is the pointer way to
 * reorder; the keyboard way is the two buttons of MoveButtons, so the handle
 * is hidden from a screen reader and cannot get the focus. The hook marks the
 * dragged row (data-dragging) and the row where it will drop (data-drag-over);
 * the class "dragRowClass" on each row draws the marks.
 */
const meta = {
  title: "Components/DragReorder",
  component: DragHandle,
  args: {
    label: "Pão de queijo",
  },
  argTypes: {
    labels: { control: false },
    onDragStart: { control: false },
    onDragEnd: { control: false },
  },
} satisfies Meta<typeof DragHandle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The handle alone: six dots, with a tooltip that names the row. The pointer over it is a hand. */
export const Default: Story = {};

/** "disabled": the muted color, half of the opacity, and no drag. */
export const Disabled: Story = {
  args: { disabled: true },
};

/**
 * A list with a handle and the buttons in each row. The story drags the
 * third product onto the first row: the product goes to the first row, and
 * the app gets the ids in the new order.
 */
export const InAList: Story = {
  args: { onReorder: fn() } as Partial<DragHandleProps>,
  render: (args) => <ReorderableList {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rows = () => canvas.getAllByRole("listitem");
    await dragRow(canvas.getByTitle("Drag Carrot cake"), rows()[0] as HTMLElement);
    await expect(rows()[0]).toHaveTextContent("Carrot cake");
    await expect(rows()[1]).toHaveTextContent("Pão de queijo");
    // The marks are gone after the drop.
    await expect(rows()[0]).not.toHaveAttribute("data-drag-over");
  },
};

/**
 * While a row is dragged: the dragged row has 75% of its opacity
 * (data-dragging), and the row where it will drop has the selected
 * background and an outline (data-drag-over). The story starts the drag of
 * the fourth product and moves it over the second row, with no drop.
 */
export const WhileDragging: Story = {
  render: () => <ReorderableList />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rows = canvas.getAllByRole("listitem");
    await fireEvent.dragStart(canvas.getByTitle("Drag Orange juice"), { dataTransfer: new DataTransfer() });
    await fireEvent.dragOver(rows[1] as HTMLElement, { dataTransfer: new DataTransfer() });
    await expect(rows[3]).toHaveAttribute("data-dragging", "true");
    await expect(rows[1]).toHaveAttribute("data-drag-over", "true");
  },
};

/**
 * The keyboard way, in the same list: a press on the down button of the
 * first product moves it to the second row.
 */
export const WithTheKeyboard: Story = {
  render: () => <ReorderableList />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Move Pão de queijo down" });
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getAllByRole("listitem")[1]).toHaveTextContent("Pão de queijo");
    await expect(button).toHaveFocus();
  },
};

/**
 * Inside a DataGrid: the hook's "rowProps" and "dragRowClass" in the grid's
 * "rowProps", the handle and the buttons in "rowActions". The story drags the
 * last product onto the first row, then presses the down button of that
 * product.
 */
export const InADataGrid: Story = {
  render: () => <ReorderableGrid />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bodyRows = () => within(canvas.getAllByRole("rowgroup")[1] as HTMLElement).getAllByRole("row");
    await dragRow(canvas.getByTitle("Drag Orange juice"), bodyRows()[0] as HTMLElement);
    await expect(bodyRows()[0]).toHaveTextContent("Orange juice");
    await userEvent.click(canvas.getByRole("button", { name: "Move Orange juice down" }));
    await expect(bodyRows()[1]).toHaveTextContent("Orange juice");
    await expect(bodyRows()[0]).toHaveTextContent("Pão de queijo");
  },
};

/** The tooltip of the handle in another language, given in "labels". */
export const TextsInPortuguese: Story = {
  args: {
    label: "Pão de queijo",
    labels: { drag: (label) => `Arrastar ${label}` },
  },
};
